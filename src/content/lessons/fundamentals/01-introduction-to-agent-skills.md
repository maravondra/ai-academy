---
id: introduction-to-agent-skills
course: agent-skills-engineering
module: fundamentals
order: 1
title: "Úvod do Agent Skills"
description: "Co je skill, z čeho se skládá a jak napsat první funkční SKILL.md."
difficulty: beginner
estimatedMinutes: 20
version: "1.0"
status: published
tags:
  - agent-skills
  - specification
  - frontmatter
learningObjectives:
  - "Vysvětlit, jaký problém Agent Skills řeší"
  - "Popsat adresářovou strukturu a povinná metadata"
  - "Vytvořit minimální SKILL.md pro Jira Ticket Generator"
lastReviewed: "2026-12-26"
references:
  - title: "Agent Skills: Specification"
    url: https://agentskills.io/specification
  - title: "Agent Skills: Best practices"
    url: https://agentskills.io/skill-creation/best-practices
---

## Úvod

AI agent umí napsat text ticketu i bez vaší pomoci. Neví ale, jaké sekce používá váš tým, co znamená hotovo a co si nesmí domýšlet. Když to pokaždé vysvětlujete v promptu, píšete stejné zadání stále dokola a každý kolega trochu jinak.

Skill je adresář, do kterého tyto znalosti uložíte jednou. Agent si ho načte, když ho pro úkol potřebuje. V celém kurzu budeme stavět jeden skill, **Jira Ticket Generator**, od prvních deseti řádků až po testovanou verzi.

## Teorie

:::spec
Skill je adresář, který obsahuje alespoň soubor `SKILL.md`. Ten začíná YAML frontmatterem a pokračuje instrukcemi v Markdownu.
:::

```text title="Struktura skillu"
jira-ticket-generator/
├── SKILL.md          # povinný: metadata a instrukce
├── scripts/          # volitelný: spustitelný kód
├── references/       # volitelný: dokumentace načítaná podle potřeby
└── assets/           # volitelný: šablony a další statické soubory
```

### Metadata

| Pole | Povinné | Pravidla |
| --- | --- | --- |
| `name` | ano | 1 až 64 znaků, malá písmena, číslice a pomlčky, shoda s názvem adresáře |
| `description` | ano | 1 až 1024 znaků, co skill dělá a kdy ho použít |
| `license` | ne | název licence nebo odkaz na přiložený soubor |
| `compatibility` | ne | nejvýše 500 znaků o požadavcích na prostředí |
| `metadata` | ne | vlastní dvojice klíč a textová hodnota |
| `allowed-tools` | ne | experimentální seznam předem schválených nástrojů |

Název nesmí začínat ani končit pomlčkou a nesmí obsahovat dvě pomlčky za sebou.

### Tělo instrukcí

Specifikace neurčuje, jak má tělo vypadat. Osvědčil se postup po krocích, protože agent potřebuje vědět, jak má pracovat, ne jen jaký má být výsledek. Pište to, co model sám neví: vaše konvence, hranice a okrajové případy.

```mermaid title="Kdy se která část skillu dostane do kontextu"
flowchart LR
  A[Start agenta] --> B[name a description všech skillů]
  B --> C{Odpovídá úkol popisu?}
  C -->|ano| D[Celé tělo SKILL.md]
  C -->|ne| E[Skill se nenačte]
  D --> F[Další soubory podle potřeby]
```

## Proč na tom záleží

- **Opakovatelnost.** Celý tým používá stejná pravidla.
- **Verzování.** Skill je složka se soubory, takže patří do Gitu a prochází code review.
- **Přenositelnost.** Stejný formát čte více agentů, jak uvidíte v lekci [Integrace s GitHub Copilotem](lesson:github-copilot-integration).

:::warning
Instrukce v `SKILL.md` ovlivňují chování modelu, ale nezaručují ho. Není to program. Kde potřebujete jistotu, přidáte skript a testy.
:::

## Analogie ze softwarového inženýrství

Skill připomíná knihovnu. `name` a `description` jsou její veřejné rozhraní, podle kterého se rozhodujete, jestli ji použít. Tělo `SKILL.md` je implementace a adresáře `assets` a `scripts` jsou její zdroje. Rozdíl je v tom, že implementaci nevykonává kompilátor, ale jazykový model.

## Praktický příklad

První verze má jen to nejnutnější:

```markdown file=stages/01-minimal/jira-ticket-generator/SKILL.md
```

Všimněte si třetího kroku. Bez něj model chybějící informace ochotně doplní vymyšlenými údaji.

## Cvičení krok za krokem

::::exercise{title="Vytvořte první skill"}
1. Založte Git repozitář a v něm adresář `skills/jira-ticket-generator`.
2. Vytvořte v něm soubor `SKILL.md` a vložte obsah z ukázky.
3. Upravte sekce v kroku 2 tak, aby odpovídaly zvyklostem vašeho týmu.
4. Přečtěte instrukce jako nový kolega. Označte každé místo, kde byste se musel zeptat.

:::solution
Nejčastější nejasnosti jsou jazyk výstupu, počet akceptačních kritérií a chování při neúplném zadání. První a třetí věc už ukázka řeší. Počet kritérií doplníme, až budeme mít šablony.
:::
::::

## Očekávaný výsledek

Máte adresář s jediným souborem. Název adresáře je `jira-ticket-generator` a shoduje se s polem `name`.

## Časté chyby

:::common-mistake
Popis `Helps with Jira` neříká, co skill dělá ani kdy ho použít. Agent se podle něj nerozhodne správně.
:::

- Soubor se jmenuje `skill.md` nebo leží o úroveň výš. Držte se přesného názvu `SKILL.md`.
- Před prvním `---` je prázdný řádek nebo text, takže nástroj frontmatter nerozpozná.
- Instrukce vysvětlují, co je Jira. To model ví a vy jen spotřebujete kontext.

## Best practices

:::best-practice
Začněte malým skillem, zkuste ho na skutečných úkolech a přidávejte jen pravidla, která řeší pozorovaný problém.
:::

## Ověření znalostí

```quiz
question: Která pole frontmatteru jsou podle specifikace povinná?
options:
  - text: "`name` a `description`"
    correct: true
    why: Správně. Ostatní pole jsou volitelná.
  - text: "`name`, `description` a `version`"
    why: Pole `version` specifikace vůbec nezná. Verzi můžete uložit do `metadata`.
  - text: Jen `description`
    why: Specifikace vyžaduje i `name`. Claude Code je mírnější a chybějící název odvodí z adresáře, takový skill ale není přenositelný.
```

```quiz
question: Co platí o instrukcích v SKILL.md?
options:
  - text: Agent je vždy provede přesně tak, jak jsou napsané.
    why: Instrukce zpracovává model, který je může vynechat nebo pochopit jinak.
  - text: Zvyšují pravděpodobnost požadovaného chování, ale nezaručují ho.
    correct: true
    why: Přesně tak. Jistotu dávají až kontroly mimo model.
```

## Shrnutí

Skill je adresář se souborem `SKILL.md`, dvěma povinnými poli a instrukcemi. Popis rozhoduje o tom, kdy se skill použije, tělo o tom, jak agent postupuje. V další lekci ho poprvé spustíte.
