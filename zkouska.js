// Zkouška postavy bez mikrofonu: položí pár otázek a vypíše odpovědi. Program musí běžet (npm start). Každá odpověď stojí pár haléřů.
const ADRESA = process.argv[2] || 'http://localhost:3000';
const HOVOR = ['Ahoj, jak se máš?', 'Já jsem Pepa.', 'Umíš anglicky?', 'Mám tě rád.', 'Potřebuju nový občanský průkaz.', 'Jak se jmenuju?'];
const historie = [];
for (const text of HOVOR) {
  const r = await fetch(ADRESA + '/api/hovor', { method: 'POST', body: JSON.stringify({ text, historie }) }), o = (await r.text()).trim().split('\n').map((x) => JSON.parse(x));
  const chyba = o.find((x) => x.chyba)?.chyba; if (chyba) { console.log('CHYBA:', chyba); process.exit(1); }
  const odpoved = o.filter((x) => x.cast).map((x) => x.cast).join(' '); historie.push({ t: text }, { ja: 1, t: odpoved });
  console.log(`\nTy:      ${text}\nPostava: ${odpoved}\n         (výraz: ${o.find((x) => x.vyraz)?.vyraz || 'žádný'})`);
}
