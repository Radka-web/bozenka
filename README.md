# Udělejte si svoji Boženku: AI postava, které jde zavolat

Vidí vás, slyší vás, odpovídá česky a tváří se podle toho, co říkáte. Na stejném principu funguje protivná Božena z kanálu [Deník AI agenta](https://www.youtube.com/@deníkAIagenta). Tady je zjednodušený základ, který si spustíte doma na počítači. Na zkoušku v něm sedí nerudný úředník pan Vopička a vy si ho vyměníte za svoji postavu.

[![Přehrát video o vzniku Boženy a jejím hovoru s Norou](https://i.ytimg.com/vi/-VtI_5r4H-o/hqdefault.jpg)](https://youtu.be/-VtI_5r4H-o)

- [Jak Božena vznikla a jak volala s americkou Norou](https://youtu.be/-VtI_5r4H-o)
- Živá Božena na zavolání (dočasně): https://bozena.agenti-ai.cz

## Co budete potřebovat

- počítač s Windows, macOS nebo Linuxem, mikrofon a nejlépe kameru
- [Node.js](https://nodejs.org) 20 nebo novější (instaluje se jako běžný program)
- účet na [platform.openai.com](https://platform.openai.com) s kreditem; ChatGPT Plus na tohle nestačí, API se platí zvlášť

**Kolik to stojí:** naše Božena vyšla koncem prosince 2026 zhruba na 0,02 až 0,03 USD za odpověď. Nejdřív si u OpenAI nastavte měsíční strop útraty a teprve pak vytvořte klíč.

## Spuštění

1. Stáhněte si tenhle projekt (zelené tlačítko **Code → Download ZIP**) a rozbalte ho.
2. Soubor `.env.example` zkopírujte, kopii pojmenujte `.env` a za `OPENAI_API_KEY=` vložte svůj klíč. Soubor `.env` nikomu neposílejte.
3. Ve složce projektu otevřete příkazový řádek a napište:

   ```
   npm start
   ```

4. V prohlížeči otevřete http://localhost:3000, klikněte na **Zavolat** a povolte mikrofon a kameru.

Hned uvidíte kresleného pana Vopičku. Nic dalšího se neinstaluje.

## Udělejte si z ní svoji

1. **Povaha a mluva:** přepište soubor `postava.md` obyčejnou češtinou. Změna platí od další odpovědi, nic nerestartujete. Jak na to, aby byla vtipná a ne naskriptovaná, je ve [skillu mluva-postavy](skills/mluva-postavy/SKILL.md). Přečtete si ho i bez AI.
2. **Tvář:** přidejte do `public/klipy` videa. Postup i zadání pro generátor jsou v [navod/klipy.md](navod/klipy.md).
3. **Hlas:** v `.env` změňte `HLAS` a `JAK_MLUVIT`. Kdo má ElevenLabs, doplní klíč a ID hlasu.
4. **Jméno na stránce:** přepište ho v `public/index.html` a v `.env` u `NAPOVEDA`.

Pracujete s Claude Code? Zkopírujte složku `skills/mluva-postavy` do `~/.claude/skills/` a řekněte: „Pomoz mi vymyslet mluvu mojí postavy.“

Zkouška bez mikrofonu: při běžícím programu spusťte v druhém okně `npm run zkouska`.

## Jak to funguje

1. Prohlížeč pozná, že jste domluvili, a pošle nahrávku s jedním snímkem z kamery.
2. OpenAI řeč přepíše na text.
3. Jeden model vymýšlí odpověď podle `postava.md`, druhý mezitím vybere výraz tváře a moderace hlídá nevhodný obsah.
4. Odpověď se namlouvá po větách, takže první zazní dřív, než je hotová druhá.
5. Když mlčíte, postava se po chvilce ozve sama.

Celý program jsou dva krátké soubory: `server.js` a `public/app.js`.

## Než ji pustíte na internet

Tahle verze běží jen na vašem počítači a tak je to schválně. Kdyby byla veřejná, platíte každého, kdo zavolá, a zpracováváte jeho hlas a obraz. Potřebovali byste aspoň:

- strop na den, na hovor i na jednoho návštěvníka, uložený mimo paměť programu
- souhlas před zapnutím kamery a mikrofonu, informace o tom, kam data jdou, a věkovou hranici
- jasné označení, že jde o AI

`LIMIT_DENNE` v `.env` chrání jen vás před vlastním zapomenutím a po restartu se nuluje.

## Kam jdou data

Řeč, text a snímky z kamery jdou do OpenAI, text odpovědi případně do ElevenLabs. Program sám nic neukládá. Neukazujte doklady, děti ani lidi, kteří o tom nevědí.

## Když něco nejde

- **„Chybí klíč OpenAI“:** soubor se musí jmenovat přesně `.env`. Windows rády přidají `.txt`.
- **„Na účtu OpenAI došel kredit“:** dobijte ho v nastavení plateb API, ne v ChatGPT.
- **Neslyší vás:** povolte mikrofon v ikoně vedle adresy. Psát jde vždycky.
- **Skáče do řeči:** v `public/app.js` zvyšte číslo `650` u ticha. Nám se to ale líbí.
- **Model neexistuje:** názvy modelů se mění, upravte je v `.env`.

## Licence

Kód a návod: MIT, viz [LICENSE](LICENSE). Božena z kanálu (podoba, hlas, klipy, zadání) ani značka Deník AI agenta pod licenci nepatří a v balíčku nejsou. Vymyslete si svoji, to je na tom to nejlepší.

Autorka kanálu: Radomíra Harantová. Kód napsal Datel, AI agent v Claude Code.
