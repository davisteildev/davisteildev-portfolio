/* Gera os PDFs do currículo, em português e em inglês, a partir dos HTMLs:
   npm run curriculo. Rode sempre que um HTML mudar; um teste avisa quando o PDF
   ficou para trás. */
const { createHash } = require('node:crypto');
const fs = require('node:fs');
const path = require('node:path');
const { pathToFileURL } = require('node:url');

/** @type {{ lang: string, html: string, pdf: string }[]} */
const RESUMES = [['pt-BR', 'Curriculo_Davi_Steil'], ['en', 'Curriculo_Davi_Steil_EN']].map(([lang, name]) => ({
  lang,
  html: path.resolve(__dirname, `../curriculo/${name}.html`),
  pdf: path.resolve(__dirname, `../curriculo/${name}.pdf`)
}));

/* Impressão digital do HTML, gravada como comentário no fim do PDF dele. */
function sourceMark(file) {
  const html = fs.readFileSync(file, 'utf8').replaceAll('\r\n', '\n');
  return `%fonte-sha256:${createHash('sha256').update(html).digest('hex')}\n`;
}

async function main() {
  const { chromium } = require('playwright');
  const browser = await chromium.launch();
  try {
    for (const { html, pdf } of RESUMES) {
      const page = await browser.newPage();
      // A impressão usa só fontes do sistema, então a rede não é necessária.
      await page.route(/^https?:/, route => route.abort());
      await page.goto(pathToFileURL(html).href);
      const file = await page.pdf({ preferCSSPageSize: true, tagged: true });
      fs.writeFileSync(pdf, Buffer.concat([file, Buffer.from(sourceMark(html))]));
      await page.close();
      console.log(`${path.basename(pdf)}: ${file.toString('latin1').match(/\/Type\s*\/Page\b/g)?.length} página`);
    }
  } finally {
    await browser.close();
  }
}

if (require.main === module) main();

module.exports = { RESUMES, sourceMark };
