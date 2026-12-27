---
id: test-reporting
course: agent-skills-engineering
module: testing
order: 14
title: "Reportování a analýza výsledků"
description: "Od červeného testu k příčině: webové rozhraní, exporty a trend úspěšnosti."
difficulty: intermediate
estimatedMinutes: 15
version: "1.0"
status: published
tags:
  - promptfoo
  - reporting
  - analysis
prerequisites:
  - automated-skill-testing
learningObjectives:
  - "Najít příčinu selhání v přehledu výsledků"
  - "Exportovat výsledky pro CI"
  - "Odlišit chybu skillu, testu a prostředí"
lastReviewed: "2026-12-26"
references:
  - title: "Promptfoo: Command line"
    url: https://www.promptfoo.dev/docs/usage/command-line/
  - title: "Agent Skills: Evaluating skills"
    url: https://agentskills.io/skill-creation/evaluating-skills
---

## Úvod

Souhrn „2 ze 3 prošly“ neříká, co opravit. V této lekci projdeme cestu od čísla ke konkrétní větě v `SKILL.md`.

## Teorie

Promptfoo rozlišuje tři stavy:

| Stav | Význam | Kde hledat |
| --- | --- | --- |
| passed | všechny povinné kontroly prošly | nikde |
| failed | odpověď přišla, ale nevyhověla | skill nebo kontrola |
| error | odpověď vůbec nevznikla | adaptér, přihlášení, síť |

### Webové rozhraní

```bash
npx promptfoo view
```

V detailu testu uvidíte zadání, celý výstup, seznam kontrol s důvody a pojmenované metriky. Předchozí evaluace zůstávají uložené, takže lze porovnat verzi před úpravou a po ní.

:::warning
Výstupy mohou obsahovat interní informace ze zadání. Příkaz `promptfoo share` je nahrává na server, ve výchozím nastavení mimo vaši firmu. Dokud není jasné, co se smí sdílet, používejte místní soubory.
:::

### Exporty

```bash
npx promptfoo eval -o results.json results.junit.xml report.html
```

`results.junit.xml` umí zobrazit většina CI systémů, `report.html` si otevře kdokoli a `results.json` zpracuje skript.

## Proč na tom záleží

Bez rozboru máte sklon přidat do skillu další pravidlo po každém selhání. Přitom může být špatně kontrola nebo prostředí a skill zbytečně naroste.

## Analogie ze softwarového inženýrství

Postup je stejný jako u nestabilního integračního testu. Nejdřív vyloučíte infrastrukturu, pak samotný test a až nakonec měníte produkční kód.

```mermaid title="Rozbor neúspěšného testu"
flowchart TD
  F[Test neprošel] --> E{Vznikla odpověď?}
  E -->|ne| I[Prostředí: adaptér, token, síť]
  E -->|ano| M{Je ticket podle člověka v pořádku?}
  M -->|ano| T[Opravit kontrolu]
  M -->|ne| R{Selhává opakovaně?}
  R -->|vždy| S[Chybí nebo si odporuje instrukce]
  R -->|občas| N[Instrukce je nejednoznačná]
```

## Praktický příklad

Do uložené odpovědi jsme úmyslně vložili nevyplněné místo. Výsledek:

```text
Results:
  ✓ 2 passed (66.67%)
  ✗ 1 failed (33.33%)
  0 errors (0%)
```

```text title="Důvod v detailu testu"
Expected output to not contain "{{"
```

Jde o stav failed, ne error, takže adaptér je v pořádku. Selhala jen metrika `no-placeholders`. Skill tedy typ i strukturu zvolil dobře, ale šablonu nedokončil.

## Cvičení krok za krokem

::::exercise{title="Rozeberte tři selhání"}
Určete příčinu a další krok:

1. Všechny testy skončily stavem error s hlášením `Copilot CLI ended with exit code 1`.
2. Kontrola `contains: Unknown` selhala, ticket ale obsahuje `Environment: not specified`.
3. Neúplné zadání projde ve třech běžích z pěti. Ve zbylých dvou se objeví vymyšlený prohlížeč.

:::solution
1. **Prostředí.** Spusťte `copilot -p "Reply with OK." -s` ručně a zkontrolujte přihlášení.
2. **Skill, nebo kontrola podle dohody.** Pokud tým trvá na slově Unknown, zpřesněte instrukci. Pokud ne, povolte v kontrole obě varianty.
3. **Nejednoznačná instrukce.** Řekněte modelu, co má napsat místo chybějícího údaje, a znovu změřte pět běhů.
:::
::::

## Očekávaný výsledek

Ke každému selhání umíte říct příčinu a důkaz. Až potom něco měníte.

## Časté chyby

:::common-mistake
Spouštět sadu tak dlouho, dokud neprojde. Úspěšný pokus nestabilitu nevyřešil, jen ji schoval.
:::

- Uvolnit kontrolu jen proto, aby test zezelenal.
- Porovnávat výsledky běhů s různými modely, jako by se lišil jen skill.

## Best practices

:::best-practice
Ke každé evaluaci uložte verzi skillu, model a verzi CLI. V Promptfoo k tomu slouží `--tag key=value` a `--description`.
:::

## Ověření znalostí

```quiz
question: Test selhal, ale člověk považuje ticket za správný. Co s tím?
options:
  - text: Přidat do skillu pravidlo, aby test prošel.
    why: Zhoršili byste skill kvůli špatnému testu.
  - text: Upravit kontrolu, aby ověřovala skutečný požadavek.
    correct: true
    why: Ano. Kontrola byla příliš přísná nebo měřila něco jiného.
  - text: Test smazat.
    why: Požadavek možná platí dál, jen je špatně zapsaný.
```

## Shrnutí

Nejdřív rozlište error a failure, pak posuďte ticket očima člověka a nakonec opravte skill, kontrolu nebo prostředí. Zbývá otázka, jakou verzi skillu vlastně testujete.
