---
id: github-copilot-integration
course: agent-skills-engineering
module: fundamentals
order: 3
title: "Integrace s GitHub Copilotem"
description: "Stejný skill v jiném agentovi bez jediné změny implementace."
difficulty: beginner
estimatedMinutes: 15
version: "1.0"
status: published
tags:
  - github-copilot
  - portability
prerequisites:
  - claude-code-integration
learningObjectives:
  - "Umístit skill tak, aby ho našel GitHub Copilot"
  - "Ověřit načtení skillu v Copilot CLI"
  - "Oddělit přenositelné části od funkcí jedné platformy"
lastReviewed: "2026-12-26"
references:
  - title: "GitHub Docs: Adding agent skills for Copilot CLI"
    url: https://docs.github.com/en/copilot/how-tos/copilot-cli/customize-copilot/add-skills
  - title: "GitHub Docs: Agent skills"
    url: https://docs.github.com/en/copilot/concepts/customizations/agent-skills
  - title: "GitHub Docs: Copilot CLI configuration directory"
    url: https://docs.github.com/en/copilot/reference/copilot-cli-reference/cli-config-dir-reference
---

## Úvod

Smyslem společné specifikace je, že skill nepíšete pro každého agenta znovu. V této lekci použijete adresář z minula v GitHub Copilotu a soubor `SKILL.md` přitom neotevřete.

## Teorie

:::platform{title="GitHub Copilot"}
Copilot podporuje skilly v Copilot CLI, v cloudovém agentovi, v code review a v agentním režimu editorů. U editorů záleží na jejich verzi.
:::

| Rozsah | Kde Copilot CLI hledá |
| --- | --- |
| Projektový | `.github/skills`, `.claude/skills`, `.agents/skills` |
| Osobní | `~/.copilot/skills`, `~/.agents/skills` |

Druhá cesta v prvním řádku je zajímavá. Skill uložený v `.claude/skills` najde jak Claude Code, tak Copilot, takže stačí jedna kopie v repozitáři.

### Rozdíly, které vás překvapí

| Otázka | Claude Code | Copilot CLI |
| --- | --- | --- |
| Kdo vyhraje při shodě jmen? | osobní skill | projektový skill |
| Znovunačtení skillů | `/reload-skills` | `/skills reload` |
| Přímé použití | `/nazev-skillu` | `/nazev-skillu` v textu promptu |

## Proč na tom záleží

Týmy střídají nástroje a často používají dva najednou. Přenositelný skill znamená jednu sadu pravidel, jedno review a jednu sadu testů.

## Analogie ze softwarového inženýrství

Specifikace je rozhraní a agenti jsou jeho implementace. Dokud používáte jen to, co je v rozhraní, můžete implementaci vyměnit. Jakmile sáhnete po rozšíření jednoho výrobce, vzniká závislost, o které musíte vědět.

## Praktický příklad

```bash title="Ověření bez volání modelu"
copilot skill list
```

```text title="Začátek výstupu"
Project skills:
  jira-ticket-generator - Turns a short, informal request into a structured ...
```

Příkaz jsme vyzkoušeli s Copilot CLI 1.0.129 a skill v `.claude/skills` našel. Když jsme měli jednu verzi v `.github/skills` a jinou stejného jména v osobním adresáři, výpis ukázal projektovou.

V interaktivním režimu pak napište:

```text
Use the /jira-ticket-generator skill. Po kliknutí na Zaplatit vrací košík chybu 500.
```

## Cvičení krok za krokem

::::exercise{title="Ověřte přenositelnost"}
1. Nainstalujte CLI příkazem `npm install -g @github/copilot` a přihlaste se.
2. V repozitáři z minulé lekce spusťte `copilot skill list`.
3. Zadejte stejný požadavek jako v Claude Code.
4. Porovnejte oba tickety podle tabulky: mají stejné sekce, nevymyšlená fakta a otázky k chybějícím údajům?

:::solution
Texty se budou lišit, protože je psal jiný model. Shodná má být struktura a dodržení pravidel. Pokud jeden agent některé pravidlo nedodrží, zpřesněte instrukci tak, aby byla jednoznačná pro oba. Nepřidávejte výjimku pro jednoho z nich.
:::
::::

## Očekávaný výsledek

Oba agenti vytvoří ticket se stejnými sekcemi. Příkaz `git status` neukazuje žádnou změnu v `SKILL.md`.

## Časté chyby

:::common-mistake
Jméno nástroje konkrétního agenta v instrukcích, například „použij nástroj Read“. Napište raději „přečti soubor“, tomu rozumí každý.
:::

- Dvě kopie skillu v `.claude/skills` a `.github/skills`, které se časem rozejdou.
- Pole jako `disable-model-invocation` ve frontmatteru. Patří Claude Code a referenční validátor ho odmítne.

## Best practices

:::best-practice
Rozšíření jedné platformy používejte vědomě a zapište si proč. Základní chování skillu na nich nemá záviset.
:::

## Ověření znalostí

```quiz
question: Které umístění v repozitáři přečte Claude Code i Copilot CLI?
options:
  - text: "`.github/skills`"
    why: Tuto cestu čte Copilot. Claude Code ji mezi svými umístěními nemá.
  - text: "`.claude/skills`"
    correct: true
    why: Ano. Pro Claude Code je to výchozí projektová cesta a Copilot ji podporuje také.
  - text: "`~/.copilot/skills`"
    why: To je osobní adresář Copilota mimo repozitář.
```

```quiz
question: Co prokazuje, že je skill přenositelný?
options:
  - text: Oba agenti vrátí doslova stejný text.
    why: To nelze čekat ani od jednoho agenta při dvou spuštěních.
  - text: Výstupy obou agentů splňují stejná kritéria a `SKILL.md` zůstal beze změny.
    correct: true
    why: Správně. Hodnotíme vlastnosti výstupu, ne jeho znění.
```

## Shrnutí

Copilot čte skilly z několika míst včetně `.claude/skills`. Obsah skillu je přenositelný, pravidla instalace a přednosti ne. Než skill rozšíříme, naučíme se kontrolovat jeho strukturu.
