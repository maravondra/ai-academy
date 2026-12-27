---
id: promptfoo-introduction
course: agent-skills-engineering
module: testing
order: 11
title: "Úvod do Promptfoo"
description: "Nástroj, který spouští evaluace a vyhodnocuje výsledky podobně jako testovací framework."
difficulty: intermediate
estimatedMinutes: 15
version: "1.0"
status: published
tags:
  - promptfoo
  - evaluations
  - testing
prerequisites:
  - ai-evaluations
learningObjectives:
  - "Vysvětlit, k čemu Promptfoo slouží"
  - "Nainstalovat a inicializovat projekt"
  - "Porovnat Promptfoo s JUnit"
lastReviewed: "2026-12-26"
references:
  - title: "Promptfoo: Command line"
    url: https://www.promptfoo.dev/docs/usage/command-line/
  - title: "Promptfoo: Assertions and metrics"
    url: https://www.promptfoo.dev/docs/configuration/expected-outputs/
---

## Úvod

Mohli bychom napsat vlastní smyčku, která volá agenta a kontroluje odpovědi. Brzy bychom ale řešili souběh, opakování, přehled výsledků a exporty. To všechno už umí Promptfoo.

## Teorie

Promptfoo je open source nástroj pro evaluaci výstupů jazykových modelů. V konfiguraci popíšete, co se má spustit a co má pro výstup platit. Nástroj provede všechny kombinace a výsledky uloží.

```mermaid title="Jedna evaluace"
flowchart LR
  T[Testovací případy] --> P[Prompt]
  P --> R[Provider: model nebo příkaz]
  R --> O[Výstup]
  O --> A[Assertions]
  A --> S[Výsledek a skóre]
```

### Srovnání s JUnit

| | JUnit | Promptfoo |
| --- | --- | --- |
| Testuje | kód v procesu | výstup modelu nebo příkazu |
| Zápis | třídy a metody | YAML, případně kód |
| Výsledek stejného testu | měl by být vždy stejný | může se mezi běhy lišit |
| Kontrola | přesná hodnota | vlastnost, podobnost, hodnocení modelem |
| Cena spuštění | téměř nulová | čas a často tokeny |
| Neúspěch znamená | chybu v kódu | chybu, slabou instrukci nebo výkyv |

JUnit nenahrazuje. Validační skript v Pythonu dál testujte běžnými unit testy.

## Proč na tom záleží

Konfigurace v YAML je čitelná i pro analytika nebo produktového manažera. Případ může přidat ten, kdo ví, jak má dobrý ticket vypadat.

## Analogie ze softwarového inženýrství

Promptfoo je test runner s parametrizovanými testy. Případy jsou řádky dat, provider je testovaný systém a assertions jsou očekávání.

## Praktický příklad

```bash
npm init -y
npm install --save-dev promptfoo@0.128.0
npx promptfoo --version
npx promptfoo init --no-interactive evals
```

Poslední příkaz vytvoří v adresáři `evals` ukázkový `promptfooconfig.yaml`. Obsahuje providery, kteří potřebují API klíč. V kurzu ho nahradíme vlastním.

Nejmenší konfigurace bez modelu a bez klíče používá vestavěný provider `echo`, který vrátí zadání beze změny:

```yaml title="promptfooconfig.yaml"
prompts:
  - 'Ticket: {{request}}'
providers:
  - echo
tests:
  - vars:
      request: export does not work
    assert:
      - type: contains
        value: export
```

```bash
npx promptfoo eval
npx promptfoo view
```

:::platform{title="Telemetrie"}
Promptfoo ve výchozím nastavení odesílá anonymní data o používání. Vypnete je proměnnou `PROMPTFOO_DISABLE_TELEMETRY=1`. Ve firmě to vyřešte dřív, než nástroj zapojíte do CI.
:::

## Cvičení krok za krokem

::::exercise{title="První evaluace bez modelu"}
1. Nainstalujte Promptfoo a uložte konfiguraci s providerem `echo`.
2. Spusťte `npx promptfoo eval`.
3. Změňte očekávanou hodnotu na `import` a spusťte znovu.
4. Zjistěte návratový kód obou běhů.

:::solution
První běh skončí s kódem 0, druhý s kódem 100. Hodnota 100 znamená, že evaluace proběhla, ale některý test neprošel. Kód 1 je vyhrazený pro jiné chyby, například špatnou konfiguraci.
:::
::::

## Očekávaný výsledek

Terminál ukáže tabulku s jedním testem a souhrn `1 passed (100%)`. Příkaz `view` otevře stejný výsledek v prohlížeči, ve výchozím nastavení na portu 15500.

## Časté chyby

:::common-mistake
Začít rovnou s modelem a deseti případy. Když něco selže, nevíte, jestli je chyba v konfiguraci, v přihlášení, nebo ve skillu.
:::

- Globální instalace bez verze. Kolegům pak stejná konfigurace dává jiné výsledky.

## Best practices

:::best-practice
Nejdřív zprovozněte pipeline s napodobeným providerem. Teprve pak ho vyměňte za skutečného agenta.
:::

## Ověření znalostí

```quiz
question: Příkaz `promptfoo eval` skončil s kódem 100. Co to znamená?
options:
  - text: Prošlo sto procent testů.
    why: Úspěch má kód 0. Číslo 100 tady není procento.
  - text: Evaluace proběhla, ale alespoň jeden test neprošel.
    correct: true
    why: Ano. Díky vlastnímu kódu to CI odliší od chyby konfigurace.
  - text: Konfigurace je neplatná.
    why: Jiné chyby vracejí kód 1.
```

## Shrnutí

Promptfoo spouští případy proti providerovi a kontroluje výstupy. S JUnit se doplňuje. V další lekci sestavíme konfiguraci pro Jira Ticket Generator.
