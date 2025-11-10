<?php
// admin/dashboard.php
require_once 'auth_check.php'; // Vérifie si l'utilisateur est connecté

// --- Connexion à la base de données ---
try {
    $pdo = new PDO('sqlite:' . __DIR__ . '/../backend/db/database.sqlite');
    $pdo->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
} catch (PDOException $e) {
    die("Erreur de connexion à la base de données: " . $e->getMessage());
}

// Récupérer les soumissions de formulaires
$stmt = $pdo->query("SELECT * FROM form_submissions ORDER BY created_at DESC");
$submissions = $stmt->fetchAll(PDO::FETCH_ASSOC);

// Obtenir les types de formulaires uniques pour le filtre
$form_types = array_unique(array_column($submissions, 'form_type'));

?>
<!DOCTYPE html>
<html lang="fr">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Tableau de Bord - Administration</title>
    <!-- Ajouter un style de base -->
    <style>
        body { font-family: sans-serif; margin: 0; background-color: #f9f9f9; }
        .header { background-color: #2f6b2f; color: white; padding: 1rem; display: flex; justify-content: space-between; align-items: center; }
        .header h1 { margin: 0; }
        .header a { color: white; text-decoration: none; }
        .container { padding: 2rem; }
        .filters { margin-bottom: 1rem; display: flex; gap: 1rem; }
        .filters input, .filters select, .export-btn { padding: 0.5rem; border: 1px solid #ccc; border-radius: 4px; }
        .export-btn { background-color: #2f6b2f; color: white; text-decoration: none; border: none; }
        table { width: 100%; border-collapse: collapse; margin-top: 1rem; }
        th, td { border: 1px solid #ddd; padding: 8px; text-align: left; }
        th { background-color: #f2f2f2; cursor: pointer; }
        tr:nth-child(even) { background-color: #f9f9f9; }
        pre { white-space: pre-wrap; word-wrap: break-word; }
    </style>
</head>
<body>
    <div class="header">
        <h1>Soumissions de Formulaires</h1>
        <a href="logout.php">Se déconnecter</a>
    </div>

    <div class="container">
        <h2>Bienvenue, <?php echo htmlspecialchars($_SESSION['username']); ?> !</h2>

        <div class="filters">
            <input type="text" id="searchInput" placeholder="Rechercher...">
            <select id="formTypeFilter">
                <option value="">Tous les types</option>
                <?php foreach ($form_types as $type): ?>
                    <option value="<?php echo htmlspecialchars($type); ?>"><?php echo htmlspecialchars(ucfirst($type)); ?></option>
                <?php endforeach; ?>
            </select>
            <a href="export.php" class="export-btn">Exporter en CSV</a>
        </div>

        <?php if (empty($submissions)): ?>
            <p>Aucune soumission de formulaire pour le moment.</p>
        <?php else: ?>
            <table id="submissionsTable">
                <thead>
                    <tr>
                        <th data-sort="created_at">Date</th>
                        <th data-sort="form_type">Type de Formulaire</th>
                        <th>Données</th>
                    </tr>
                </thead>
                <tbody>
                    <?php foreach ($submissions as $submission): ?>
                        <tr class="submission-row" data-form-type="<?php echo htmlspecialchars($submission['form_type']); ?>">
                            <td><?php echo htmlspecialchars($submission['created_at']); ?></td>
                            <td><?php echo htmlspecialchars($submission['form_type']); ?></td>
                            <td><pre><?php echo htmlspecialchars(json_encode(json_decode($submission['submission_data']), JSON_PRETTY_PRINT)); ?></pre></td>
                        </tr>
                    <?php endforeach; ?>
                </tbody>
            </table>
        <?php endif; ?>

    </div>

    <script>
    document.addEventListener('DOMContentLoaded', function () {
        const searchInput = document.getElementById('searchInput');
        const formTypeFilter = document.getElementById('formTypeFilter');
        const table = document.getElementById('submissionsTable');
        const rows = table.querySelectorAll('.submission-row');
        const headers = table.querySelectorAll('th[data-sort]');
        let sortDirections = {};

        // Initialiser les directions de tri
        headers.forEach(header => {
            sortDirections[header.dataset.sort] = 'asc';
        });

        function filterAndSort() {
            const searchTerm = searchInput.value.toLowerCase();
            const formType = formTypeFilter.value;

            rows.forEach(row => {
                const textContent = row.textContent.toLowerCase();
                const rowFormType = row.dataset.formType;

                const searchMatch = textContent.includes(searchTerm);
                const formTypeMatch = formType === '' || rowFormType === formType;

                if (searchMatch && formTypeMatch) {
                    row.style.display = '';
                } else {
                    row.style.display = 'none';
                }
            });
        }

        function sortTable(column) {
            const tbody = table.querySelector('tbody');
            const sortedRows = Array.from(tbody.querySelectorAll('tr'));
            const direction = sortDirections[column] === 'asc' ? 1 : -1;

            sortedRows.sort((a, b) => {
                const aText = a.querySelector(`td:nth-child(${getColumnIndex(column)})`).textContent.trim();
                const bText = b.querySelector(`td:nth-child(${getColumnIndex(column)})`).textContent.trim();
                return aText.localeCompare(bText) * direction;
            });

            // Inverser la direction pour le prochain clic
            sortDirections[column] = sortDirections[column] === 'asc' ? 'desc' : 'asc';

            // Vider et réinsérer les lignes
            tbody.innerHTML = '';
            sortedRows.forEach(row => tbody.appendChild(row));
        }

        function getColumnIndex(columnName) {
            let index = 0;
            headers.forEach((header, i) => {
                if (header.dataset.sort === columnName) {
                    index = i + 1;
                }
            });
            return index;
        }

        searchInput.addEventListener('input', filterAndSort);
        formTypeFilter.addEventListener('change', filterAndSort);

        headers.forEach(header => {
            header.addEventListener('click', () => {
                sortTable(header.dataset.sort);
            });
        });

    });
    </script>
</body>
</html>