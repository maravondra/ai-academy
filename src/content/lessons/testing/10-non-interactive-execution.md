---
id: non-interactive-execution
course: agent-skills-engineering
module: testing
order: 10
title: "Neinteraktivní spouštění agenta"
description: "Zavolejte agenta ze skriptu, řiďte jeho oprávnění a poznejte selhání."
difficulty: intermediate
estimatedMinutes: 20
version: "1.0"
status: published
tags:
  - copilot-cli
  - automation
  - permissions
prerequisites:
  - ai-evaluations
  - github-copilot-integration
learningObjectives:
  - "Spustit Copilot CLI jedním příkazem"
  - "Nastavit nejmenší potřebná oprávnění"
  - "Zpracovat výstup a návratový kód ve skriptu"
lastReviewed: "2026-12-26"
references:
  - title: "GitHub Docs: Copilot CLI programmatic reference"
    url: https://docs.github.com/en/copilot/reference/copilot-cli-reference/cli-programmatic-reference
  - title: "GitHub Docs: Copilot CLI and GitHub Actions"
    url: https://docs.github.com/en/copilot/how-tos/copilot-cli/automate-copilot-cli/automate-with-actions
  - title: "Claude Code: Run Claude Code programmatically"
    url: https://code.claude.com/docs/en/headless
---

## Úvod

Testovací nástroj neumí psát do chatu. Potřebuje příkaz, kterému předá zadání a ze kterého přečte odpověď. Oba agenti z kurzu takový režim mají.

## Teorie

:::platform{title="GitHub Copilot CLI"}
Parametr `-p` spustí jediné zadání a po dokončení program ukončí.
:::

| Parametr | Účel |
| --- | --- |
| `-p`, `--prompt` | zadání pro jeden běh |
| `-s` | vypíše jen odpověď, bez statistik |
| `--no-ask-user` | agent nebude čekat na odpovědi uživatele |
| `--allow-tool` | předem povolí konkrétní nástroj |
| `--deny-tool` | konkrétní nástroj zakáže |
| `--model` | připne model |
| `--output-format json` | vypíše události jako JSON Lines |
| `--share` | uloží přepis běhu do souboru |

Existenci těchto parametrů jsme ověřili v nápovědě Copilot CLI 1.0.129. Novější verze se může lišit, proto si spusťte `copilot --help`.

### Oprávnění

V neinteraktivním režimu se agent nemůže zeptat. Nástroj, který potřebuje schválení a nemá ho, se zamítne. Povolte proto přesně to, co skill potřebuje:

```bash
copilot -p "Use the /jira-ticket-generator skill. Export does not work." \
  -s --no-ask-user --allow-tool='shell(python:*)'
```

:::warning
`--allow-all-tools` dá agentovi volnou ruku. Zadání v testu může obsahovat cizí text a ten může agenta navést k nechtěnému příkazu. Takový běh patří jen do jednorázového izolovaného prostředí.
:::

:::platform{title="Claude Code"}
Odpovídající příkaz je `claude -p "/jira-ticket-generator Export does not work." --allowedTools "Read,Bash(python *)"`. Parametr `--bare` přeskočí automatické načtení skillů, pro test skillu ho proto nepoužívejte.
:::

## Proč na tom záleží

Jakmile je agent obyčejný příkaz, můžete ho spouštět z testů, z CI i z naplánované úlohy. Zároveň mizí člověk, který by zastavil nevhodný krok, a oprávnění tak nabývají na významu.

## Analogie ze softwarového inženýrství

Je to rozdíl mezi klikáním v prohlížeči a voláním API. Stejná funkce dostane vstup, výstup a návratový kód, takže se dá skládat s dalšími nástroji.

## Praktický příklad

```powershell title="Bezpečné volání v PowerShellu"
$arguments = @(
    '-p', 'Use the /jira-ticket-generator skill. Export does not work.'
    '-s'
    '--no-ask-user'
    '--allow-tool=shell(python:*)'
)
$output = & copilot @arguments

if ($LASTEXITCODE -ne 0) {
    Write-Error "Copilot failed with exit code $LASTEXITCODE."
    exit $LASTEXITCODE
}
$output -join "`n" | Set-Content -Encoding utf8 ticket.md
```

Pole `$arguments` řeší uvozovky a mezery za vás. Skládání jednoho dlouhého řetězce se rozbije při prvním apostrofu v zadání.

### Přihlášení v CI

Copilot CLI hledá token v proměnných `COPILOT_GITHUB_TOKEN`, `GH_TOKEN` a `GITHUB_TOKEN`, v tomto pořadí. Ukládejte ho do tajných proměnných CI, nikdy do repozitáře.

## Cvičení krok za krokem

::::exercise{title="Spusťte skill ze skriptu"}
1. Ověřte přihlášení příkazem `copilot -p "Reply with OK." -s`.
2. Uložte skript z ukázky a spusťte ho v repozitáři se skillem.
3. Zkontrolujte `ticket.md` validátorem z minulého modulu.
4. Odeberte `--allow-tool` a sledujte, jak se změní odpověď.

:::solution
Bez oprávnění se validační skript nespustí. Správně napsaný skill to v odpovědi uvede. Upozornění je ale text navíc, který může rozbít kontrolu začátku výstupu. Buď skript povolte, nebo s touto větou v testu počítejte.
:::
::::

## Očekávaný výsledek

Vznikne `ticket.md` a příkaz skončí s kódem 0. Při chybějícím přihlášení skončí s nenulovým kódem a chybou.

## Časté chyby

:::common-mistake
Brát kód 0 jako důkaz správného ticketu. Znamená jen, že běh technicky skončil. Obsah musí ověřit assertions.
:::

- Chybějící `-s`, kvůli kterému se do ticketu dostanou statistiky.
- Spuštění mimo repozitář, takže agent projektový skill nenajde.

## Best practices

:::best-practice
V testech připněte model i verzi CLI. Jinak nepoznáte, jestli se výsledek změnil kvůli skillu, nebo kvůli aktualizaci.
:::

## Ověření znalostí

```quiz
question: Agent v režimu `-p` potřebuje nástroj, který nemá povolený. Co se stane?
options:
  - text: Zeptá se uživatele a počká.
    why: V tomto režimu není koho se ptát.
  - text: Použití nástroje se zamítne a agent pokračuje bez něj.
    correct: true
    why: Ano. Potřebné nástroje proto povolte předem a skill připravte na jejich nedostupnost.
  - text: Nástroj se povolí automaticky.
    why: To by nastalo jen s parametry, které povolují vše.
```

## Shrnutí

Parametr `-p` dělá z agenta příkaz. Oprávnění udělujte úzce, výstup čistěte pomocí `-s` a kontrolujte návratový kód i obsah. Teď potřebujeme nástroj, který takové běhy organizuje.
