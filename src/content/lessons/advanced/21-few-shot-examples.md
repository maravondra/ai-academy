---
id: few-shot-examples
course: agent-skills-engineering
module: advanced
order: 21
title: "Příklady a few-shot learning"
description: "Ukažte modelu, co je dobré a co špatné akceptační kritérium."
difficulty: intermediate
estimatedMinutes: 15
version: "1.0"
status: published
tags:
  - examples
  - few-shot
  - acceptance-criteria
prerequisites:
  - progressive-disclosure
  - degrees-of-freedom
learningObjectives:
  - "Vysvětlit, kdy příklad pomůže víc než pravidlo"
  - "Sestavit dvojici dobrého a špatného příkladu"
  - "Zabránit kopírování příkladů do výstupu"
lastReviewed: "2026-12-26"
references:
  - title: "Agent Skills: Best practices"
    url: https://agentskills.io/skill-creation/best-practices
  - title: "Agent Skills: Specification"
    url: https://agentskills.io/specification
---

## Úvod

„Kritéria musí být testovatelná.“ S tím každý souhlasí a každý si pod tím představí něco jiného. Dva krátké příklady význam ukážou rychleji než odstavec vysvětlení.

## Teorie

Few-shot learning znamená, že modelu přímo v zadání ukážete několik vzorových dvojic. Model se tím nepřeučuje. Příklady jen ovlivní aktuální odpověď.

| Druh | Co ukazuje | Riziko |
| --- | --- | --- |
| Pozitivní | požadovaný tvar a úroveň detailu | model okopíruje i nepodstatné údaje |
| Negativní | hranici, kterou nepřekročit | bez vysvětlení může posloužit jako vzor |

Negativní příklad vždy označte a připojte důvod. Samotné „takhle ne“ neříká, která část je špatně.

## Proč na tom záleží

Příklady sjednocují úroveň detailu mezi běhy i mezi různými modely. Zároveň slouží lidem, kteří skill upravují.

## Analogie ze softwarového inženýrství

Příklad je jako unit test v roli dokumentace. Popis metody čtenář pochopí různě, konkrétní vstup a výstup jen jedním způsobem.

## Praktický příklad

Zadání: „Uživatel si potřebuje obnovit heslo e-mailem.“

| Kritérium | Hodnocení | Proč |
| --- | --- | --- |
| Given a registered user, when they request a password reset, then an email with a reset link is sent to their address. | dobré | výchozí stav, akce, pozorovatelný výsledek |
| The page is fast and user-friendly. | špatné | nelze rozhodnout, jestli platí |
| Use Redis for reset tokens. | špatné | předepisuje řešení, ne chování |
| Reset works and emails are sent and links expire. | špatné | tři podmínky v jedné |

Takto jsou zapsané v příručce skillu:

```markdown file=jira-ticket-generator/references/acceptance-criteria.md lines=11-22
```

:::warning{title="Pozor na čísla v příkladech"}
Když příklad obsahuje „odkaz platí 30 minut“, objeví se třicet minut i v ticketu, kde nikdo žádný čas neurčil. V příkladech proto konkrétní čísla vynechte, nebo zdůrazněte, že musí pocházet ze zadání.
:::

## Cvičení krok za krokem

::::exercise{title="Opravte kritéria"}
Přepište tato kritéria pro export do CSV. Chybějící údaj zapište jako otázku.

1. „Export je rychlý.“
2. „Použije se knihovna CsvHelper.“
3. „Export funguje a diakritika je správně a soubor má datum v názvu.“

:::solution
1. Otázka: „Jak dlouho smí export trvat a pro kolik řádků?“ Bez odpovědi kritérium nevznikne.
2. „Given a filtered table, when the user exports it, then the CSV file contains the same rows and columns.“
3. Tři položky: vytvoření souboru, zachování české diakritiky po otevření, datum exportu v názvu.
:::
::::

## Očekávaný výsledek

Skill píše kritéria s jednou podmínkou a pozorovatelným výsledkem. Údaje z příkladů se v nesouvisejících ticketech neobjevují.

## Časté chyby

:::common-mistake
Všechny příklady jsou ze stejné oblasti. Model si odvodí, že každý ticket je o přihlašování.
:::

- Deset skoro stejných příkladů. Dva až tři různé obvykle stačí a šetří kontext.
- Příklad, který porušuje vlastní pravidla skillu.

## Best practices

:::best-practice
Přidejte test, který hlídá únik příkladů: v ticketu o exportu se nesmí objevit `password reset`.
:::

## Ověření znalostí

```quiz
question: Které kritérium je nejlepší?
options:
  - text: „Aplikace musí být spolehlivá.“
    why: Chybí akce i pozorovatelný výsledek.
  - text: „Given an expired link, when the user opens it, then the page offers to send a new one.“
    correct: true
    why: Tester jednoznačně rozhodne, jestli podmínka platí.
  - text: „Tokeny se ukládají do tabulky reset_tokens.“
    why: To je implementační detail, který uživatel nepozoruje.
```

## Shrnutí

Příklady dávají pravidlům konkrétní význam. Pár různých dvojic s vysvětlením je lepší než dlouhý seznam a obsah nesmí prosakovat do výstupu. Skill je teď bohatší, takže je čas ho uklidit.
