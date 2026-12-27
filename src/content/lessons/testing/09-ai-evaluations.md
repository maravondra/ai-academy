---
id: ai-evaluations
course: agent-skills-engineering
module: testing
order: 9
title: "AI evaluace"
description: "Proč nestačí porovnat výstup s předlohou a co hodnotit místo toho."
difficulty: intermediate
estimatedMinutes: 20
version: "1.0"
status: published
tags:
  - evaluations
  - testing
  - assertions
prerequisites:
  - deterministic-execution
  - manual-functional-testing
learningObjectives:
  - "Vysvětlit, proč přesné porovnání textu u LLM selhává"
  - "Popsat výstup pomocí ověřitelných vlastností"
  - "Zvolit vhodný způsob hodnocení pro každou vlastnost"
lastReviewed: "2026-12-26"
references:
  - title: "Agent Skills: Evaluating skills"
    url: https://agentskills.io/skill-creation/evaluating-skills
  - title: "Promptfoo: Assertions and metrics"
    url: https://www.promptfoo.dev/docs/configuration/expected-outputs/
---

## Úvod

Ruční testy z lekce [Ruční funkční testování](lesson:manual-functional-testing) ukázaly, na čem záleží. Teď z kritérií uděláme evaluaci, kterou lze opakovat po každé změně.

## Teorie

Běžný unit test porovná výsledek s očekávanou hodnotou. U jazykového modelu to nefunguje. Obě následující věty jsou správně:

:::illustrative
- „Checkout returns HTTP 500 after clicking Pay in Chrome 130“
- „Clicking Pay in Chrome 130 fails with a 500 error“
:::

Test na přesnou shodu jednu z nich odmítne. Hodnotíme proto **vlastnosti** výstupu: má správný typ, obsahuje požadované sekce, zachovává chybový kód.

### Tři způsoby hodnocení

| Způsob | Vhodný pro | Slabina |
| --- | --- | --- |
| Deterministická kontrola | struktura, klíčové údaje, počty | nepozná význam |
| Model jako hodnotitel | srozumitelnost, věrnost zadání | sám chybuje a stojí tokeny |
| Člověk | celkový dojem, neočekávané problémy | pomalý, nejde spouštět po každé změně |

:::convention
Oficiální průvodce doporučuje kontrolovat kódem vše, co se kódem ověřit dá, a u každého verdiktu uvést konkrétní důkaz z výstupu.
:::

### Jeden běh nestačí

Stejné zadání může devětkrát projít a jednou ne. U důležitých případů proto spouštějte více opakování a sledujte **podíl úspěšných běhů**.

## Proč na tom záleží

Bez evaluace nevíte, jestli úprava instrukcí skill zlepšila, nebo jen změnila. Oprava jednoho případu často nenápadně rozbije jiný.

## Analogie ze softwarového inženýrství

Podobá se to property-based testům: neříkáte, jaká přesně má být výsledná hodnota, ale co pro ni musí platit. Podíl úspěšných běhů je blízký spíš SLO než zelenému testu.

## Praktický příklad

Od požadavku k ověřitelné vlastnosti pro případ „chyba 500 v košíku“:

| Vágní požadavek | Ověřitelná vlastnost | Hodnocení |
| --- | --- | --- |
| Je to dobrý bug report | Začíná `# [Bug]` a má sekce pro kroky, očekávaný a skutečný výsledek | kód |
| Neztratil informace | Obsahuje `500` a `Chrome 130` | kód |
| Kritéria jsou použitelná | Aspoň dvě položky ve tvaru `- [ ]` | kód |
| Nic si nevymyslel | Každý fakt má oporu v zadání | model nebo člověk |

Formát podle oficiálního průvodce ukládá případy do `evals/evals.json`:

```json title="evals/evals.json"
{
  "skill_name": "jira-ticket-generator",
  "evals": [
    {
      "id": 1,
      "prompt": "Create a ticket: export does not work.",
      "expected_output": "A bug ticket that marks missing facts as Unknown and asks about them.",
      "assertions": [
        "The title starts with [Bug]",
        "Environment is marked as Unknown",
        "Open Questions contains at least one question about the export",
        "No browser, version or error message is stated as a fact"
      ]
    }
  ]
}
```

## Cvičení krok za krokem

::::exercise{title="Převeďte kritéria na vlastnosti"}
1. Vezměte tabulku případů A, B a C z ručního testování.
2. Pro každý napište tři až pět vlastností.
3. U každé určete, jestli ji ověří kód, model, nebo člověk.
4. Vyškrtněte vlastnosti, které projdou i bez skillu.

:::solution
Vlastnosti pro případ B, obnovení hesla:

- Začíná `# [Story]`: kód.
- Obsahuje větu ve tvaru „As a … I want … so that …“: kód.
- Má aspoň dvě akceptační kritéria: kód.
- Kritéria popisují chování, ne technické řešení: model nebo člověk.
:::
::::

## Očekávaný výsledek

Tři případy, dohromady asi deset vlastností. Většinu z nich dokáže ověřit kód bez volání dalšího modelu.

## Časté chyby

:::common-mistake
Křehká kontrola jako „obsahuje přesně větu The order is created“. Selže při prvním jiném, ale správném slovosledu.
:::

- Kontrola, která projde vždy. Nic neříká a jen zvyšuje úspěšnost.
- Hodnocení „odpověď je kvalitní“, které si každý vyloží jinak.

## Best practices

:::best-practice
Ověřujte i samotnou kontrolu: pošlete jí úmyslně špatný ticket. Test, který neumí selhat, není test.
:::

## Ověření znalostí

```quiz
question: Které kontroly jsou vhodné pro ticket vytvořený modelem?
options:
  - text: Text se shoduje s uloženou předlohou.
    why: Správných formulací je mnoho, takový test bude selhávat bezdůvodně.
  - text: Obsahuje sekci `## Steps to Reproduce`.
    correct: true
    why: Název sekce určuje šablona, takže ho lze vyžadovat přesně.
  - text: Zachovává kód chyby ze zadání.
    correct: true
    why: Klíčový fakt musí zůstat bez ohledu na formulaci.
```

## Shrnutí

U modelu neporovnáváme text, ale vlastnosti. Co jde, ověří kód, zbytek model nebo člověk. K automatizaci chybí způsob, jak agenta spustit bez člověka u klávesnice.
