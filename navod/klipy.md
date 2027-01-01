# Jak vyrobit klipy s postavou

Bez klipů mluví kreslená tvář. Když do složky `public/klipy` přidáte videa, postava ožije. Nemusíte mít všechna, začněte dvěma.

## 1. Jeden obrázek

V Gemini, ChatGPT nebo jiném generátoru vytvořte jeden obrázek postavy, z něj pak budou všechna videa. Zadání třeba:

> Realistická fotka jako z webkamery, formát 16:9. Asi šedesátiletá vymyšlená žena s krátkými fialovými vlasy a květovaným tričkem sedí doma u stolu a dívá se klidně do kamery. Za ní je hnědá obývací stěna s hrnečky. Celé vlasy jsou v záběru a nad hlavou zůstává volné místo. Denní světlo, žádný text.

Postavu si vymyslete vlastní. Nedělejte skutečného člověka bez jeho souhlasu.

## 2. Videa z toho obrázku

Ke každému videu přiložte ten samý obrázek a začněte vždy stejně:

> Vytvoř realistické video 16:9, přiložený obrázek je přesně první snímek. Zachovej přesně stejný záběr. V pozadí se nic nehýbe, kamera stojí, žádný střih, žádný text, žádná hudba. Na konci se postava vrátí do stejné klidné pózy jako na začátku.

A k tomu přidejte, co má dělat:

| Soubor | Co připsat |
|---|---|
| `klid.mp4` | Mlčky a pozorně poslouchá videohovor, občas mrkne, klidně dýchá. Pusu má zavřenou. |
| `mluvi.mp4` | Celou dobu mluví česky do kamery s vážnou tváří a drobnými pohyby hlavy. |
| `usmev.mp4` | Něco ji potěší, na chvilku se hezky usměje. |
| `jizlivy.mp4` | Zvedne jeden koutek do jízlivého úsměvu. |
| `smich.mp4` | Snaží se nerozesmát, pak jí ujede krátký smích. |
| `prekvapeni.mp4` | Doširoka otevře oči, zvedne obočí a pootevře pusu. |
| `oboci.mp4` | Pomalu zvedne jedno obočí a pochybovačně se dívá. |
| `oci.mp4` | Protočí oči a povzdechne si. |
| `mraci.mp4` | Zamračí se a stiskne rty. |

První dva jsou základ. Soubory pojmenujte přesně takhle, malými písmeny a bez háčků, a dejte je do `public/klipy`. Pak obnovte stránku.

## Co nás stálo nejvíc nervů

- **Přechody.** Když se postava v každém klipu trochu posune, je vidět střih. Pomáhá stejný první i poslední snímek a menší okno na stránce.
- **Pusa.** Rty nejsou sladěné s hlasem, postava jen mluví, dokud zní řeč. Proto mějte pod obrazem titulky, pomůžou i lidem, kteří odezírají.
- **Kvóty a cena.** Prvních šest klipů pro Boženku nás stálo dohromady **96 Kč**. Vaše cena se může lišit podle generátoru a počtu pokusů. Videa se počítají do limitu vašeho předplatného nebo kreditu. Klip na výraz stačí krátký.
