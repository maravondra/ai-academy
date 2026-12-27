---
id: structural-validation
course: agent-skills-engineering
module: fundamentals
order: 4
title: "Strukturální validace"
description: "Automatická kontrola metadat a názvů nástrojem skills-ref, včetně Windows a problémů s PATH."
difficulty: beginner
estimatedMinutes: 20
version: "1.0"
status: published
tags:
  - validation
  - skills-ref
  - powershell
prerequisites:
  - github-copilot-integration
learningObjectives:
  - "Nainstalovat a spustit referenční validátor"
  - "Opravit chyby v názvu a metadatech"
  - "Vyřešit nenalezený příkaz ve Windows PowerShellu"
  - "Říct, co strukturální validace nezjistí"
lastReviewed: "2026-12-26"
references:
  - title: "Agent Skills: Specification"
    url: https://agentskills.io/specification
  - title: "agentskills/agentskills: skills-ref"
    url: https://github.com/agentskills/agentskills/tree/main/skills-ref
---

## Úvod

Překlep ve frontmatteru neskončí chybou. Agent skill jen tiše nenajde. Strukturální validace takové chyby odhalí dřív, než začnete hledat problém v instrukcích.

## Teorie

`skills-ref` je referenční knihovna projektu Agent Skills. Zkontroluje:

- že existuje `SKILL.md` a má čitelný frontmatter,
- že jsou vyplněná pole `name` a `description` a nepřekračují délku,
- že název odpovídá pravidlům a shoduje se s adresářem,
- že frontmatter neobsahuje pole mimo specifikaci.

:::warning{title="Ukázková knihovna"}
Autoři uvádějí, že je `skills-ref` určená k demonstraci, ne pro produkci. Pro kontrolu ve vývoji a v CI poslouží, ale připněte její verzi.
:::

### Dva zdroje, dvě jména příkazu

| Instalace | Příkaz |
| --- | --- |
| ze zdrojového kódu podle dokumentace | `skills-ref` |
| `pip install skills-ref==0.1.1` z PyPI | `agentskills` |

Balíček z PyPI jsme nainstalovali a spustitelný soubor se opravdu jmenuje `agentskills`. Pokud tedy po instalaci terminál příkaz `skills-ref` nezná, není to nutně problém s PATH.

## Proč na tom záleží

Kontrola trvá zlomek sekundy, nestojí žádné tokeny a dává vždy stejný výsledek. Proto patří na začátek každé pipeline, před drahé testy s modelem.

## Analogie ze softwarového inženýrství

Je to linter. Potvrdí, že se soubor dá přečíst a dodržuje konvence. Neřekne, jestli program dělá to, co má.

## Praktický příklad

```powershell title="Windows PowerShell"
py -m venv .venv
.venv\Scripts\Activate.ps1
python -m pip install "skills-ref==0.1.1"
agentskills validate skills\jira-ticket-generator
```

```bash title="macOS a Linux"
python3 -m venv .venv
source .venv/bin/activate
python -m pip install "skills-ref==0.1.1"
agentskills validate skills/jira-ticket-generator
```

Úspěch vypadá takto:

```text
Valid skill: skills/jira-ticket-generator
```

Když adresář přejmenujete na `Bad_Skill`, příkaz skončí s kódem 1:

```text
Validation failed for Bad_Skill:
  - Directory name 'Bad_Skill' must match skill name 'jira-ticket-generator'
```

### Když PowerShell příkaz nenajde

:::details{title="The term 'agentskills' is not recognized"}
Zjistěte, jestli je aktivní virtuální prostředí a kde příkaz leží:

```powershell
Get-Command agentskills -ErrorAction SilentlyContinue
Get-ChildItem .venv\Scripts\agentskills.exe
```

Pokud soubor existuje, zavolejte ho plnou cestou `.venv\Scripts\agentskills.exe`. Úprava PATH není potřeba.
:::

:::details{title="Running scripts is disabled on this system"}
Aktivaci brání execution policy. Povolte skripty jen pro aktuální okno:

```powershell
Set-ExecutionPolicy -Scope Process -ExecutionPolicy RemoteSigned
```

Na firemním počítači může pravidlo řídit správce. Pak použijte plnou cestu k příkazu, aktivaci nepotřebujete.
:::

:::details{title="Příkaz python otevře Microsoft Store"}
Windows volá zástupce místo Pythonu. Použijte spouštěč `py`, nebo zástupce vypněte v nastavení aliasů spouštění aplikací.
:::

## Cvičení krok za krokem

::::exercise{title="Rozbijte skill a opravte ho"}
1. Nainstalujte validátor a zkontrolujte svůj skill.
2. Změňte `name` na `Jira--Generator` a spusťte kontrolu znovu.
3. Přidejte pole `version: "1.0"` do kořene frontmatteru a sledujte výsledek.
4. Vraťte název a verzi přesuňte na správné místo.

:::solution
Druhý krok ohlásí velká písmena, dvojitou pomlčku i neshodu s adresářem. Třetí ohlásí neočekávané pole. Verze patří dovnitř pole `metadata`:

```yaml
metadata:
  version: "1.0"
```
:::
::::

## Očekávaný výsledek

Validátor vypíše `Valid skill` a skončí s kódem 0. V Bashi kód zobrazí `echo $?`, v PowerShellu `$LASTEXITCODE`.

## Časté chyby

:::common-mistake
Považovat platný skill za funkční. Popis `Helps with Jira.` projde validací bez výhrad, přestože je k ničemu.
:::

- Instalace bez virtuálního prostředí, takže příkaz skončí mimo PATH.
- Spuštění nad souborem `SKILL.md` místo nad adresářem.

## Best practices

:::best-practice
Spouštějte validaci lokálně před commitem a znovu v CI. Připnutá verze zabrání tomu, aby pipeline rozbila cizí aktualizace.
:::

## Ověření znalostí

```quiz
question: Co strukturální validace zjistí?
options:
  - text: Pole `name` se neshoduje s názvem adresáře.
    correct: true
    why: Ano, shodu vyžaduje specifikace a dá se ověřit kódem.
  - text: Frontmatter obsahuje neznámé pole.
    correct: true
    why: Ano, referenční validátor povoluje jen pole ze specifikace.
  - text: Instrukce si odporují.
    why: Význam textu nástroj nehodnotí. To je úkol pro review a testy chování.
  - text: Chybí šablona, na kterou se odkazuje tělo.
    why: Validátor kontroluje frontmatter, odkazy v těle nesleduje.
```

## Shrnutí

Strukturální validace je rychlá, levná a deterministická, ale kontroluje jen formu. Jestli skill skutečně dělá, co má, zjistíme ručním testem.
