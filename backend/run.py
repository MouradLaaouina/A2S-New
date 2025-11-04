#!/usr/bin/env python3
"""
Lanceur alternatif pour le backend Flask A2S
Usage: python run.py
"""

import os
import sys

# Charger les variables d'environnement depuis .env
try:
    from dotenv import load_dotenv
    load_dotenv()
    print("✓ Variables d'environnement chargées depuis .env")
except ImportError:
    print("⚠ python-dotenv non installé. Installer avec: pip install python-dotenv")

# Vérifier que les variables critiques sont définies
required_vars = ['MAIL_USERNAME', 'MAIL_PASSWORD', 'ADMIN_EMAIL']
missing_vars = [var for var in required_vars if not os.environ.get(var)]

if missing_vars:
    print("\n❌ ERREUR: Variables d'environnement manquantes:")
    for var in missing_vars:
        print(f"   - {var}")
    print("\n👉 Copiez .env.example vers .env et configurez vos valeurs\n")
    sys.exit(1)

# Importer et lancer l'application
from app import app

if __name__ == '__main__':
    print("\n" + "="*60)
    print("🌿 Backend A2S - Formulaire Espace Professionnel")
    print("="*60)
    print(f"📧 Email admin: {os.environ.get('ADMIN_EMAIL')}")
    print(f"📮 SMTP: {os.environ.get('MAIL_SERVER')}")
    print(f"🌐 Serveur: http://127.0.0.1:5000")
    print("="*60 + "\n")
    
    # Lancer le serveur
    app.run(
        host='127.0.0.1',
        port=5000,
        debug=True,
        use_reloader=True
    )