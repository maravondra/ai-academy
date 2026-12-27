---
id: degrees-of-freedom
course: agent-skills-engineering
module: advanced
order: 16
title: "Stupně volnosti"
description: "Kde nechat agentovi prostor a kde určit přesný postup."
difficulty: intermediate
estimatedMinutes: 15
version: "1.0"
status: published
tags:
  - autonomy
  - instructions
prerequisites:
  - deterministic-execution
learningObjectives:
  - "Rozlišit nízkou, střední a vysokou míru volnosti"
  - "Přiřadit míru volnosti podle rizika a křehkosti kroku"
  - "Zapsat rozhodovací hranice do SKILL.md"
lastReviewed: "2026-12-26"
references:
  - title: "Agent Skills: Best practices"
    url: https://agentskills.io/skill-creation/best-practices
---

## Úvod

Příliš volný skill dává pokaždé jiný výsledek. Příliš svázaný selže, jakmile zadání trochu vybočí. Dobrý skill míru volnosti střídá podle kroku.

## Teorie

:::convention
Oficiální doporučení zní: přizpůsobte podrobnost instrukcí křehkosti úkolu. Kde vede k cíli více cest, vysvětlete záměr. Kde záleží na přesném pořadí, předepište ho.
:::

| Volnost | Jak instrukce vypadá | Kdy ji použít |
| --- | --- | --- |
| Vysoká | cíl a kritéria | formulace textu, volba příkladů |
| Střední | postup s pojmenovanými výjimkami | klasifikace typu ticketu |
| Nízká | přesný příkaz nebo šablona | validace, názvy sekcí |

Rozhodují dvě otázky: **Co se stane, když agent zvolí jinak?** a **Poznáme to?** Čím horší následek a čím hůř se odhalí, tím méně volnosti.

### Rozhodovací hranice

Kromě způsobu práce určete, o čem agent vůbec rozhoduje. U ticketu může zvolit formulaci. Prioritu ne, protože ta je závazkem týmu.

## Proč na tom záleží

Přesný zákaz se dodržuje snáz než obecná opatrnost. Zároveň platí, že každé zbytečné pravidlo ubírá pozornost těm podstatným.

## Analogie ze softwarového inženýrství

Připomíná to návrh API. Něco vynutíte typem, něčemu dáte výchozí hodnotu a zbytek necháte na volajícím. Metoda s dvaceti povinnými parametry je stejně nepoužitelná jako metoda, která přijme cokoli.

## Praktický příklad

```markdown title="Příliš volné"
Write a good ticket and prioritize it properly.
```

```markdown title="Příliš svázané"
The description has exactly 3 sentences. The first has 12 words.
```

```markdown title="Vyvážené"
## Decisions you may make

- Wording, level of detail and number of acceptance criteria (at least 2).
- Not yours to decide: priority, deadlines, assignees.
  Include them only when the request states them.
```

## Cvičení krok za krokem

::::exercise{title="Zmapujte volnost svého skillu"}
1. Vypište všechny kroky skillu.
2. U každého zapište následek špatné volby a způsob, jak se odhalí.
3. Přiřaďte nízkou, střední nebo vysokou volnost.
4. Upravte jeden krok, u kterého zápis neodpovídá.

:::solution
| Krok | Následek chyby | Volnost |
| --- | --- | --- |
| Klasifikace | ticket ve špatném procesu | střední |
| Výběr šablony | chybějící sekce | nízká |
| Formulace popisu | horší čitelnost | vysoká |
| Priorita | nesprávný závazek | žádná, jen opsat ze zadání |
| Validace | neodhalená chyba struktury | nízká |
:::
::::

## Očekávaný výsledek

Skill má krátkou sekci o rozhodnutích. Na zadání bez priority agent prioritu nedoplní.

## Časté chyby

:::common-mistake
Psát ALWAYS a NEVER ke všemu. Když je důležité všechno, nepozná model, co je důležité opravdu.
:::

- Nabídnout čtyři rovnocenné postupy bez výchozí volby.

## Best practices

:::best-practice
K pravidlu, které může působit svévolně, přidejte krátký důvod: „Do not set priority. The product owner decides it in triage.“ Model ho pak lépe použije i v nečekané situaci.
:::

## Ověření znalostí

```quiz
question: Který krok má mít nejnižší volnost?
options:
  - text: Formulace popisu chyby
    why: Správných formulací je mnoho a špatnou snadno opravíte.
  - text: Příkaz pro spuštění validátoru
    correct: true
    why: Ano, funguje jen jeden přesný tvar.
  - text: Volba příkladu do uživatelského příběhu
    why: Tady je tvořivost užitečná.
```

## Shrnutí

Volnost řiďte podle rizika a křehkosti jednotlivých kroků. Oddělte, co agent rozhoduje, od toho, co jen přepíše ze zadání. Dál se podíváme na kroky, které závisejí na podmínce.
