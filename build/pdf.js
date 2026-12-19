#!/usr/bin/env node
/* Génère le PDF de chaque fiche programme construite, à partir de la page HTML (feuille @media print).
   Prérequis : serveur local lancé (node build/serve.js 8080). Usage : node build/pdf.js [port] */
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path');
const DF = require('../data/formations.json');
const PORT = +process.argv[2] || 8080, RACINE = path.join(__dirname, '..');
const nomPdf = f => `ESME-EE_Fiche-programme_${f.ref.replace(/\s+/g, '-')}.pdf`; // nommage provisoire, en attente du modèle ESME
(async () => {
  const b = await chromium.launch(); const p = await b.newPage();
  fs.mkdirSync(path.join(RACINE, 'assets/pdf'), { recursive: true });
  let n = 0;
  for (const f of DF.formations) {
    const chemin = `formations/${f.domaine}/${f.slug}/`;
    if (!fs.existsSync(path.join(RACINE, chemin, 'index.html'))) continue;
    await p.goto(`http://localhost:${PORT}/${chemin}`, { waitUntil: 'networkidle' });
    await p.emulateMedia({ media: 'print' });
    await p.pdf({ path: path.join(RACINE, 'assets/pdf', nomPdf(f)), format: 'A4', printBackground: true, margin: { top: '14mm', bottom: '16mm', left: '14mm', right: '14mm' },
      displayHeaderFooter: true, headerTemplate: '<span></span>',
      footerTemplate: `<div style="font-size:7px;width:100%;padding:0 14mm;display:flex;justify-content:space-between;color:#162259;font-family:sans-serif"><span>ESME Executive Education · ${f.ref} · ${f.version}</span><span>Page <span class="pageNumber"></span>/<span class="totalPages"></span></span></div>` });
    n++;
  }
  console.log(n + ' PDF générés dans assets/pdf/'); await b.close();
})();
