---
id: skill-discovery
course: agent-skills-engineering
module: advanced
order: 20
title: "Objevení a aktivace skillu"
description: "Popis rozhoduje, jestli se skill použije. Naučte se ho psát a měřit."
difficulty: advanced
estimatedMinutes: 25
version: "1.0"
status: published
tags:
  - description
  - discovery
  - triggers
prerequisites:
  - scope-and-boundaries
  - ai-evaluations
learningObjectives:
  - "Napsat popis podle záměru uživatele"
  - "Sestavit pozitivní a negativní zadání"
  - "Změřit úspěšnost aktivace bez uvedení jména skillu"
lastReviewed: "2026-12-26"
references:
  - title: "Agent Skills: Optimizing descriptions"
    url: https://agentskills.io/skill-creation/optimizing-descriptions
  - title: "Agent Skills: Specification"
    url: https://agentskills.io/specification
---

## Úvod

Nejlepší instrukce jsou k ničemu, když je agent nenačte. O tom rozhoduje jediné pole: `description`.

## Teorie

:::spec
Popis má 1 až 1024 znaků. Má říkat, co skill dělá a kdy ho použít, a obsahovat klíčová slova, podle kterých agent pozná relevantní úkol.
:::

Dobrý popis odpovídá na tři otázky:

1. **Co** vznikne?
2. **Kdy** ho použít, i když uživatel nezmíní název nástroje?
3. **Kdy ne**, pokud existuje snadno zaměnitelný úkol?

:::convention
Oficiální průvodce doporučuje rozkazovací způsob („Use this skill when …“), popis záměru uživatele místo vnitřního fungování a výslovný výčet situací.
:::

Aktivace má dva druhy chyb. **Nevyvolání** nastává u příliš úzkého popisu, **falešné vyvolání** u příliš širokého. Vylepšení jednoho často zhorší druhé, proto měřte oba.

:::warning
Agent se může rozhodnout skill nepoužít i při dobrém popisu, například když jednoduchý úkol zvládne sám.
:::

## Proč na tom záleží

Uživatelé si názvy skillů nepamatují. Kolega napíše „sepiš z toho něco do backlogu“ a čeká, že to bude fungovat.

## Analogie ze softwarového inženýrství

Popis je směrovací pravidlo. Příliš úzké nezachytí platné požadavky, příliš obecné pohltí cizí. A stejně jako u směrování testujete obě strany.

## Praktický příklad

| Verze | Popis | Problém |
| --- | --- | --- |
| 1 | „Helps with Jira.“ | neříká co ani kdy |
| 2 | „Creates Jira tickets.“ | nezachytí „bug report“ ani „backlog“ |
| 3 | viz níže | uvádí výsledek, situace i výjimku |

```yaml file=jira-ticket-generator/SKILL.md lines=2-3
```

```json title="evals/triggers.json"
[
  { "query": "Zákazníkům padá platba, sepiš to pro vývojáře.", "should_trigger": true },
  { "query": "Z těchhle poznámek ze schůzky udělej položku do backlogu.", "should_trigger": true },
  { "query": "Write a user story for password reset.", "should_trigger": true },
  { "query": "Které tickety mám v Jira otevřené?", "should_trigger": false },
  { "query": "Zavři PROJ-142.", "should_trigger": false },
  { "query": "Oprav chybu 500 v košíku.", "should_trigger": false }
]
```

První tři zadání neobsahují název skillu a dvě ani slovo Jira. Negativní případy jsou schválně podobné. Zadání „jaké bude počasí“ by nic neprověřilo.

## Cvičení krok za krokem

::::exercise{title="Změřte aktivaci"}
1. Rozšiřte sadu na osm až deset pozitivních a stejně tolik negativních zadání.
2. Odložte asi 40 % stranou jako validační část.
3. Každé zadání spusťte třikrát v novém sezení a z průběhu zjistěte, jestli se načetlo `SKILL.md`.
4. Upravte popis podle první části a zkontrolujte ho na validační.

:::solution
Zadání vyhoví, když podíl vyvolání u pozitivních překročí zvolenou hranici a u negativních zůstane pod ní. Rozumný začátek je 0,5. Když se zlepší jen první část a validační ne, popis se přizpůsobil konkrétním větám, ne záměru.
:::
::::

## Očekávaný výsledek

Znáte podíl správných vyvolání i falešných aktivací a umíte ukázat, že nový popis je lepší než starý.

## Časté chyby

:::common-mistake
Testovat aktivaci zadáním „Použij jira-ticket-generator“. Tím ověřujete instalaci, ne popis.
:::

- Podmínky použití jen v těle `SKILL.md`. Agent je uvidí, až když je rozhodnuto.
- Popis jako seznam klíčových slov bez věty, která dává smysl.

## Best practices

:::best-practice
Nejdůležitější použití uveďte na začátku. Některé nástroje dlouhé popisy v přehledu zkracují, Claude Code například po 1536 znacích včetně pole `when_to_use`.
:::

## Ověření znalostí

```quiz
question: Které zadání je nejužitečnější negativní test?
options:
  - text: „Napiš báseň o moři.“
    why: Příliš vzdálené. Skill by nevyvolal ani špatný popis.
  - text: „Zavři ticket PROJ-142.“
    correct: true
    why: Mluví o ticketu, ale vyžaduje jinou činnost. Tak odhalíte příliš široký popis.
  - text: „Vytvoř ticket na chybu v košíku.“
    why: To je pozitivní případ.
```

## Shrnutí

Popis je rozhraní skillu. Pište ho podle záměru uživatele a měřte na pozitivních i zaměnitelných negativních zadáních. Příklady pomáhají i uvnitř instrukcí, jak uvidíte dál.
