"""
Backend Flask Application - Formulaire Espace Professionnel A2S
Version: 1.0.0
Description: API backend complète pour le formulaire de partenariat B2B
"""

from flask import Flask, request, jsonify
from flask_cors import CORS
from flask_mail import Mail, Message
from flask_limiter import Limiter
from flask_limiter.util import get_remote_address
import re
import os
from datetime import datetime
from functools import wraps
import secrets
import sqlite3
import logging
from logging.handlers import RotatingFileHandler

# =============================================================================
# APPLICATION CONFIGURATION
# =============================================================================

app = Flask(__name__)
CORS(app)  # Enable CORS for cross-origin requests

# Configuration
app.config['SECRET_KEY'] = os.environ.get('SECRET_KEY', secrets.token_hex(32))
app.config['MAIL_SERVER'] = os.environ.get('MAIL_SERVER', 'smtp.gmail.com')
app.config['MAIL_PORT'] = int(os.environ.get('MAIL_PORT', 587))
app.config['MAIL_USE_TLS'] = True
app.config['MAIL_USERNAME'] = os.environ.get('MAIL_USERNAME')
app.config['MAIL_PASSWORD'] = os.environ.get('MAIL_PASSWORD')
app.config['MAIL_DEFAULT_SENDER'] = os.environ.get('MAIL_DEFAULT_SENDER', 'noreply@a2s.com')
app.config['ADMIN_EMAIL'] = os.environ.get('ADMIN_EMAIL', '[email protected]')

# Initialize extensions
mail = Mail(app)

# Rate limiting
limiter = Limiter(
    app=app,
    key_func=get_remote_address,
    default_limits=["200 per day", "50 per hour"],
    storage_uri="memory://"
)

# =============================================================================
# LOGGING CONFIGURATION
# =============================================================================

if not os.path.exists('logs'):
    os.mkdir('logs')

file_handler = RotatingFileHandler('logs/a2s_forms.log', maxBytes=10240, backupCount=10)
file_handler.setFormatter(logging.Formatter(
    '%(asctime)s %(levelname)s: %(message)s [in %(pathname)s:%(lineno)d]'
))
file_handler.setLevel(logging.INFO)
app.logger.addHandler(file_handler)
app.logger.setLevel(logging.INFO)
app.logger.info('A2S Professional Form Backend startup')

# =============================================================================
# DATABASE SETUP
# =============================================================================

DATABASE = 'a2s_partners.db'

def get_db():
    """Create database connection"""
    conn = sqlite3.connect(DATABASE)
    conn.row_factory = sqlite3.Row
    return conn

def init_db():
    """Initialize database with schema"""
    db = get_db()
    db.execute("""
        CREATE TABLE IF NOT EXISTS partner_applications (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            submission_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            
            -- Établissement Info
            raison_sociale TEXT NOT NULL,
            type_etablissement TEXT NOT NULL,
            ice TEXT NOT NULL,
            tva TEXT,
            date_creation TEXT,
            nombre_employes TEXT,
            surface_point_vente INTEGER,
            adresse TEXT NOT NULL,
            site_web TEXT,
            
            -- Contact Info
            nom_contact TEXT NOT NULL,
            fonction TEXT NOT NULL,
            email_contact TEXT NOT NULL,
            telephone_fixe TEXT,
            telephone_portable TEXT NOT NULL,
            preference_contact TEXT,
            
            -- Partnership Project
            volume_achat TEXT,
            marques_distribuees TEXT,
            type_clientele TEXT,
            zone_chalandise TEXT,
            nb_references_stock INTEGER,
            produits_souhaites TEXT,
            frequence_commande TEXT,
            conditions_paiement TEXT,
            modalites_livraison TEXT,
            message_complementaire TEXT,
            
            -- Consent
            rgpd_consent BOOLEAN NOT NULL,
            newsletter_optin BOOLEAN DEFAULT FALSE,
            
            -- Metadata
            ip_address TEXT,
            user_agent TEXT,
            form_token TEXT,
            status TEXT DEFAULT 'pending'
        )
    """)
    db.commit()
    db.close()

# Initialize database
init_db()

# =============================================================================
# VALIDATION FUNCTIONS
# =============================================================================

def validate_email(email):
    """Validate email format"""
    pattern = r'^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$'
    return re.match(pattern, email) is not None

def validate_phone_morocco(phone):
    """Validate Moroccan phone number"""
    pattern = r'^(\+212|0)?[5-7][0-9]{8}$'
    cleaned = re.sub(r'[\s\-\.]', '', phone)
    return re.match(pattern, cleaned) is not None

def validate_ice(ice):
    """Validate Moroccan ICE number (15 digits)"""
    pattern = r'^[0-9]{15}$'
    return re.match(pattern, ice.replace(' ', '')) is not None

def validate_url(url):
    """Validate URL format"""
    if not url:
        return True
    pattern = r'^https?://[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}.*$'
    return re.match(pattern, url) is not None

def sanitize_input(text):
    """Sanitize text input to prevent XSS"""
    if not text:
        return ""
    text = re.sub(r'<[^>]+>', '', str(text))
    text = text.replace('&', '&amp;')
    text = text.replace('<', '&lt;')
    text = text.replace('>', '&gt;')
    text = text.replace('"', '&quot;')
    text = text.replace("'", '&#x27;')
    return text.strip()

# =============================================================================
# SECURITY DECORATORS
# =============================================================================

def check_honeypot(f):
    """Check honeypot field to detect bots"""
    @wraps(f)
    def decorated_function(*args, **kwargs):
        honeypot = request.form.get('website_url', '')
        if honeypot:
            app.logger.warning(f'Bot detected from IP: {request.remote_addr}')
            return jsonify({'error': 'Invalid submission'}), 400
        return f(*args, **kwargs)
    return decorated_function

# =============================================================================
# MAIN FORM SUBMISSION ENDPOINT
# =============================================================================

@app.route('/submit-pro', methods=['POST'])
@limiter.limit("5 per hour")
@check_honeypot
def submit_professional_form():
    """Main endpoint for professional partner form submission"""
    try:
        data = request.form.to_dict()
        app.logger.info(f'Form submission from IP: {request.remote_addr}')
        
        # VALIDATION
        required_fields = {
            'raison_sociale': 'Raison Sociale',
            'type_etablissement': "Type d'établissement",
            'ice': 'N° ICE',
            'adresse': 'Adresse',
            'nom_contact': 'Nom & Prénom',
            'fonction': 'Fonction',
            'email_contact': 'Email',
            'telephone_portable': 'Téléphone portable',
            'rgpd_consent': 'Consentement RGPD'
        }
        
        errors = []
        
        for field, label in required_fields.items():
            if not data.get(field):
                errors.append(f'{label} est obligatoire')
        
        email = data.get('email_contact', '')
        if email and not validate_email(email):
            errors.append('Format email invalide')
        
        phone = data.get('telephone_portable', '')
        if phone and not validate_phone_morocco(phone):
            errors.append('Format téléphone invalide')
        
        ice = data.get('ice', '')
        if ice and not validate_ice(ice):
            errors.append('N° ICE invalide (15 chiffres requis)')
        
        website = data.get('site_web', '')
        if website and not validate_url(website):
            errors.append('Format URL invalide')
        
        if data.get('rgpd_consent') != 'true':
            errors.append('Consentement RGPD requis')
        
        if errors:
            return jsonify({'success': False, 'errors': errors}), 400
        
        # SANITIZATION
        sanitized_data = {
            key: sanitize_input(value) 
            for key, value in data.items() 
            if key != 'website_url'
        }
        
        # DATABASE STORAGE
        db = get_db()
        form_token = secrets.token_hex(16)
        
        cursor = db.execute("""
            INSERT INTO partner_applications (
                raison_sociale, type_etablissement, ice, tva, date_creation,
                nombre_employes, surface_point_vente, adresse, site_web,
                nom_contact, fonction, email_contact, telephone_fixe,
                telephone_portable, preference_contact, volume_achat,
                marques_distribuees, type_clientele, zone_chalandise,
                nb_references_stock, produits_souhaites, frequence_commande,
                conditions_paiement, modalites_livraison, message_complementaire,
                rgpd_consent, newsletter_optin, ip_address, user_agent, form_token
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        """, (
            sanitized_data.get('raison_sociale'),
            sanitized_data.get('type_etablissement'),
            sanitized_data.get('ice'),
            sanitized_data.get('tva'),
            sanitized_data.get('date_creation'),
            sanitized_data.get('nombre_employes'),
            sanitized_data.get('surface_point_vente'),
            sanitized_data.get('adresse'),
            sanitized_data.get('site_web'),
            sanitized_data.get('nom_contact'),
            sanitized_data.get('fonction'),
            sanitized_data.get('email_contact'),
            sanitized_data.get('telephone_fixe'),
            sanitized_data.get('telephone_portable'),
            sanitized_data.get('preference_contact'),
            sanitized_data.get('volume_achat'),
            sanitized_data.get('marques_distribuees'),
            sanitized_data.get('type_clientele'),
            sanitized_data.get('zone_chalandise'),
            sanitized_data.get('nb_references_stock'),
            sanitized_data.get('produits_souhaites'),
            sanitized_data.get('frequence_commande'),
            sanitized_data.get('conditions_paiement'),
            sanitized_data.get('modalites_livraison'),
            sanitized_data.get('message_complementaire'),
            True,
            sanitized_data.get('newsletter_optin') == 'true',
            request.remote_addr,
            request.headers.get('User-Agent'),
            form_token
        ))
        
        application_id = cursor.lastrowid
        db.commit()
        db.close()
        
        app.logger.info(f'Application #{application_id} saved successfully')
        
        # EMAIL NOTIFICATIONS
        try:
            send_admin_notification(sanitized_data, application_id)
            send_applicant_confirmation(sanitized_data)
            app.logger.info(f'Emails sent for application #{application_id}')
        except Exception as e:
            app.logger.error(f'Email error: {str(e)}')
        
        return jsonify({
            'success': True,
            'message': 'Votre demande a été envoyée avec succès !',
            'application_id': application_id
        }), 200
        
    except Exception as e:
        app.logger.error(f'Error: {str(e)}')
        return jsonify({
            'success': False,
            'error': 'Une erreur est survenue.'
        }), 500

# =============================================================================
# EMAIL FUNCTIONS
# =============================================================================

def send_admin_notification(data, app_id):
    """Send notification to admin"""
    html_body = f"""
    <!DOCTYPE html>
    <html>
    <head>
        <style>
            body {{ font-family: Arial, sans-serif; color: #333; }}
            .header {{ background: linear-gradient(135deg, #0d4d3d 0%, #2d8659 100%); 
                      color: white; padding: 30px; text-align: center; }}
            .section {{ background: #f9f9f9; padding: 20px; margin: 20px 0; border-radius: 8px; }}
            .section h3 {{ color: #0d4d3d; border-bottom: 2px solid #7cb342; padding-bottom: 10px; }}
            .field {{ margin: 10px 0; }}
            .field strong {{ color: #1b5e20; }}
        </style>
    </head>
    <body>
        <div class="header">
            <h1>🌿 Nouvelle Demande de Partenariat</h1>
            <p>Alliance Synergie Santé</p>
        </div>
        
        <div class="section">
            <h3>📋 Établissement</h3>
            <div class="field"><strong>Raison Sociale:</strong> {data.get('raison_sociale')}</div>
            <div class="field"><strong>Type:</strong> {data.get('type_etablissement')}</div>
            <div class="field"><strong>ICE:</strong> {data.get('ice')}</div>
            <div class="field"><strong>TVA:</strong> {data.get('tva', 'N/A')}</div>
            <div class="field"><strong>Adresse:</strong> {data.get('adresse')}</div>
            <div class="field"><strong>Site web:</strong> {data.get('site_web', 'N/A')}</div>
        </div>
        
        <div class="section">
            <h3>👤 Contact</h3>
            <div class="field"><strong>Nom:</strong> {data.get('nom_contact')}</div>
            <div class="field"><strong>Fonction:</strong> {data.get('fonction')}</div>
            <div class="field"><strong>Email:</strong> {data.get('email_contact')}</div>
            <div class="field"><strong>Téléphone:</strong> {data.get('telephone_portable')}</div>
        </div>
        
        <div class="section">
            <h3>💼 Projet</h3>
            <div class="field"><strong>Volume:</strong> {data.get('volume_achat', 'N/A')}</div>
            <div class="field"><strong>Produits:</strong> {data.get('produits_souhaites', 'N/A')}</div>
            <div class="field"><strong>Fréquence:</strong> {data.get('frequence_commande', 'N/A')}</div>
        </div>
        
        <p><strong>ID:</strong> #{app_id} | <strong>Date:</strong> {datetime.now().strftime('%d/%m/%Y %H:%M')}</p>
    </body>
    </html>
    """
    
    msg = Message(
        subject=f"🌿 Nouvelle demande #{app_id} - {data.get('raison_sociale')}",
        recipients=[app.config['ADMIN_EMAIL']],
        html=html_body
    )
    mail.send(msg)

def send_applicant_confirmation(data):
    """Send confirmation to applicant"""
    html_body = f"""
    <!DOCTYPE html>
    <html>
    <head>
        <style>
            body {{ font-family: Arial, sans-serif; color: #333; }}
            .header {{ background: linear-gradient(135deg, #0d4d3d 0%, #2d8659 100%); 
                      color: white; padding: 40px 20px; text-align: center; }}
            .content {{ padding: 30px; }}
            .highlight {{ background: #e8f5e9; padding: 15px; border-left: 4px solid #4caf50; margin: 20px 0; }}
        </style>
    </head>
    <body>
        <div class="header">
            <h1>🎉 Demande Reçue avec Succès</h1>
            <p>Alliance Synergie Santé</p>
        </div>
        
        <div class="content">
            <p>Bonjour <strong>{data.get('nom_contact')}</strong>,</p>
            
            <p>Merci pour votre intérêt à rejoindre le réseau Alliance Synergie Santé.</p>
            
            <div class="highlight">
                <strong>✓ Votre demande a été enregistrée</strong>
                <p>Établissement : {data.get('raison_sociale')}</p>
            </div>
            
            <h3>📋 Prochaines Étapes</h3>
            <ol>
                <li>Examen de votre dossier sous 48 heures</li>
                <li>Contact par {data.get('preference_contact', 'email')}</li>
                <li>Présentation des conditions de partenariat</li>
            </ol>
            
            <p>Cordialement,<br><strong>L'équipe A2S</strong></p>
        </div>
    </body>
    </html>
    """
    
    msg = Message(
        subject="Confirmation - Demande de Partenariat A2S",
        recipients=[data.get('email_contact')],
        html=html_body
    )
    mail.send(msg)

# =============================================================================
# ADMIN ENDPOINTS
# =============================================================================

@app.route('/admin/applications', methods=['GET'])
def view_applications():
    """View all applications"""
    db = get_db()
    applications = db.execute(
        'SELECT * FROM partner_applications ORDER BY submission_date DESC'
    ).fetchall()
    db.close()
    return jsonify([dict(app) for app in applications])

@app.route('/admin/applications/<int:app_id>', methods=['GET'])
def view_application(app_id):
    """View single application"""
    db = get_db()
    application = db.execute(
        'SELECT * FROM partner_applications WHERE id = ?', (app_id,)
    ).fetchone()
    db.close()
    
    if application:
        return jsonify(dict(application))
    return jsonify({'error': 'Not found'}), 404

@app.route('/admin/applications/<int:app_id>/status', methods=['PUT'])
def update_status(app_id):
    """Update application status"""
    status = request.json.get('status')
    valid_statuses = ['pending', 'reviewing', 'approved', 'rejected', 'contacted']
    
    if status not in valid_statuses:
        return jsonify({'error': 'Invalid status'}), 400
    
    db = get_db()
    db.execute(
        'UPDATE partner_applications SET status = ? WHERE id = ?',
        (status, app_id)
    )
    db.commit()
    db.close()
    
    return jsonify({'success': True, 'status': status})

@app.route('/health', methods=['GET'])
def health_check():
    """Health check"""
    return jsonify({
        'status': 'healthy',
        'timestamp': datetime.now().isoformat(),
        'service': 'A2S Professional Form Backend'
    })

# =============================================================================
# ERROR HANDLERS
# =============================================================================

@app.errorhandler(429)
def ratelimit_handler(e):
    return jsonify({'error': 'Trop de tentatives. Réessayez plus tard.'}), 429

@app.errorhandler(404)
def not_found(e):
    return jsonify({'error': 'Endpoint non trouvé'}), 404

@app.errorhandler(500)
def internal_error(e):
    app.logger.error(f'Internal error: {str(e)}')
    return jsonify({'error': 'Erreur serveur interne'}), 500

# =============================================================================
# RUN APPLICATION
# =============================================================================

if __name__ == '__main__':
    app.run(host='127.0.0.1', port=5000, debug=True)