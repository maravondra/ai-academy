---
id: compatibility-and-dependencies
course: agent-skills-engineering
module: ecosystem
order: 23
title: "Kompatibilita a závislosti"
description: "Jak popsat požadavky na prostředí a co se stane, když nejsou splněné."
difficulty: intermediate
estimatedMinutes: 15
version: "1.0"
status: published
tags:
  - compatibility
  - dependencies
  - runtime
prerequisites:
  - skill-refactoring
learningObjectives:
  - "Použít pole compatibility ve správné situaci"
  - "Zmapovat závislosti skillu"
  - "Ověřit dostupnost prostředí za běhu"
lastReviewed: "2026-12-26"
references:
  - title: "Agent Skills: Specification"
    url: https://agentskills.io/specification
  - title: "Agent Skills: Using scripts"
    url: https://agentskills.io/skill-creation/using-scripts
---

## Úvod

Skill funguje vám, ale kolegyni ne: nemá Python. Samotné `SKILL.md` je přenositelné, jeho okolí nemusí být.

## Teorie

:::spec
Pole `compatibility` je volitelný text o délce 1 až 500 znaků. Popisuje požadavky na prostředí, například určený produkt, systémové balíčky nebo přístup k síti. Většina skillů ho nepotřebuje.
:::

Je to **volný text**. Specifikace nedefinuje jeho strojové vyhodnocení, instalaci chybějících balíčků ani kontrolu verzí. Claude Code pole přijímá, ale nijak podle něj nejedná.

| Druh závislosti | Příklad | Jak ji zmenšit |
| --- | --- | --- |
| Runtime | Python 3.9+ | jen standardní knihovna |
| Balíček | `pyyaml` | připnutá verze, deklarace ve skriptu |
| Nástroj | `git`, `jq` | kontrola před použitím |
| Síť | přístup k API | režim bez připojení |
| Funkce agenta | spouštění příkazů | popsaná ruční náhrada |

## Proč na tom záleží

Nepopsaná závislost se projeví až u uživatele, často jako tiché vynechání kroku. Popsaná závislost je informace, podle které se dá rozhodnout předem.

## Analogie ze softwarového inženýrství

`compatibility` je odstavec Requirements v souboru README, ne `package.json`. Čte ho člověk nebo model, žádný správce balíčků.

## Praktický příklad

```yaml file=jira-ticket-generator/SKILL.md lines=5-8
```

Text říká tři věci: co je potřeba, kvůli čemu a co potřeba není. Druhou část chování popisuje postup, který bez Pythonu přejde na ruční kontrolu.

:::details{title="Závislosti přímo ve skriptu"}
Když bez balíčku nelze skript napsat, deklarujte ho uvnitř podle standardu PEP 723:

```python
# /// script
# requires-python = ">=3.11"
# dependencies = ["pyyaml>=6,<7"]
# ///
```

Příkaz `uv run scripts/check.py` pak připraví izolované prostředí. Přibyla tím ale závislost na `uv` a při prvním spuštění i na síti.
:::

## Cvičení krok za krokem

::::exercise{title="Sepište závislosti"}
1. Projděte `SKILL.md` a skripty a vypište vše, co musí v prostředí existovat.
2. U každé položky zvolte: odstranit, popsat, nebo nahradit.
3. Doplňte pole `compatibility`.
4. Spusťte skill v prostředí bez Pythonu.

:::solution
Ve finálním skillu zůstává jediná závislost: Python 3.9 nebo novější s oprávněním spouštět skripty. V kroku 4 má agent dokončit ticket a uvést, že automatická kontrola neproběhla. Pozor na název příkazu: některé systémy znají jen `python3`, na Windows bývá spolehlivější `py`.
:::
::::

## Očekávaný výsledek

Kdokoli z frontmatteru pozná, co skill potřebuje. Bez Pythonu dostane omezený, ale poctivě označený výsledek.

## Časté chyby

:::common-mistake
Čekat, že `compatibility: Requires Python 3.9+` Python nainstaluje nebo skill bez něj zablokuje. Nic takového specifikace neslibuje.
:::

- Vyplnit pole u skillu, který nic zvláštního nepotřebuje.
- Uvést „works everywhere“ bez vyzkoušení.

## Best practices

:::best-practice
Nejlepší závislost je žádná. Než přidáte balíček, zkuste, kolik řádků standardní knihovny ho nahradí.
:::

## Ověření znalostí

```quiz
question: Co udělá pole `compatibility`?
options:
  - text: Nainstaluje uvedené závislosti.
    why: Specifikace instalaci neřeší.
  - text: Zabrání spuštění v nevhodném prostředí.
    why: Žádné vynucení není definované.
  - text: Sdělí požadavky člověku nebo agentovi.
    correct: true
    why: Ano, jde o informativní text.
```

## Shrnutí

Závislosti omezte, zbytek popište a připravte skill na jejich nepřítomnost. Pole `compatibility` informuje, ale nic nevynucuje. Podobná otázka vynucení nás čeká u oprávnění.
