---
id: skill-refactoring
course: agent-skills-engineering
module: advanced
order: 22
title: "Refaktoring skillu a princip DRY"
description: "Odstraňte duplicity a rozpory a doveďte SKILL.md do finální podoby."
difficulty: advanced
estimatedMinutes: 30
version: "1.0"
status: published
tags:
  - refactoring
  - dry
  - maintainability
prerequisites:
  - skill-discovery
  - few-shot-examples
  - error-handling
learningObjectives:
  - "Najít duplicitní a protichůdné instrukce"
  - "Rozdělit obsah mezi soubory podle odpovědnosti"
  - "Refaktorovat pod ochranou testů"
lastReviewed: "2026-12-26"
references:
  - title: "Agent Skills: Best practices"
    url: https://agentskills.io/skill-creation/best-practices
  - title: "Agent Skills: Specification"
    url: https://agentskills.io/specification
---

## Úvod

Skilly rostou stejně jako kód. Po každém problému někdo připíše pravidlo a málokdo nějaké smaže. V této lekci projdeme celý refaktoring od nepřehledné verze k finální.

## Teorie

| Problém | Jak se pozná | Následek |
| --- | --- | --- |
| Duplicita | totéž pravidlo dvakrát jinými slovy | změní se jen jedno místo |
| Rozpor | dvě pravidla nelze splnit zároveň | model si náhodně vybere |
| Výplň | „jsi expert světové úrovně“ | zabírá kontext bez přínosu |
| Špatné místo | šablony v postupu | načítá se, co není potřeba |

Refaktoring znamená změnu struktury se zachováním chování. Rozpor ale zachovat nejde. Musíte rozhodnout, které pravidlo platí, a takové rozhodnutí patří do samostatného commitu.

## Proč na tom záleží

Rozpory jsou zákeřné, protože skill občas funguje. Chování závisí na tom, které pravidlo model zrovna upřednostní, a selhání se těžko opakuje.

## Analogie ze softwarového inženýrství

Princip DRY se týká znalostí, ne textu. Stejné pravidlo má mít jediné místo, odkud platí. Zároveň platí, že refaktorovat bez testů je jen přepisování.

## Praktický příklad

### Před úpravou

```markdown file=stages/02-before-refactoring/jira-ticket-generator/SKILL.md
```

Projde strukturální validací. Přesto v něm najdeme:

- **rozpor:** „exactly five“ proti „not more than three“ kritériím,
- **rozpor:** „ask the user“ proti „never ask“,
- **duplicitu:** povinné sekce chyby dvakrát, testovatelnost třikrát,
- **nekonečnou smyčku:** „keep checking until it is perfect“,
- **slabý popis**, podle kterého se skill nevyvolá.

### Postup

1. Spusťte testy a uložte výchozí výsledky.
2. Vyřešte rozpory a rozhodnutí zapište.
3. Přesuňte struktury ticketů do `assets/` a pravidla kritérií do `references/`.
4. Kontroly struktury svěřte skriptu.
5. Smažte výplň a duplicity.
6. Po každém kroku znovu spusťte testy.

### Po úpravě

```markdown file=jira-ticket-generator/SKILL.md
```

| Rozhodnutí | Nové pravidlo |
| --- | --- |
| Počet kritérií | alespoň dvě, horní hranice není |
| Chybějící údaje | jedna otázka jen u nejasného typu, jinak Unknown a Open Questions |
| Konec kontroly | nejvýše dvě opakování |

Nový soubor není kratší. Má ale jediné místo pro každé pravidlo a říká i to, co dělat při chybě. Cílem je srozumitelnost, ne počet řádků.

## Cvičení krok za krokem

::::exercise{title="Proveďte refaktoring"}
1. Uložte verzi před úpravou do větve a spusťte na ní testy.
2. Vyznačte duplicity a rozpory, než si přečtete náš seznam.
3. Proveďte kroky postupu, každý jako samostatný commit.
4. Porovnejte metriky v Promptfoo před úpravou a po ní.
5. Zvyšte `metadata.version`.

:::solution
Finální podobu máte v ukázce. Pokud se některá metrika zhoršila, vraťte poslední commit a změnu rozdělte. Díky malým krokům víte přesně, která věta za to může.
:::
::::

## Očekávaný výsledek

Každé pravidlo najdete na jednom místě, strukturální validace prochází a výsledky evaluace nejsou horší než před úpravou.

## Časté chyby

:::common-mistake
Přepsat celý skill najednou podle nejlepšího vědomí. Když se výsledky zhorší, nemáte kde hledat příčinu.
:::

- Smazat pravidlo, které vypadá zbytečně, bez spuštění testu, kvůli kterému vzniklo.
- Rozdělit krátký skill do deseti souborů. I skákání mezi soubory něco stojí.

## Best practices

:::best-practice
Než pravidlo přidáte, zkuste upravit nebo smazat stávající. U nového si poznamenejte, který test ho vyžaduje.
:::

## Ověření znalostí

```quiz
question: Skill říká „vždy se zeptej na chybějící údaje“ i „nikdy se neptej“. Co s tím?
options:
  - text: Nechat obojí, model si poradí.
    why: Pokaždé si může poradit jinak.
  - text: Rozhodnout, co platí, zapsat jediné pravidlo a upravit testy.
    correct: true
    why: Ano. Jde o změnu chování, takže patří do samostatného commitu.
  - text: Přidat třetí pravidlo, které rozpor vysvětlí.
    why: Složitost ještě vzroste a rozpor zůstane.
```

## Shrnutí

Odstraňte rozpory, dejte každému pravidlu jedno místo a pracujte v malých krocích pod dohledem testů. Jira Ticket Generator má finální podobu. Poslední modul se dívá na prostředí kolem něj.
