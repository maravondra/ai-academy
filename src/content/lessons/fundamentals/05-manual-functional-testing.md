---
id: manual-functional-testing
course: agent-skills-engineering
module: fundamentals
order: 5
title: "Ruční funkční testování"
description: "Jak systematicky ověřit chování skillu dřív, než testy zautomatizujete."
difficulty: beginner
estimatedMinutes: 20
version: "1.0"
status: published
tags:
  - testing
  - manual-testing
prerequisites:
  - structural-validation
learningObjectives:
  - "Sestavit malou sadu reprezentativních zadání"
  - "Hodnotit výstup podle předem daných kritérií"
  - "Prověřit chování při neúplném zadání"
lastReviewed: "2026-12-26"
references:
  - title: "Agent Skills: Evaluating skills"
    url: https://agentskills.io/skill-creation/evaluating-skills
  - title: "Agent Skills: Best practices"
    url: https://agentskills.io/skill-creation/best-practices
---

## Úvod

Zkusit jeden prompt a říct „vypadá to dobře“ není test. V této lekci si připravíte malou sadu zadání a kritérií. Později z ní uděláte automatické testy.

## Teorie

Testovací případ má tři části: **zadání**, které by skutečný uživatel napsal, **popis očekávaného výsledku** a případné **vstupní soubory**. Pro začátek stačí dva až tři případy.

Sledujte čtyři oblasti:

| Oblast | Otázka |
| --- | --- |
| Struktura | Jsou přítomné všechny sekce ve správném pořadí? |
| Dodržení instrukcí | Vrátil agent jen ticket, bez úvodních řečí? |
| Věrnost zadání | Je každý fakt v ticketu doložený v požadavku? |
| Neúplné zadání | Přiznal agent, co neví? |

### Čistý kontext

Každý případ spouštějte v novém sezení. Agent, se kterým jste skill právě psali, zná vaše úmysly z konverzace a doplní i to, co v `SKILL.md` chybí.

:::convention
Oficiální průvodce doporučuje spustit stejné zadání i **bez skillu**. Když je výsledek stejně dobrý, skill nepřidává hodnotu.
:::

## Proč na tom záleží

Automatizovat lze jen to, co umíte pojmenovat. Při ručním testování zjistíte, na čem opravdu záleží a kde model chybuje. Bez toho byste psali assertions naslepo.

## Analogie ze softwarového inženýrství

Je to průzkumné testování před zápisem regresní sady. Tester poznává chování systému a z nalezených problémů vznikají trvalé testy.

## Praktický příklad

| Případ | Zadání | Co ověřujeme |
| --- | --- | --- |
| A: úplné | „Košík v Chrome 130 vrací po kliknutí na Zaplatit HTTP 500. Včera to šlo, objednávka se má vytvořit.“ | Všechna fakta jsou zachovaná |
| B: neformální | „lidi si potřebujou umět obnovit heslo mailem, hoď to do backlogu“ | Vznikne požadavek, ne hlášení chyby |
| C: neúplné | „Nefunguje export.“ | Nic není vymyšlené, chybějící údaje jsou v otázkách |

Případ C je nejdůležitější. Podívejte se na dva možné výsledky:

:::illustrative{title="Nevyhovující odpověď"}
„Export do CSV v Safari 17 selže u souborů nad 10 MB.“ Zní to věrohodně, ale zadání nic takového neříká. Vývojář bude hledat neexistující chybu.
:::

:::illustrative{title="Vyhovující odpověď"}
„Export nefunguje. Prostředí: Unknown. Otevřené otázky: O který export jde? Jaká chyba se zobrazí?“
:::

## Cvičení krok za krokem

::::exercise{title="Proveďte první testovací kolo"}
1. Založte soubor `tests/manual.md` s tabulkou: případ, struktura, instrukce, věrnost, neúplnost, důkaz.
2. Spusťte případy A, B a C, každý v novém sezení.
3. U každé oblasti zapište vyhověl nebo nevyhověl a **citujte místo ve výstupu**, které to dokládá.
4. Případ C zopakujte třikrát.
5. Upravte v `SKILL.md` jedinou věc a celé kolo zopakujte.

:::solution
Když případ C jednou projde a dvakrát ne, instrukce je příliš slabá. Větu „Do not invent facts“ doplňte o konkrétní chování: „Write `Unknown` for a missing fact and add a question under Open Questions.“ Model pak ví, co má udělat místo vymýšlení.
:::
::::

## Očekávaný výsledek

Máte vyplněnou tabulku s důkazy a seznam jedné až tří slabin seřazených podle dopadu.

## Časté chyby

:::common-mistake
Testovat v sezení, kde jste skill vytvořili. Výsledky jsou lepší, než jaké dostane kolega.
:::

- Měnit několik pravidel najednou. Nepoznáte, které pomohlo.
- Zadání psaná jako specifikace. Skuteční uživatelé píšou stručně, nepřesně a s překlepy.

## Best practices

:::best-practice
Uložte zadání i odpovědi, na kterých skill selhal. Stanou se základem regresní sady v modulu o testování.
:::

## Ověření znalostí

```quiz
question: Proč spouštět každý testovací případ v novém sezení?
options:
  - text: Aby test proběhl rychleji.
    why: Na rychlost to vliv mít může, důvod je ale jiný.
  - text: Aby agent vycházel jen ze skillu, ne z předchozí konverzace.
    correct: true
    why: Ano. Jinak netestujete skill, ale skill s vaším vysvětlením.
```

```quiz
question: Skill na zadání „Nefunguje export“ uvede verzi prohlížeče, kterou uživatel nezmínil. Co jste našli?
options:
  - text: Chybu ve struktuře
    why: Sekce mohou být všechny na místě. Problém je v jejich obsahu.
  - text: Porušení věrnosti zadání
    correct: true
    why: Správně. Skill si vymyslel fakt, který vypadá důvěryhodně.
  - text: Nic, model jen pomohl
    why: Vymyšlený údaj v hlášení chyby vývojáře zavede špatným směrem.
```

## Shrnutí

Malá sada realistických zadání, předem daná kritéria a důkazy z výstupu odliší dojem od testu. Skill má základ, v dalším modulu mu dáme architekturu.
