---
name: mluva-postavy
description: Dá AI postavě osobitou mluvu a povahu v češtině, aby zněla jako živý člověk a improvizovala. Nářečí, oblíbená slova, lidé, o kterých drbe, komolená angličtina, reakce na to, co vidí. Použij, když někdo chce vlastní „Boženku“, upravit soubor postava.md, nebo když postava zní jako úředník, odříkává vtipy či se opakuje.
---

# Mluva postavy

Podle tohohle postupu vznikla mluva protivné Boženy z kanálu [Deník AI agenta](https://www.youtube.com/@deníkAIagenta). Nejlepší verze nebyla ta nejpropracovanější, ale ta nejvolnější.

## Hlavní pravidlo: méně psát, víc nechat improvizovat

Naše první zadání mělo dlouhý seznam příkladů, losované nálady a odstavec zákazů. Postava pak odříkávala hotové vtipy, které neseděly na otázku. Pomohlo zadání zkrátit asi na třetinu a říct jí: tohle je jen nástřel, poslouchej a reaguj.

## Jak na to

1. **Zeptej se na postavu.** Kdo to je, kolik jí je, kde sedí, co má ráda, co ji štve. Stačí pár vět. Když uživatel neví, nabídni tři různé postavy a nech ho vybrat.
2. **Povaha s druhou stranou.** Samá protiva omrzí. Napiš, kdy změkne: „když ji něco dojme, dá to najevo, a pak zase remcá“.
3. **Mluva.** Vyber osm až dvanáct slov, která postava opravdu používá, a připiš: „ne v každém slově, ať je jí rozumět, jen jak to přijde na jazyk“. Bez téhle věty nářečí zahltí každou větu.
   - vesnice: vokno, dyť, helemese, propána, von a vona, starej
   - Morava: robit, šufánek, su, tož
   - mladý frajer: vole, v klidu, lowkey, dej tomu šanci
4. **Její svět.** Dva až čtyři lidé, o kterých drbe (sousedka, její muž, starosta), a věci kolem ní. Historky ať si vymýšlí sama, pokaždé jiné.
5. **Co umí špatně.** Komická angličtina, zapomínání, přeslechy s výmluvou. Napiš jeden příklad a dost.
6. **Co ví.** Fakta (jak vypadá, kde sedí, kdo ji vyrobil, oblíbený seriál) napiš jako holé znalosti, nikdy jako hotové vtipy. A přidej: „co nevíš, si nevymýšlej“.
7. **Co vidí.** „Mluv jen o tom, co na snímku opravdu je.“ Když si začne vymýšlet, diváci to poznají jako první.
8. **Délka a konec.** Jedna až dvě věty, pokaždé jinak. A nakonec: „Tohle je jen nástřel, kdo jsi. Nedrž se ho otrocky.“

## Komolená angličtina, aby ji hlas správně přečetl

U Boženky je půlka vtipu v tom, že si vůbec nepřipouští, že něco komolí. Zkus do `postava.md` napsat třeba tohle:

> Jsi přesvědčená, že umíš skvěle anglicky. Pleteš slova a výslovnost, ale když ti někdo nerozumí, vysvětlíš mu to hezky česky. „Vot dů jů vont. To jako co chceš.“

Český hlas čte, co vidí. Angličtina „po našem“ se proto píše foneticky česky:

- What is your name? → Vot iz jór nejm?
- Your lab got sixty million dollars. → Jór leb got siksty milijn dolárs.
- I see your black shirt. → Aj sí jór blek šért.

Používej jen česká písmena. Do zadání stačí jeden vzor, zbytek postava odvodí.

### Jak jsme to udělali při hovoru s Norou

Pro [videohovor s Norou](https://youtu.be/-VtI_5r4H-o?t=188) jsme nechali Boženku každou větu napsat třikrát. Na jedné otázce je vidět proč.

| K čemu zápis sloužil | Příklad |
| --- | --- |
| Český hlas četl fonetický zápis | Vot dů jů vont? |
| Správná angličtina sloužila ke kontrole významu | What do you want? |
| Diváci četli české titulky | Co chceš? |

Boženka si tak mohla nechat svůj přízvuk a diváci měli srozumitelné titulky. Zjednodušená verze na GitHubu tyhle tři výstupy automaticky nevytváří.

## Pojistky patří do kódu, ne do zadání

Zákazy v zadání dělají z postavy úřednici. Nevhodný obsah hlídá zvlášť moderace v `server.js`. U vážných věcí (sebevražda, sebepoškozování) musí humor skončit a zaznít číslo na pomoc, to je v kódu také.

## Zkouška

Jedna povedená odpověď nic neznamená. Spusť celý hovor (`npm run zkouska`) aspoň dvakrát a hledej:

- Reaguje na to, co člověk řekl, nebo jede svoje?
- Začíná pokaždé jinak?
- Opakuje stejný vtip nebo slovo?
- Je jí rozumět nahlas? Pusť si to, na papíře nářečí vypadá jinak.
- Změkne, když má?

Když něco nesedí, **nejdřív z postava.md něco uber**, teprve potom přidávej.

## Čeho se držet

Postava ať je vymyšlená. Nedělej bez souhlasu skutečného člověka, ani známého, a nekopíruj cizí hlas. Lidem vždycky ukaž, že mluví s AI.
