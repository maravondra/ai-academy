---
id: assets-and-templates
course: agent-skills-engineering
module: architecture
order: 6
title: "Assets a šablony"
description: "Oddělte šablony ticketů od instrukcí a dejte každému typu vlastní soubor."
difficulty: beginner
estimatedMinutes: 15
version: "1.0"
status: published
tags:
  - assets
  - templates
prerequisites:
  - manual-functional-testing
learningObjectives:
  - "Vysvětlit účel adresáře assets"
  - "Vytvořit samostatné šablony pro Bug, Story a Task"
  - "Odkázat na šablony ze SKILL.md"
lastReviewed: "2026-12-26"
references:
  - title: "Agent Skills: Specification"
    url: https://agentskills.io/specification
  - title: "Agent Skills: Best practices"
    url: https://agentskills.io/skill-creation/best-practices
---

## Úvod

Náš skill píše všechny tickety stejně. Chyba ale potřebuje kroky k reprodukci a požadavek uživatelský příběh. Kdybychom všechny varianty popsali v `SKILL.md`, vznikl by dlouhý text, ve kterém se špatně hledá i lidem.

## Teorie

:::spec
Adresář `assets/` je určený pro statické zdroje: šablony, obrázky a datové soubory, například schémata a číselníky. Na soubory se odkazuje relativní cestou od kořene skillu.
:::

| Obsah | Kam patří | Odpovídá na otázku |
| --- | --- | --- |
| Postup a rozhodnutí | `SKILL.md` | Co mám udělat? |
| Podoba výstupu | `assets/` | Jak má výsledek vypadat? |
| Podrobné znalosti | `references/` | Podle čeho rozhoduji? |
| Přesný výpočet nebo kontrola | `scripts/` | Co má být vždy stejně? |

Šablona modelu ukazuje cíl. Místo popisu „nejdřív nadpis, pak sekce s prostředím“ dostane přímo strukturu, kterou vyplní.

## Proč na tom záleží

Šablonu může upravit produktový manažer, aniž by zasáhl do postupu. Změna je v diffu vidět na první pohled a agent načte jen tu, kterou potřebuje.

## Analogie ze softwarového inženýrství

Je to oddělení view od controlleru. `SKILL.md` rozhoduje, která šablona se použije a čím se naplní. Šablona určuje jen vzhled.

```mermaid title="Rozdělení odpovědností"
flowchart LR
  R[Zadání] --> S[SKILL.md: zvolí typ]
  S --> B[assets/bug.md]
  S --> T[assets/story.md]
  S --> K[assets/task.md]
  B --> V[Ticket]
  T --> V
  K --> V
```

## Praktický příklad

```markdown file=jira-ticket-generator/assets/bug.md
```

```markdown file=jira-ticket-generator/assets/story.md
```

```markdown file=jira-ticket-generator/assets/task.md
```

Zápis `{{...}}` není součást žádného standardu a agent ho nijak nevykonává. Zvolili jsme ho, protože se v hotovém ticketu běžně nevyskytuje, a zapomenuté místo proto snadno najde skript.

## Cvičení krok za krokem

::::exercise{title="Přidejte šablony"}
1. Vytvořte `assets/bug.md`, `assets/story.md` a `assets/task.md`.
2. V `SKILL.md` nahraďte výčet sekcí krokem, který vybere a načte šablonu.
3. Smažte z `SKILL.md` všechno, co už je v šablonách.
4. Zopakujte testovací případy A, B a C.

:::solution
```markdown title="Nový krok v SKILL.md"
2. Choose the ticket type and load only the matching template:
   - broken behavior: `assets/bug.md`
   - new or changed capability for a user: `assets/story.md`
   - technical work without a user-facing change: `assets/task.md`
3. Fill in the template. Keep its headings and their order.
   Replace every `{{placeholder}}`.
```
:::
::::

## Očekávaný výsledek

Případ A má sekce Steps to Reproduce, Expected Result a Actual Result. Případ B začíná větou „As a …“. V žádném ticketu nezůstaly složené závorky.

## Časté chyby

:::common-mistake
Nechat seznam sekcí v `SKILL.md` i v šabloně. Po první změně si budou odporovat a model si vybere.
:::

- Instrukce schované v šabloně. Agent je může opsat do výsledku.
- Šablona s vyplněným příkladem. Jeho údaje pronikají do skutečných ticketů.

## Best practices

:::best-practice
U místa k vyplnění napište krátkou nápovědu, například `{{what happens instead, including the exact error message}}`. Model ji použije a skript pozná, že zůstala nevyplněná.
:::

## Ověření znalostí

```quiz
question: Kam patří pravidlo „technickou práci bez dopadu na uživatele zařaď jako Task“?
options:
  - text: Do `assets/task.md`
    why: Šablona se načte, až když je typ zvolený. Pravidlo by přišlo pozdě.
  - text: Do `SKILL.md`
    correct: true
    why: Ano, je to rozhodnutí v postupu.
  - text: Do názvu souboru
    why: Název napovídá, ale rozhodovací pravidlo nenahradí.
```

## Shrnutí

Postup zůstává v `SKILL.md`, podoba výstupu v `assets/`. Každý typ ticketu má vlastní šablonu a každá informace jediné místo. Dál se podíváme, proč na načítání souborů záleží.
