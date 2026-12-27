---
id: test-isolation
course: agent-skills-engineering
module: testing
order: 15
title: "Izolace testů a release quality gates"
description: "Jak nezaměnit vyvíjenou verzi skillu za nainstalovanou a kdy pustit verzi ven."
difficulty: advanced
estimatedMinutes: 25
version: "1.0"
status: published
tags:
  - isolation
  - ci-cd
  - regression
  - release
prerequisites:
  - test-reporting
learningObjectives:
  - "Rozlišit vyvíjenou a nainstalovanou verzi skillu"
  - "Navrhnout a ověřit izolaci testovacího prostředí"
  - "Nastavit quality gates pro pull request a vydání"
lastReviewed: "2026-12-26"
needsVerification: "Návrh úplné izolace v této lekci nebyl vyzkoušen s přihlášeným agentem. Berte ho jako hypotézu a před použitím projděte uvedený ověřovací postup."
references:
  - title: "GitHub Docs: Copilot CLI configuration directory"
    url: https://docs.github.com/en/copilot/reference/copilot-cli-reference/cli-config-dir-reference
  - title: "Claude Code: Skills"
    url: https://code.claude.com/docs/en/skills
  - title: "GitHub Docs: Copilot CLI and GitHub Actions"
    url: https://docs.github.com/en/copilot/how-tos/copilot-cli/automate-copilot-cli/automate-with-actions
  - title: "Promptfoo: Command line"
    url: https://www.promptfoo.dev/docs/usage/command-line/
---

## Úvod

Opravíte skill, testy projdou a po vydání se chyba vrátí. Jedno z možných vysvětlení: testy celou dobu používaly jinou kopii skillu.

## Teorie

V počítači může být stejný skill několikrát:

- **vyvíjená verze** v pracovní kopii repozitáře,
- **nainstalovaná verze** v osobním adresáři,
- **verze z pluginu** nebo jiného přidaného umístění.

Která se použije, záleží na agentovi:

| Agent | Při shodě jmen vyhraje | Důsledek pro testy |
| --- | --- | --- |
| Claude Code | osobní před projektovou | stará osobní kopie zastíní vývoj |
| Copilot CLI | projektová před osobní | vývojová verze vyhraje, pokud ji agent najde |

:::warning
Potvrzení existence skillu nestačí. Když vyvíjená verze není na správném místě, Copilot tiše použije osobní a testy klidně projdou.
:::

### Co ovlivňuje výsledek kromě skillu

Do běhu vstupují i osobní instrukce, další skilly, MCP servery, uložená oprávnění, model a cache Promptfoo. Izolace znamená, že je známe a řídíme.

## Proč na tom záleží

Zelený test špatné verze je horší než žádný. Dává jistotu, která neexistuje.

## Analogie ze softwarového inženýrství

Je to známé „na mém počítači to funguje“. Aplikace se sestavila proti globálně nainstalované knihovně místo té z projektu. Pomohlo čisté prostředí a výpis skutečně použitých verzí.

## Praktický příklad

### Ověřený základ: identifikace verze

Copilot CLI vypíše, které skilly vidí a odkud, bez volání modelu:

```bash
copilot skill list
```

S Copilot CLI 1.0.129 jsme ověřili, že při stejném jménu v `.github/skills` a v osobním adresáři ukáže výpis projektovou verzi.

### Neověřený návrh: oddělený domovský adresář

:::verify{title="Hypotéza, ne hotové řešení"}
Copilot CLI podporuje proměnnou `COPILOT_HOME`, která mění umístění konfigurace. Předpokládáme, že prázdný adresář odstraní osobní skilly a nastavení. Nevíme, jak se zachová přihlášení, ani jestli se nenačte něco z `~/.agents/skills` nebo z politik organizace.
:::

```powershell title="Návrh k ověření"
$sandbox = Join-Path ([IO.Path]::GetTempPath()) "skill-test-$([guid]::NewGuid())"
New-Item -ItemType Directory "$sandbox/repo/.github/skills", "$sandbox/home" | Out-Null
git init --quiet "$sandbox/repo"
Copy-Item -Recurse skills/jira-ticket-generator "$sandbox/repo/.github/skills/"

$env:COPILOT_HOME = "$sandbox/home"
Push-Location "$sandbox/repo"
try { copilot skill list } finally { Pop-Location; Remove-Item Env:COPILOT_HOME }
```

### Quality gates

:::custom
Následující rozdělení je doporučení kurzu. Prahy si nastavte podle vlastních měření.
:::

| Brána | Kdy | Obsah | Blokuje |
| --- | --- | --- | --- |
| 1. Struktura | každý commit | `agentskills validate`, unit testy skriptu | vždy |
| 2. Pipeline | každý pull request | Promptfoo s napodobeným agentem | vždy |
| 3. Chování | před vydáním | skutečný agent, víc opakování | pod prahem úspěšnosti |
| 4. Člověk | před vydáním | přečtení vzorku ticketů | při závažném nálezu |

```yaml title="Brány 1 a 2 v GitHub Actions"
name: skill-quality
on: pull_request
permissions:
  contents: read
jobs:
  fast-checks:
    runs-on: ubuntu-latest
    env:
      PROMPTFOO_DISABLE_TELEMETRY: '1'
      COPILOT_COMMAND: ./fixtures/mock-copilot.ps1
    steps:
      - uses: actions/checkout@v6
      - run: |
          python3 -m venv .venv
          .venv/bin/pip install "skills-ref==0.1.1"
          .venv/bin/agentskills validate .github/skills/jira-ticket-generator
      - run: npm ci
      - run: npx promptfoo eval --no-cache -o results.junit.xml
```

Samotné příkazy jsme vyzkoušeli lokálně, celý workflow v GitHub Actions ne. Pro bránu 3 lze minimální úspěšnost nastavit proměnnou `PROMPTFOO_PASS_RATE_THRESHOLD`, například na 90.

## Cvičení krok za krokem

::::exercise{title="Dokažte, kterou verzi testujete"}
1. Do vyvíjené verze přidejte dočasné pravidlo: ticket končí řádkem `skill-build: dev-1`.
2. Do osobního adresáře nainstalujte kopii s řádkem `skill-build: installed`.
3. Spusťte jeden test a zjistěte, který řádek výstup obsahuje.
4. Vyvíjenou verzi přejmenujte a test zopakujte.
5. Zkuste totéž s `COPILOT_HOME` a výsledky zapište, včetně verze CLI.

:::solution
Ve třetím kroku čekáme `dev-1`. Ve čtvrtém se bez izolace pravděpodobně objeví `installed`, čímž se ukáže riziko tichého nahrazení. Izolace je potvrzená teprve tehdy, když v pátém kroku po odstranění vyvíjené verze skill úplně zmizí. Dočasná pravidla nakonec odstraňte.
:::
::::

## Očekávaný výsledek

Máte zapsaný důkaz, kterou verzi vaše testy používají, pro konkrétního agenta a verzi CLI. Pokud izolace nefunguje, víte to dřív než vaši uživatelé.

## Časté chyby

:::common-mistake
Vydat změnu, protože prošla sada s napodobeným agentem. Ta o chování skillu nic neříká.
:::

- Práh 100 % u testů s modelem. Náhodný výkyv zablokuje vydání a tým začne bránu obcházet.
- Regresní sada, do které se nepřidávají skutečně nahlášené chyby.

## Best practices

:::best-practice
Každou chybu z provozu nejdřív přidejte jako selhávající test a teprve pak opravte skill.
:::

## Ověření znalostí

```quiz
question: Co přesvědčivě dokazuje, že test použil vyvíjenou verzi?
options:
  - text: Test prošel.
    why: Projít může i stará nainstalovaná verze.
  - text: Výstup obsahuje značku, která je jen ve vyvíjené verzi.
    correct: true
    why: Ano. Značka nemohla přijít odjinud.
  - text: Soubor skillu je v repozitáři.
    why: To neznamená, že ho agent načetl.
```

## Shrnutí

Různí agenti řeší shodu jmen opačně, proto verzi dokazujte. Rychlé brány běží vždy, drahé před vydáním. Úplná izolace je zatím návrh, který si musíte ověřit ve svém prostředí.
