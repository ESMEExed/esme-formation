"""Génère le modèle Excel et CSV du plan de développement des compétences (outil entreprises)."""
import csv, os
from openpyxl import Workbook
from openpyxl.styles import Font, PatternFill, Alignment, Border, Side
from openpyxl.worksheet.datavalidation import DataValidation

RACINE = os.path.join(os.path.dirname(__file__), '..')
COLS = ['Intitulé du poste', 'Service ou métier', 'Nombre de salariés sur ce poste', 'Ancienneté moyenne (en années)', 'Diplôme le plus élevé', 'Compétences à développer ou projets (facultatif)']
DIPLOMES = ['Sans diplôme', 'CAP / BEP', 'Bac', 'Bac+2', 'Bac+3', 'Bac+5 / ingénieur', 'Doctorat']
EXEMPLES = [
    ['Exemple : Chargé d’affaires', 'Bureau d’études', 3, 4, 'Bac+5 / ingénieur', 'Répondre aux appels d’offres, utiliser l’IA'],
    ['Exemple : Chef d’équipe', 'Travaux', 5, 9, 'Bac+2', 'Animer son équipe, sécurité des chantiers'],
]
BLEU, NUIT, CREME = '174290', '162259', 'FBF4EE'

wb = Workbook(); ws = wb.active; ws.title = 'Postes'
ws.append(COLS)
for c in ws[1]:
    c.font = Font(name='Kumbh Sans', bold=True, color='FFFFFF'); c.fill = PatternFill('solid', fgColor=BLEU)
    c.alignment = Alignment(wrap_text=True, vertical='center')
ws.row_dimensions[1].height = 36
for r in EXEMPLES:
    ws.append(r)
    for c in ws[ws.max_row]: c.font = Font(name='Kumbh Sans', italic=True, color='6A2B62'); c.fill = PatternFill('solid', fgColor=CREME)
for i, w in enumerate([34, 24, 16, 16, 20, 48]): ws.column_dimensions[chr(65 + i)].width = w
dv = DataValidation(type='list', formula1='"' + ','.join(DIPLOMES) + '"', allow_blank=True); ws.add_data_validation(dv); dv.add('E2:E500')
nb = DataValidation(type='decimal', operator='between', formula1='0', formula2='60', allow_blank=True); ws.add_data_validation(nb); nb.add('C2:D500')
ws.freeze_panes = 'A2'

m = wb.create_sheet('Mode d’emploi')
lignes = [
    ('ESME Executive Education : modèle de plan de développement des compétences', True),
    ('', False),
    ('1. Une ligne par poste (pas de nom de salarié : seul l’intitulé du poste est utile).', False),
    ('2. Remplissez au moins l’intitulé du poste. Les autres colonnes affinent nos propositions.', False),
    ('3. Supprimez ou laissez les lignes « Exemple » : elles sont ignorées.', False),
    ('4. Enregistrez le fichier, puis déposez-le sur la page « Construire votre plan de développement des compétences ».', False),
    ('', False),
    ('Le fichier est lu dans votre navigateur : il n’est pas envoyé à ESME tant que vous ne le décidez pas.', False),
    ('Les propositions sont indicatives : nous les affinons avec vous lors d’un échange.', False),
]
for t, g in lignes:
    m.append([t]); m.cell(m.max_row, 1).font = Font(name='Kumbh Sans', bold=g, color=NUIT, size=13 if g else 11)
m.column_dimensions['A'].width = 110
wb.active = 0
wb.save(os.path.join(RACINE, 'assets/modeles/ESME-EE_modele-plan-developpement-competences.xlsx'))

with open(os.path.join(RACINE, 'assets/modeles/ESME-EE_modele-plan-developpement-competences.csv'), 'w', encoding='utf-8-sig', newline='') as f:
    w = csv.writer(f, delimiter=';'); w.writerow(COLS); [w.writerow(r) for r in EXEMPLES]
print('Modèles générés dans assets/modeles/')
