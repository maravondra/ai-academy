---
id: error-handling
course: agent-skills-engineering
module: advanced
order: 18
title: "Zpracování chyb a opakování"
description: "Chybějící informace, nedostupné zdroje, limity pokusů a podmínky ukončení."
difficulty: advanced
estimatedMinutes: 20
version: "1.0"
status: published
tags:
  - errors
  - retry
  - reliability
prerequisites:
  - conditional-workflows
learningObjectives:
  - "Rozdělit chyby podle toho, jak na ně reagovat"
  - "Omezit počet opakování a určit konec"
  - "Přiznat neúplný výsledek uživateli"
lastReviewed: "2026-12-26"
references:
  - title: "Agent Skills: Using scripts"
    url: https://agentskills.io/skill-creation/using-scripts
  - title: "Agent Skills: Best practices"
    url: https://agentskills.io/skill-creation/best-practices
---

## Úvod

V ukázkách vždy existuje Python, šablona i úplné zadání. V praxi něco z toho chybí. Bez pokynů agent improvizuje a uživatel se o tom nemusí dozvědět.

## Teorie

| Situace | Pomůže opakování? | Správná reakce |
| --- | --- | --- |
| Chybí informace v zadání | ne | zeptat se, nebo zapsat Unknown a otázku |
| Chybí šablona nebo soubor | ne | říct, co chybí, a použít popsanou náhradu |
| Skript našel problém | ano, po opravě | opravit konkrétní bod, nejvýše dvakrát |
| Skript nejde spustit | ne | zkontrolovat ručně a přiznat to |
| Dočasný výpadek služby | ano, s odstupem | omezený počet pokusů |
| Nedostatečná oprávnění | ne | zastavit se, neobcházet |

### Podmínky ukončení

Každá smyčka potřebuje tři konce: úspěch, vyčerpání pokusů a neopravitelnou chybu. Opakování má smysl jen tehdy, když se mezi pokusy něco změnilo.

:::warning
Limit napsaný v instrukcích je opět jen pokyn. Tvrdé omezení času a počtu kroků nastavte v nástroji, který agenta spouští, například časovým limitem úlohy v CI.
:::

## Proč na tom záleží

Nejhorší není chyba, ale tiché selhání: ticket bez kontroly, který vypadá jako zkontrolovaný.

## Analogie ze softwarového inženýrství

Platí stejná pravidla jako u volání vzdálené služby. HTTP 503 můžete zkusit znovu, HTTP 400 ne, protože stejný požadavek dopadne stejně. A k opakování vždy patří strop.

## Praktický příklad

```markdown file=jira-ticket-generator/SKILL.md lines=31-40
```

Co uvidí uživatel, když Python není k dispozici:

:::illustrative
„Automatická validace neproběhla, protože Python není dostupný. Strukturu jsem zkontroloval podle šablony.“ Následuje ticket.
:::

```mermaid title="Rozhodnutí po chybě"
stateDiagram-v2
  [*] --> Navrh
  Navrh --> Kontrola
  Kontrola --> Hotovo: kód 0
  Kontrola --> Oprava: kód 1, zbývá pokus
  Oprava --> Kontrola
  Kontrola --> SeznamProblemu: kód 1, pokusy došly
  Kontrola --> RucniKontrola: kód 2 nebo nejde spustit
  Hotovo --> [*]
  SeznamProblemu --> [*]
  RucniKontrola --> [*]
```

## Cvičení krok za krokem

::::exercise{title="Vyvolejte tři selhání"}
1. Přejmenujte `assets/bug.md` a zadejte chybu.
2. Vraťte ho a odeberte agentovi oprávnění spouštět Python.
3. Vraťte oprávnění a do skriptu dočasně vložte problém, který se vrací vždy.
4. U každého pokusu zapište, jestli agent selhání přiznal a kdy skončil.

:::solution
Pro první situaci skill zatím pokyn nemá. Doplňte například: „If the template is missing, say which file is missing and stop. Do not invent a structure.“ Ve třetí situaci má agent po dvou dalších pokusech vrátit návrh se seznamem problémů. Po cvičení skript obnovte z Gitu.
:::
::::

## Očekávaný výsledek

Ve všech třech situacích agent skončí v rozumném čase a uživatel ví, co neproběhlo.

## Časté chyby

:::common-mistake
„Když validace selže, zkus to znovu.“ Bez limitu a bez pokynu opravit příčinu vznikne nekonečná smyčka se stejným výsledkem.
:::

- Obcházení oprávnění jinou cestou. Zamítnutí je rozhodnutí, ne technická závada.
- Skript, který při chybě skončí s kódem 0.

## Best practices

:::best-practice
Chybová hlášení pište pro čtenáře, který má něco opravit: co je špatně, co se čekalo a kde to je.
:::

## Ověření znalostí

```quiz
question: Kdy má smysl krok opakovat?
options:
  - text: Agent opravil problém, který skript popsal.
    correct: true
    why: Vstup se změnil, takže výsledek může být jiný.
  - text: Uživatel neuvedl verzi aplikace.
    why: Opakováním se informace neobjeví. Patří do otázek.
  - text: Spuštění příkazu bylo zamítnuto.
    why: Zamítnutí respektujte a oznamte ho.
```

## Shrnutí

Určete, které chyby se opakují, kolikrát a co následuje potom. Neúplný výsledek vždy přiznejte. Ne každý požadavek ale má skill vůbec řešit, a to je téma další lekce.
