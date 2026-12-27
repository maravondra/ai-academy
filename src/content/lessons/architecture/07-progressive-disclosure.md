---
id: progressive-disclosure
course: agent-skills-engineering
module: architecture
order: 7
title: "References a Progressive Disclosure"
description: "Načítejte znalosti ve chvíli, kdy jsou potřeba, a šetřete kontext."
difficulty: intermediate
estimatedMinutes: 20
version: "1.0"
status: published
tags:
  - references
  - context
  - tokens
prerequisites:
  - assets-and-templates
learningObjectives:
  - "Popsat tři úrovně načítání skillu"
  - "Přesunout podrobné znalosti do adresáře references"
  - "Napsat podmínku, která říká, kdy soubor načíst"
lastReviewed: "2026-12-26"
references:
  - title: "Agent Skills: Specification"
    url: https://agentskills.io/specification
  - title: "Agent Skills: Best practices"
    url: https://agentskills.io/skill-creation/best-practices
  - title: "Claude Code: Skills"
    url: https://code.claude.com/docs/en/skills
---

## Úvod

Chceme, aby skill psal dobrá akceptační kritéria. K tomu patří pravidla, dobré i špatné příklady a vysvětlení. Kdyby bylo všechno v `SKILL.md`, platili bychom za to při každém použití, i u jednoduchého úkolu.

## Teorie

:::spec{title="Progressive disclosure"}
Agent načítá skill ve třech krocích podle toho, jak potřeba roste.
:::

| Úroveň | Co se načte | Kdy | Doporučený rozsah |
| --- | --- | --- | --- |
| 1. Metadata | `name` a `description` všech skillů | při startu | asi 100 tokenů na skill |
| 2. Instrukce | celé tělo `SKILL.md` | při aktivaci | do 5000 tokenů a 500 řádků |
| 3. Zdroje | jednotlivé soubory | když si je úkol vyžádá | co nejmenší |

Adresář `references/` je místo pro dokumentaci, kterou agent čte podle potřeby. Specifikace doporučuje odkazovat přímo ze `SKILL.md` a neskládat řetězce, kde jeden soubor posílá do druhého.

### Kontext není jen cena

Kontextové okno sdílí instrukce skillu, historie konverzace i zdrojový kód. Každá nepodstatná věta soupeří o pozornost modelu s těmi důležitými. Kratší kontext bývá nejen levnější, ale i spolehlivější.

:::platform{title="Claude Code"}
Obsah vyvolaného skillu zůstává v konverzaci i v dalších krocích. Dlouhé `SKILL.md` tedy platíte po zbytek sezení, ne jednou.
:::

## Proč na tom záleží

Firma může mít desítky skillů. Díky první úrovni o nich agent ví, aniž by četl jejich obsah. Díky třetí může mít jeden skill rozsáhlé znalosti a přesto zůstat lehký.

## Analogie ze softwarového inženýrství

Jde o lazy loading. Aplikace při startu nestáhne všechny obrazovky, ale jen tu první. Stejně jako u něj musí být jasné, co načtení spustí. Bez podmínky se soubor buď načte vždy, nebo nikdy.

## Praktický příklad

```markdown file=jira-ticket-generator/references/acceptance-criteria.md
```

Důležitější než samotný soubor je odkaz na něj:

:::illustrative{title="Slabý odkaz"}
`See references/ for more information.` Agent neví, co tam najde ani jestli to potřebuje.
:::

:::illustrative{title="Dobrý odkaz"}
`Read references/acceptance-criteria.md before writing Acceptance Criteria for a Story, or when a criterion feels vague.` Je jasné co, kdy a proč.
:::

:::details{title="Hrubý odhad úspory"}
Předpokládejme `SKILL.md` o 700 tokenech, tři šablony po 120 a příručku o 350 tokenech. Čísla jsou ilustrativní.

- Vše v jednom souboru: 700 + 360 + 350 = **1410 tokenů** pokaždé.
- Bug se šablonou: 700 + 120 = **820 tokenů**.
- Story se šablonou a příručkou: 700 + 120 + 350 = **1170 tokenů**.

U malého skillu je rozdíl drobný. S deseti příručkami už rozhoduje.
:::

## Cvičení krok za krokem

::::exercise{title="Přidejte příručku načítanou podle potřeby"}
1. Vytvořte `references/acceptance-criteria.md`.
2. Do `SKILL.md` přidejte odkaz s podmínkou.
3. Zadejte ticket typu Bug a sledujte v průběhu práce agenta, které soubory čte.
4. Zadejte Story a porovnejte.

:::solution
U chyby má agent číst `SKILL.md` a `assets/bug.md`. U Story navíc `assets/story.md` a příručku. Pokud čte všechno, zpřesněte podmínku a doplňte slovo „only“. Pokud nečte příručku nikdy, přesuňte odkaz přímo ke kroku, ve kterém je potřeba.
:::
::::

## Očekávaný výsledek

Agent načítá jen soubory pro daný typ. Kritéria u Story jsou testovatelná a každé popisuje jednu podmínku.

## Časté chyby

:::common-mistake
Přesunout do `references/` pravidlo, které platí vždy. Agent ho pak občas nepřečte. Co je nutné pokaždé, patří do `SKILL.md`.
:::

- Jeden obří soubor `REFERENCE.md`, kvůli jehož jedné větě se načte celý.
- Řetězení odkazů přes několik souborů.

## Best practices

:::best-practice
Pro každý soubor doplňte větu „Přečti X, když Y“. Pokud Y neumíte říct, soubor pravděpodobně nepotřebujete.
:::

## Ověření znalostí

```quiz
question: Co má agent ze skillu k dispozici hned po startu?
options:
  - text: "`name` a `description`"
    correct: true
    why: Ano. Podle nich se rozhoduje, jestli načte zbytek.
  - text: Celé `SKILL.md`
    why: Tělo se načte až při aktivaci.
  - text: "`SKILL.md` a obsah `references/`"
    why: Zdroje se načítají až jako poslední a jednotlivě.
```

```quiz
question: Pravidlo „nikdy si nevymýšlej fakta“ platí pro každý ticket. Kam patří?
options:
  - text: Do `SKILL.md`
    correct: true
    why: Správně. Platí vždy, takže nesmí záviset na načtení dalšího souboru.
  - text: Do `references/`
    why: Agent by ho u jednoduchého zadání nemusel vůbec přečíst.
```

## Shrnutí

Metadata jsou v kontextu stále, instrukce po aktivaci a zdroje až na vyžádání. Dobrý odkaz říká, co načíst a kdy. Zbývá poslední druh souborů: kód.
