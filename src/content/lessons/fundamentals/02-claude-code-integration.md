---
id: claude-code-integration
course: agent-skills-engineering
module: fundamentals
order: 2
title: "Integrace s Claude Code"
description: "Kam skill uložit, jak ho vyvolat a jak poznat, že ho Claude Code opravdu použil."
difficulty: beginner
estimatedMinutes: 15
version: "1.0"
status: published
tags:
  - claude-code
  - installation
prerequisites:
  - introduction-to-agent-skills
learningObjectives:
  - "Rozlišit osobní a projektovou instalaci skillu"
  - "Vyvolat skill příkazem i přirozeným zadáním"
  - "Vyřešit situaci, kdy se skill nenačte"
lastReviewed: "2026-12-26"
references:
  - title: "Claude Code: Skills"
    url: https://code.claude.com/docs/en/skills
  - title: "Agent Skills: Specification"
    url: https://agentskills.io/specification
---

## Úvod

Skill z minulé lekce zatím jen leží v repozitáři. Teď ho umístíme tam, kde ho Claude Code hledá, a spustíme ho.

## Teorie

:::platform{title="Claude Code"}
Specifikace popisuje obsah skillu, ne místo instalace. Cesty, příkazy a pořadí přednosti v této lekci platí pro Claude Code.
:::

| Rozsah | Cesta | Kdy ho zvolit |
| --- | --- | --- |
| Projektový | `.claude/skills/<name>/SKILL.md` | Pravidla sdílí celý tým, skill se verzuje s kódem |
| Osobní | `~/.claude/skills/<name>/SKILL.md` | Pomáhá jen vám, ve všech projektech |

Na Windows je domovský adresář `$HOME`, osobní skill tedy patří do `$HOME\.claude\skills`.

:::warning{title="Osobní verze má přednost"}
Když existuje osobní i projektový skill stejného jména, Claude Code použije osobní. Kolega se starou osobní kopií tak nikdy neuvidí novou týmovou verzi.
:::

### Dva způsoby vyvolání

1. **Přímo:** na začátek zprávy napíšete `/jira-ticket-generator` a za něj zadání.
2. **Automaticky:** napíšete běžnou větu a Claude skill načte, pokud úkol odpovídá poli `description`.

Přímé vyvolání je dobré pro testování instrukcí. Automatické vyvolání testuje popis. Jsou to dvě různé věci a vyplatí se je zkoušet zvlášť.

```mermaid title="Cesta od zadání k načtení skillu"
sequenceDiagram
  participant U as Uživatel
  participant C as Claude Code
  participant S as SKILL.md
  U->>C: Zadání nebo /jira-ticket-generator
  C->>C: Porovná zadání s popisy
  C->>S: Načte celé tělo
  S-->>C: Instrukce
  C-->>U: Hotový ticket
```

## Proč na tom záleží

Umístění určuje, kdo skill dostane a kdo ho aktualizuje. Projektový skill se rozšíří s každým `git pull`. Osobní si musí každý hlídat sám.

## Analogie ze softwarového inženýrství

Jde o stejné rozhodnutí jako u závislostí. Projektový skill je záznam v `package.json`, který má celý tým stejný. Osobní skill je globálně nainstalovaný nástroj, jehož verzi zná jen majitel počítače.

## Praktický příklad

```bash title="macOS a Linux"
mkdir -p .claude/skills
cp -r skills/jira-ticket-generator .claude/skills/
claude
```

```powershell title="Windows PowerShell"
New-Item -ItemType Directory -Force .claude\skills | Out-Null
Copy-Item -Recurse -Force skills\jira-ticket-generator .claude\skills\
claude
```

V Claude Code pak zadejte:

```text
/jira-ticket-generator Po kliknutí na Zaplatit vrací košík chybu 500. Včera to fungovalo.
```

## Cvičení krok za krokem

::::exercise{title="Nainstalujte a spusťte skill"}
1. Zkopírujte skill do `.claude/skills` podle ukázky.
2. Spusťte `claude` v kořeni repozitáře.
3. Napište `/` a ověřte, že se `jira-ticket-generator` nabízí.
4. Vyvolejte ho se zadáním z ukázky.
5. Otevřete nové sezení a zadejte totéž bez názvu skillu: „Připrav mi bug report na chybu 500 v košíku.“

:::solution
Když krok 3 selže, zkontrolujte cestu a název souboru a použijte `/reload-skills`. Když funguje krok 4 a krok 5 ne, instrukce jsou v pořádku a chyba je v popisu. Jak ho ladit, ukazuje lekce [Objevení a aktivace skillu](lesson:skill-discovery).
:::
::::

## Očekávaný výsledek

Dostanete ticket se sekcemi Summary, Description a Acceptance Criteria. Údaje, které jste neuvedli, například prohlížeč, jsou v Open Questions. Přesné znění se bude při každém spuštění lišit.

## Časté chyby

:::common-mistake
Upravíte `skills/jira-ticket-generator`, ale Claude čte kopii v `.claude/skills`. Divíte se pak, že změna nic nedělá.
:::

- Chyba v YAML. Claude Code skill načte bez metadat, takže se přestane automaticky vybírat.
- Jeden adresář navíc, například `.claude/skills/jira/jira-ticket-generator/SKILL.md`.

## Best practices

:::best-practice
Týmové skilly ukládejte do projektu. Osobní kopii stejného jména po přechodu na týmovou verzi smažte.
:::

:::custom
Během vývoje mějte jediný zdroj pravdy v `skills/` a do míst jednotlivých agentů ho kopírujte skriptem. Alternativou je rovnou vyvíjet v `.claude/skills`, které umí číst i Copilot.
:::

## Ověření znalostí

```quiz
question: Kolega má stejnojmenný skill v `~/.claude/skills` i v repozitáři. Který Claude Code použije?
options:
  - text: Projektový, protože je blíž kódu
    why: To je intuitivní, ale v Claude Code to neplatí. Copilot CLI se naopak takto chová.
  - text: Osobní
    correct: true
    why: Ano. V Claude Code má osobní skill přednost před projektovým.
  - text: Oba najednou
    why: Pod jedním jménem je k dispozici jen jeden skill.
```

## Shrnutí

Projektový skill sdílí tým, osobní slouží jen vám a v Claude Code má přednost. Skill vyvoláte lomítkem nebo přirozeným zadáním. Příště tentýž adresář beze změny použijete v GitHub Copilotu.
