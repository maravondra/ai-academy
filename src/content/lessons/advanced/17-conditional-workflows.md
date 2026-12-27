---
id: conditional-workflows
course: agent-skills-engineering
module: advanced
order: 17
title: "Podmíněné postupy"
description: "Klasifikujte zadání a zvolte správnou větev, šablonu i zdroje."
difficulty: intermediate
estimatedMinutes: 15
version: "1.0"
status: published
tags:
  - workflow
  - classification
  - templates
prerequisites:
  - degrees-of-freedom
  - progressive-disclosure
learningObjectives:
  - "Zapsat podmínky jednoznačně a bez překryvů"
  - "Vybrat šablonu a zdroje podle typu ticketu"
  - "Určit chování pro nejasné zadání"
lastReviewed: "2026-12-26"
references:
  - title: "Agent Skills: Best practices"
    url: https://agentskills.io/skill-creation/best-practices
  - title: "Agent Skills: Specification"
    url: https://agentskills.io/specification
---

## Úvod

„Potřebujeme zrychlit export“ může být chyba, požadavek i technický úkol. Pokud skill neřekne, jak se rozhodnout, každý běh zvolí jinak.

## Teorie

Podmíněný postup má tři části: **podmínku**, **větev** a **výchozí chování**. Nejčastěji chybí ta třetí.

Podmínky pište podle toho, co je vidět v zadání. „Něco, co fungovalo, nefunguje“ se dá posoudit. „Je to závažné“ ne.

```mermaid title="Klasifikace zadání"
flowchart TD
  Z[Zadání] --> A{Něco, co má fungovat, je rozbité?}
  A -->|ano| B[Bug: assets/bug.md]
  A -->|ne| C{Uživatel získá novou nebo změněnou schopnost?}
  C -->|ano| D[Story: assets/story.md a příručka ke kritériím]
  C -->|ne| E{Technická nebo organizační práce?}
  E -->|ano| F[Task: assets/task.md]
  E -->|nelze určit| G[Jedna otázka, jinak předpoklad v Open Questions]
```

Pořadí otázek je záměrné. Když zadání popisuje rozbitou funkci a zároveň přání, vyhraje chyba.

## Proč na tom záleží

Klasifikace je první krok a její chyba se promítne do všeho dalšího: špatná šablona, špatné otázky, špatný proces v Jira.

## Analogie ze softwarového inženýrství

Je to příkaz `switch` s větví `default`. Bez ní program v neznámé situaci dělá něco, co nikdo nenavrhl.

## Praktický příklad

```markdown file=jira-ticket-generator/SKILL.md lines=22-30
```

| Zadání | Typ | Rozhodující znak |
| --- | --- | --- |
| „Po aktualizaci se neukládá filtr.“ | Bug | dřív fungovalo |
| „Chci si filtr uložit pod vlastním jménem.“ | Story | nová schopnost uživatele |
| „Přesuňte noční úlohy na nový server.“ | Task | uživatel změnu neuvidí |
| „Zrychlete export.“ | nejasné | chybí současný a očekávaný stav |

## Cvičení krok za krokem

::::exercise{title="Najděte hranice klasifikace"}
1. Přidejte klasifikaci do `SKILL.md`.
2. Vymyslete dvě zadání na hranici mezi typy.
3. Předpovězte typ a pak je spusťte, každé třikrát.
4. Kde se výsledek mění, zpřesněte podmínku a přidejte test do Promptfoo.

:::solution
Zadání „Tlačítko Uložit je moc malé na mobilu“ bude pravděpodobně kolísat. Jedno možné pravidlo: „Pokud produkt porušuje vlastní pravidla návrhu nebo zadání, jde o Bug. Pokud pravidla neexistují, jde o Story.“ Důležité je, aby s ním souhlasil váš tým.
:::
::::

## Očekávaný výsledek

Jasná zadání mají ve všech opakováních stejný typ. U nejasného agent položí jednu otázku nebo zapíše předpoklad.

## Časté chyby

:::common-mistake
Načíst všechny tři šablony a pak vybírat. Agent je občas smíchá dohromady. Napište výslovně „only the matching template“.
:::

- Podmínky, které mohou platit současně, bez uvedení přednosti.
- Několik doplňujících otázek najednou, na které uživatel neodpoví.

## Best practices

:::best-practice
Pro každou větev i pro nejasný případ mějte aspoň jeden automatický test.
:::

## Ověření znalostí

```quiz
question: Které pravidlo je zapsané nejlépe?
options:
  - text: „Důležité problémy označ jako Bug.“
    why: Důležitost neurčuje typ a každý ji posoudí jinak.
  - text: „Když něco, co fungovalo, přestalo fungovat, zvol Bug.“
    correct: true
    why: Podmínku lze posoudit přímo ze zadání.
  - text: „Zvol vhodný typ.“
    why: Takové pravidlo modelu nic neříká.
```

## Shrnutí

Pište pozorovatelné podmínky, určete jejich pořadí a nezapomeňte na výchozí větev. Co když ale selže některý krok uvnitř větve? O tom je další lekce.
