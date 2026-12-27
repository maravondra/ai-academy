---
id: automated-skill-testing
course: agent-skills-engineering
module: testing
order: 13
title: "Automatizované testování skillu"
description: "Propojte Promptfoo s Copilot CLI pomocí exec provideru a PowerShell adaptéru."
difficulty: advanced
estimatedMinutes: 30
version: "1.0"
status: published
tags:
  - promptfoo
  - copilot-cli
  - powershell
  - automation
prerequisites:
  - promptfoo-configuration
  - non-interactive-execution
learningObjectives:
  - "Vysvětlit roli adaptéru mezi nástroji"
  - "Zprovoznit pipeline s napodobeným agentem"
  - "Přepnout testy na skutečný Copilot CLI"
lastReviewed: "2026-12-26"
references:
  - title: "Promptfoo: Custom scripts (exec)"
    url: https://www.promptfoo.dev/docs/providers/custom-script/
  - title: "GitHub Docs: Copilot CLI programmatic reference"
    url: https://docs.github.com/en/copilot/reference/copilot-cli-reference/cli-programmatic-reference
---

## Úvod

Promptfoo umí spustit program a Copilot CLI umí odpovědět na příkaz. Jejich rozhraní se ale liší. Rozdíl vyrovná krátký skript.

## Teorie

:::platform{title="Promptfoo exec provider"}
Promptfoo předá programu tři argumenty: hotový prompt, nastavení provideru jako JSON a kontext testu jako JSON. Celý standardní výstup uloží jako odpověď.
:::

Program se spouští přímo, bez shellu. Roury, přesměrování a proměnné prostředí proto v řádku `exec:` nefungují a patří dovnitř skriptu.

Adaptér má čtyři povinnosti:

1. převzít prompt,
2. zavolat agenta se správnými parametry,
3. vypsat **jen** odpověď,
4. při selhání skončit nenulovým kódem a důvod zapsat na chybový výstup.

```mermaid title="Průběh jednoho testu"
sequenceDiagram
  participant P as Promptfoo
  participant A as run-skill.ps1
  participant C as Copilot CLI
  P->>A: prompt, options, context
  A->>C: copilot -p ... -s
  C-->>A: odpověď a návratový kód
  A-->>P: čistý ticket na stdout
  P->>P: vyhodnotí assertions
```

## Proč na tom záleží

Adaptér je jediné místo, které zná konkrétního agenta. Když přejdete na Claude Code, vyměníte jeden soubor a testy zůstanou.

## Analogie ze softwarového inženýrství

Je to návrhový vzor Adapter. Díky němu můžete zaměnit i samotného agenta za napodobeninu, stejně jako v testech vyměníte databázi za in-memory verzi.

## Praktický příklad

```text title="Struktura projektu"
repo/
├── .github/skills/jira-ticket-generator/
├── promptfooconfig.yaml
├── adapters/run-skill.ps1
├── assertions/min-criteria.cjs
└── fixtures/
    ├── mock-copilot.ps1
    ├── bug.md
    ├── bug-incomplete.md
    └── story.md
```

```powershell file=promptfoo/adapters/run-skill.ps1
```

Napodobený agent vrací uložené tickety, aby se dala vyzkoušet samotná pipeline:

```powershell file=promptfoo/fixtures/mock-copilot.ps1
```

:::details{title="Uložená odpověď fixtures/bug.md"}
```markdown file=promptfoo/fixtures/bug.md
```
:::

:::details{title="Uložené odpovědi story.md a bug-incomplete.md"}
```markdown file=promptfoo/fixtures/story.md
```

```markdown file=promptfoo/fixtures/bug-incomplete.md
```
:::

### Spuštění

```powershell title="1. Ověření pipeline bez modelu"
$env:COPILOT_COMMAND = './fixtures/mock-copilot.ps1'
npx promptfoo eval --no-cache
```

```powershell title="2. Skutečný agent"
Remove-Item Env:COPILOT_COMMAND
npx promptfoo eval --no-cache --max-concurrency 1
```

Výstup prvního kroku z našeho ověření:

```text
Results:
  ✓ 3 passed (100%)
  0 failed (0%)
  0 errors (0%)
```

:::verify{title="Co jsme skutečně vyzkoušeli"}
První krok proběhl s Promptfoo 0.128.0 a PowerShellem 7.5.4 na Linuxu. Druhý krok vyžaduje účet s Copilotem, v našem prostředí proto neproběhl. Parametry volání odpovídají nápovědě Copilot CLI 1.0.129. Předávání argumentů s JSON na Windows si ověřte krokem 1.
:::

## Cvičení krok za krokem

::::exercise{title="Od napodobeniny ke skutečnému agentovi"}
1. Vytvořte strukturu projektu a spusťte pipeline s napodobeným agentem.
2. Do `fixtures/bug.md` vložte text `{{x}}` a ověřte, že test selže.
3. Vraťte soubor zpět a přepněte na skutečný Copilot CLI.
4. Spusťte sadu s `--repeat 3` a zapište podíl úspěšných běhů.

:::solution
Ve druhém kroku selže kontrola `no-placeholders` s hlášením `Expected output to not contain "{{"` a příkaz skončí s kódem 100. Víte tak, že pipeline umí odhalit chybu.

Pokud se skutečným agentem selžou všechny kontroly `classification`, podívejte se na začátek výstupu. Často jde o úvodní větu před ticketem.
:::
::::

## Očekávaný výsledek

Obě varianty používají stejnou konfiguraci. Napodobený agent projde vždy, skutečný s určitým podílem úspěšnosti, který odteď sledujete.

## Časté chyby

:::common-mistake
Výpis ladicích informací přes `Write-Output`. Promptfoo ho připojí k ticketu a kontrola začátku selže. Pro ladění použijte chybový výstup.
:::

- Testy zelené s napodobeným agentem vydávané za test skillu. Ověřují jen zapojení.
- Zapnutá cache při ladění skillu. Dostáváte staré odpovědi.
- `powershell` místo `pwsh`. Windows PowerShell 5.1 pracuje jinak s kódováním i argumenty.

## Best practices

:::best-practice
Rozlišujte selhání testu a selhání běhu. Nenulový kód adaptéru Promptfoo ohlásí jako error, nevyhovující ticket jako failure.
:::

## Ověření znalostí

```quiz
question: Kam má adaptér zapsat zprávu „Používám model X“?
options:
  - text: Na standardní výstup
    why: Celý standardní výstup se stane odpovědí a zpráva by se testovala jako ticket.
  - text: Na chybový výstup
    correct: true
    why: Ano, k odpovědi se nepřipojí a při ladění ji najdete.
```

```quiz
question: Sada s `mock-copilot.ps1` prošla. Co víte?
options:
  - text: Skill píše dobré tickety.
    why: Skill se vůbec nepoužil, odpovědi byly uložené v souborech.
  - text: Konfigurace, adaptér a assertions spolu fungují.
    correct: true
    why: Přesně to napodobenina dokazuje, nic víc.
```

## Shrnutí

Adaptér převádí volání Promptfoo na příkaz agenta. Pipeline nejdřív prověříte napodobeninou a pak přepnete na skutečného agenta. Teď se naučíme výsledky číst.
