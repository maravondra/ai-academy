---
id: promptfoo-configuration
course: agent-skills-engineering
module: testing
order: 12
title: "Providery a konfigurace Promptfoo"
description: "Prompts, providers, tests a assertions v souboru promptfooconfig.yaml."
difficulty: intermediate
estimatedMinutes: 20
version: "1.0"
status: published
tags:
  - promptfoo
  - configuration
  - assertions
prerequisites:
  - promptfoo-introduction
learningObjectives:
  - "Popsat čtyři stavební části konfigurace"
  - "Zvolit vhodné typy assertions"
  - "Připravit testy pro Bug, Story a neúplné zadání"
lastReviewed: "2026-12-26"
references:
  - title: "Promptfoo: Assertions and metrics"
    url: https://www.promptfoo.dev/docs/configuration/expected-outputs/
  - title: "Promptfoo: Custom scripts (exec)"
    url: https://www.promptfoo.dev/docs/providers/custom-script/
---

## Úvod

Konfigurace odpovídá na čtyři otázky: co posíláme, komu, s jakými daty a co má platit pro odpověď.

## Teorie

| Část | Význam | V našem projektu |
| --- | --- | --- |
| `prompts` | šablona zadání s proměnnými | `{{request}}` |
| `providers` | kdo odpoví | adaptér pro Copilot CLI |
| `tests` | proměnné a kontroly | tři případy z ručního testování |
| `defaultTest` | společné kontroly pro všechny testy | žádná nevyplněná místa |

### Provider

Provider může být model přes API, HTTP služba nebo libovolný příkaz. Skill potřebuje celého agenta, ne jen model, proto použijeme `exec`, který spustí program a přečte jeho standardní výstup.

### Assertions

| Typ | Projde, když |
| --- | --- |
| `starts-with` | výstup začíná textem |
| `contains`, `icontains` | obsahuje text, druhý bez ohledu na velikost písmen |
| `contains-all` | obsahuje všechny položky |
| `regex` | vyhovuje regulárnímu výrazu |
| `is-json` | je platný JSON |
| `javascript`, `python` | to potvrdí vaše funkce |
| `llm-rubric` | kritérium potvrdí jiný model |

Předpona `not-` význam obrátí. Hodnota `weight` určuje váhu kontroly ve skóre. Bez hodnoty `threshold` musí projít všechny kontroly s nenulovou vahou.

:::warning{title="Hodnocení modelem"}
`llm-rubric` potřebuje nakonfigurovaný hodnotící model, stojí tokeny a sám může chybovat. Začněte deterministickými kontrolami a rubriku přidejte jen tam, kde nestačí.
:::

## Proč na tom záleží

Konfigurace je spustitelná specifikace skillu. Kdo ji přečte, ví, jaké chování tým slibuje.

## Analogie ze softwarového inženýrství

`defaultTest` je společná metoda `setUp`, `tests` jsou parametry testu a provider je vyměnitelná závislost. Napodobený provider má stejnou roli jako mock.

## Praktický příklad

```yaml file=promptfoo/promptfooconfig.yaml
```

Dvě místa stojí za vysvětlení:

- Zápis `{{ "{{" }}` vloží do hodnoty doslova dvě složené závorky. Promptfoo jinak dvojité závorky považuje za proměnnou.
- Pole `metric` pojmenuje skupinu kontrol. Ve výsledcích pak uvidíte zvlášť klasifikaci, strukturu a věrnost faktům.

Počet kritérií ověří vlastní funkce:

```javascript file=promptfoo/assertions/min-criteria.cjs
```

## Cvičení krok za krokem

::::exercise{title="Doplňte test pro Task"}
1. Uložte konfiguraci a funkci podle ukázky.
2. Zkontrolujte zápis příkazem `npx promptfoo validate`.
3. Přidejte případ „Upgrade the build server to Node.js 24, version 22 support ends soon.“
4. Zvolte tři kontroly.

:::solution
```yaml
- description: Technical work becomes a Task
  vars:
    request: 'Upgrade the build server to Node.js 24, version 22 support ends soon.'
    ticketType: task
  assert:
    - type: starts-with
      value: '# [Task]'
      metric: classification
    - type: contains-all
      value: ['## Goal', '## Work Items']
      metric: structure
    - type: contains
      value: Node.js 24
      metric: facts
```
:::
::::

## Očekávaný výsledek

Validace vypíše `Configuration is valid.` Samotné spuštění ještě selže, protože chybí adaptér. Ten vytvoříme v další lekci.

## Časté chyby

:::common-mistake
Kontrola `contains: bug`. Projde i větou „This is not a bug“. Ověřujte pevnou část struktury, například `# [Bug]` na začátku.
:::

- Hodnota začínající `#` nebo `[` bez uvozovek. YAML ji vyloží jako komentář nebo seznam.
- Všechny kontroly v jednom regulárním výrazu. Při selhání nepoznáte důvod.

## Best practices

:::best-practice
Každá kontrola ověřuje jednu vlastnost a má `metric`. Přehled pak ukáže, v čem se skill zhoršil, ne jen že se zhoršil.
:::

## Ověření znalostí

```quiz
question: Proč skill testujeme přes `exec`, a ne přímým voláním modelu?
options:
  - text: Protože skill načítá a vykonává agent, samotné API modelu o něm neví.
    correct: true
    why: Ano. Potřebujeme otestovat objevení skillu, čtení souborů i spuštění skriptu.
  - text: Protože `exec` je levnější.
    why: Agent uvnitř model volá také, cena tedy nezmizí.
  - text: Protože Promptfoo modely přímo volat neumí.
    why: Umí. Jen bychom tím netestovali skill.
```

## Shrnutí

Konfigurace spojuje zadání, providera, data a kontroly. Jednotlivé vlastnosti ověřujeme odděleně. Zbývá propojit Promptfoo s Copilot CLI.
