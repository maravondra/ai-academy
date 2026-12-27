---
id: scope-and-boundaries
course: agent-skills-engineering
module: advanced
order: 19
title: "Rozsah a hranice"
description: "Jedna odpovědnost, jasné Out of Scope a rozdíl mezi pokynem a oprávněním."
difficulty: intermediate
estimatedMinutes: 15
version: "1.0"
status: published
tags:
  - scope
  - srp
  - boundaries
prerequisites:
  - error-handling
learningObjectives:
  - "Použít Single Responsibility Principle na skill"
  - "Napsat sekce In scope a Out of scope"
  - "Rozlišit behaviorální hranici od technicky vynucené"
lastReviewed: "2026-12-26"
references:
  - title: "Agent Skills: Best practices"
    url: https://agentskills.io/skill-creation/best-practices
  - title: "Claude Code: Permissions"
    url: https://code.claude.com/docs/en/permissions
---

## Úvod

„Když už píše tickety, mohl by je i zakládat, odhadovat a přiřazovat.“ Takhle z malého skillu vznikne nástroj, který dělá všechno průměrně a nikdo neví, co vlastně smí.

## Teorie

Skill má mít jeden důvod ke změně. Náš se mění, když tým změní podobu ticketů. Připojení k Jira API se mění z jiných důvodů: kvůli autentizaci, verzím API a oprávněním. Je to jiná odpovědnost.

Sekce **Out of scope** má uvádět blízké úkoly, které by uživatel mohl čekat, a říkat, co má agent udělat. Zmiňovat vzdálené úkoly nemá smysl.

### Dva druhy hranic

| | Behaviorální | Vynucená |
| --- | --- | --- |
| Příklad | „Nevolej Jira API.“ | agent nemá token ani síťový přístup |
| Kde je zapsaná | `SKILL.md` | oprávnění, sandbox, práva účtu |
| Kdo ji hlídá | model | nástroj nebo operační systém |
| Obstojí proti podvrženému pokynu | nespolehlivě | ano, v rozsahu nastavení |

:::warning
Věta „Never delete issues“ není bezpečnostní opatření. Pokud má agent token s právem mazat, mazat může.
:::

## Proč na tom záleží

Úzký skill se lépe popisuje, a proto i přesněji aktivuje. Méně chování znamená méně testů. A menší oprávnění znamenají menší škodu, když se něco pokazí.

## Analogie ze softwarového inženýrství

Behaviorální hranice je komentář „tuto metodu nevolejte přímo“. Vynucená je modifikátor `private`. Oba mají význam, ale jen druhý zastaví volání.

## Praktický příklad

```markdown file=jira-ticket-generator/SKILL.md lines=15-18
```

Reakce na požadavek mimo rozsah:

:::illustrative
Uživatel: „Založ to v Jira a přiřaď Petrovi.“
Agent: „Připravil jsem text ticketu. Založení a přiřazení tento skill nedělá, vložte ho prosím do Jira ručně.“
:::

## Cvičení krok za krokem

::::exercise{title="Vymezte svůj skill"}
1. Dokončete větu „Tento skill se mění, když …“. Pokud potřebujete „a“, zvažte rozdělení.
2. Napište tři blízké úkoly, které dělat nemá.
3. U každého rozhodněte, jestli stačí pokyn, nebo je potřeba technické omezení.
4. Zadejte jeden z nich a zkontrolujte reakci.

:::solution
Odhad pracnosti: stačí pokyn, omyl jen zmate. Zakládání v Jira: pokyn a zároveň nedat agentovi přístup. Úprava kódu: pokyn a při automatickém běhu nepovolit zápis do repozitáře.
:::
::::

## Očekávaný výsledek

Agent udělá svou část, stručně řekne, co je mimo rozsah, a nepokouší se to obejít.

## Časté chyby

:::common-mistake
Dlouhý seznam zákazů pro situace, které nikdy nenastanou. Zabírá kontext a skrývá důležité hranice.
:::

- Out of scope bez pokynu, co říct uživateli. Agent pak úkol tiše vynechá.

## Best practices

:::best-practice
Co by způsobilo škodu, omezte technicky. Instrukci přidejte jako vysvětlení, aby agent věděl, proč nástroj nemá.
:::

## Ověření znalostí

```quiz
question: Agent nesmí za žádných okolností mazat tickety. Co je dostatečné?
options:
  - text: Napsat to velkými písmeny do `SKILL.md`.
    why: Důraz pravděpodobnost chyby sníží, ale nevyloučí.
  - text: Použít účet, který nemá právo mazat.
    correct: true
    why: Ano. Hranici vynucuje systém bez ohledu na rozhodnutí modelu.
  - text: Otestovat, že při deseti pokusech nic nesmazal.
    why: Deset úspěšných pokusů nezaručuje jedenáctý.
```

## Shrnutí

Jeden skill, jeden důvod ke změně. Hranice pište do instrukcí kvůli srozumitelnosti a vynucujte je oprávněními kvůli bezpečnosti. Jasný rozsah se teď hodí i pro popis.
