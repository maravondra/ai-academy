---
id: skill-composition
course: agent-skills-engineering
module: ecosystem
order: 25
title: "Kompozice a orchestrace skillů"
description: "Jak nechat nezávislé skilly spolupracovat a co za vás specifikace neřeší."
difficulty: advanced
estimatedMinutes: 25
version: "1.0"
status: published
tags:
  - composition
  - orchestration
  - versioning
prerequisites:
  - tool-permissions-and-security
  - compatibility-and-dependencies
learningObjectives:
  - "Navrhnout spolupráci skillů přes jasně daný výstup"
  - "Vysvětlit, co specifikace o závislostech a verzích neříká"
  - "Rozhodnout, kdy orchestraci přesunout mimo agenta"
lastReviewed: "2026-12-26"
references:
  - title: "Agent Skills: Specification"
    url: https://agentskills.io/specification
  - title: "Agent Skills: Best practices"
    url: https://agentskills.io/skill-creation/best-practices
---

## Úvod

Jira Ticket Generator umí jednu věc. Před ním může stát skill, který třídí zpětnou vazbu, a za ním jiný, který kontroluje připravenost ticketu. Jak je propojit, aby zůstaly nezávislé?

## Teorie

Skilly se skládají nejlépe přes **výstup s pevnou strukturou**, ne přes znalost cizích instrukcí. Náš ticket má dané sekce, takže s ním další skill může pracovat, aniž by věděl, jak vznikl.

```mermaid title="Tři nezávislé skilly"
flowchart LR
  F[Zpětná vazba] --> A[feedback-triage]
  A -->|jedno zadání| B[jira-ticket-generator]
  B -->|ticket v Markdownu| C[ticket-readiness-review]
  C -->|seznam výhrad| B
  C -->|připraveno| D[Člověk schválí]
```

### Co specifikace neřeší

:::spec{title="Hranice standardu"}
Specifikace popisuje formát jednoho skillu. Nedefinuje závislost na jiném skillu, rozsah kompatibilních verzí, pořadí spouštění ani předávání dat mezi skilly.
:::

| Potřeba | Situace | Praktické řešení |
| --- | --- | --- |
| Závislost na skillu | není pole, které by ji vyjádřilo | instalovat sadu společně z jednoho repozitáře |
| Verze | `metadata.version` je jen text | Git tag a připnutý commit |
| Pořadí kroků | určuje model | orchestrace skriptem |
| Předání dat | není definované | soubor s ověřitelnou strukturou |

### Kdo má dirigovat

- **Agent** podle popisů: pružné, vhodné pro interaktivní práci, pořadí není zaručené.
- **Koordinační skill**: popíše doporučený sled, stále jde o instrukce.
- **Skript nebo pipeline**: pořadí, limity i kontroly jsou deterministické a model řeší jen jednotlivé kroky.

## Proč na tom záleží

Těsně svázané skilly se rozbijí při změně jediného z nich. Volné spojení přes ověřený výstup umožní každý testovat a vydávat zvlášť.

## Analogie ze softwarového inženýrství

Jsou to malé služby s dohodnutým kontraktem. I tady platí volba mezi choreografií, kde každý reaguje sám, a orchestrací, kde sled řídí jedno místo.

## Praktický příklad

Pořadí drží skript a mezi kroky stojí validátor:

```powershell title="Koncept orchestrace"
function Invoke-Skill([string] $Name, [string] $Text) {
    $answer = & copilot -p "Use the /$Name skill. $Text" -s --no-ask-user
    if ($LASTEXITCODE -ne 0) { throw "Skill $Name failed." }
    $answer -join "`n"
}

$request = Invoke-Skill 'feedback-triage' (Get-Content -Raw feedback.txt)
Invoke-Skill 'jira-ticket-generator' $request | Set-Content -Encoding utf8 ticket.md

python skills/jira-ticket-generator/scripts/validate_ticket.py --type bug --file ticket.md
if ($LASTEXITCODE -ne 0) { throw 'Ticket is not valid.' }

Invoke-Skill 'ticket-readiness-review' (Get-Content -Raw ticket.md)
```

:::illustrative
Skilly `feedback-triage` a `ticket-readiness-review` v kurzu nevytváříme a skript jsme nespustili. Pro stručnost počítá s typem Bug, ve skutečnosti byste typ přečetli z nadpisu ticketu.
:::

Validátor se tentokrát spustí určitě, protože ho volá skript. Tím se uzavírá otázka z lekce [Skripty a deterministické provádění](lesson:deterministic-execution).

## Cvičení krok za krokem

::::exercise{title="Navrhněte druhý skill"}
1. Napište `name` a `description` pro kontrolu připravenosti ticketu.
2. Určete vstup a výstup.
3. Ověřte, že popis nekoliduje s Jira Ticket Generatorem.
4. Rozhodněte, kdo povede pořadí: agent, nebo skript.

:::solution
```yaml
name: ticket-readiness-review
description: Reviews an existing ticket for completeness and testability and returns a list of findings. Use when the user asks whether a ticket is ready for development. Do not use for writing new tickets.
```

Vstupem je ticket v Markdownu, výstupem rozhodnutí připraveno nebo nepřipraveno se seznamem nálezů. Sousední skilly se navzájem vylučují v popisu: jeden „writing“, druhý „reviews an existing ticket“. Pro ruční práci stačí agent, pro pravidelné zpracování zvolte skript.
:::
::::

## Očekávaný výsledek

Máte návrh dvou skillů, které lze používat i samostatně, a víte, co je drží pohromadě.

## Časté chyby

:::common-mistake
Odkazovat na soubory jiného skillu, například `../other-skill/references/rules.md`. Při samostatné instalaci cesta neexistuje.
:::

- Skill, který jen říká „použij skill A, pak B“, vydávaný za spolehlivou pipeline.
- Rozdělení jedné souvislé činnosti na pět skillů, které nikdo nepoužije zvlášť.

## Best practices

:::best-practice
Mezi kroky vložte deterministickou kontrolu a před nevratnou akci člověka.
:::

## Ověření znalostí

```quiz
question: Skill A potřebuje skill B ve verzi alespoň 2.0. Jak to vyjádříte podle specifikace?
options:
  - text: Polem `dependencies`
    why: Takové pole specifikace nemá a validátor ho odmítne.
  - text: Standardně to nejde, sadu je třeba verzovat a instalovat společně.
    correct: true
    why: Ano. Požadavek můžete zmínit v `compatibility`, ale nic ho nevynutí.
  - text: Zápisem `metadata.requires`, který agent vyhodnotí
    why: Do `metadata` ho zapsat můžete, význam mu ale specifikace nedává.
```

```quiz
question: Pořadí tří kroků musí být vždy stejné. Kdo ho má řídit?
options:
  - text: Popis v koordinačním skillu
    why: Pravděpodobně to bude fungovat, zaručené to ale není.
  - text: Skript nebo pipeline
    correct: true
    why: Kód provede kroky ve stanoveném pořadí a při chybě skončí.
```

## Shrnutí

Skládejte malé skilly přes ověřitelný výstup. Závislosti a verze řešte Gitem, zaručené pořadí skriptem. Tím je kurz u konce: máte skill s jasným rozsahem, šablonami, validátorem, testy a pravidly pro vydání. Dalším krokem je použít stejný postup na úkol z vašeho týmu.
