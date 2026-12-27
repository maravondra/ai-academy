---
id: deterministic-execution
course: agent-skills-engineering
module: architecture
order: 8
title: "Skripty a deterministické provádění"
description: "Spojte generativní model s kódem, který kontroluje pokaždé stejně."
difficulty: intermediate
estimatedMinutes: 25
version: "1.0"
status: published
tags:
  - scripts
  - python
  - validation
prerequisites:
  - progressive-disclosure
learningObjectives:
  - "Rozdělit práci mezi model a deterministický kód"
  - "Napsat Python skript pro kontrolu ticketu"
  - "Použít vzor Generator–Validator"
  - "Vysvětlit, proč spuštění skriptu není zaručené"
lastReviewed: "2026-12-26"
references:
  - title: "Agent Skills: Using scripts"
    url: https://agentskills.io/skill-creation/using-scripts
  - title: "Agent Skills: Specification"
    url: https://agentskills.io/specification
---

## Úvod

Model píše dobré texty, ale občas zapomene sekci. Když ho požádáte, aby si práci zkontroloval, odpoví, že je vše v pořádku, i když není. Kontrolu struktury proto svěříme kódu.

## Teorie

| Úkol | Kdo ho má dělat | Proč |
| --- | --- | --- |
| Pochopit neformální zadání | model | vyžaduje porozumění jazyku |
| Formulovat kritéria | model | existuje mnoho správných řešení |
| Ověřit, že nechybí sekce | skript | odpověď je ano, nebo ne |
| Najít nevyplněné místo | skript | jde o prosté hledání textu |

### Vzor Generator–Validator

```mermaid title="Generator–Validator s omezeným počtem pokusů"
flowchart TD
  G[Model napíše návrh] --> V[Skript zkontroluje strukturu]
  V -->|kód 0| O[Vrátit ticket]
  V -->|kód 1| L{Zbývá pokus?}
  L -->|ano| F[Model opraví uvedené problémy]
  F --> V
  L -->|ne| P[Vrátit návrh se seznamem problémů]
  V -->|kód 2 nebo nejde spustit| M[Ruční kontrola a přiznání]
```

:::custom
Generator–Validator je název pro návrhový vzor používaný v tomto kurzu. Specifikace Agent Skills ho nedefinuje.
:::

:::warning{title="Skript se nemusí spustit"}
Specifikace říká, že skill **může** obsahovat spustitelný kód. Neslibuje, že ho agent spustí. Může krok vynechat, nemusí mít oprávnění nebo v prostředí chybí Python. Deterministický je skript, ne rozhodnutí ho zavolat.
:::

Pokud kontrola proběhnout musí, zavolejte ji mimo agenta: v CI, v hooku nebo ve službě, která ticket přijímá.

## Proč na tom záleží

Konkrétní chyba „Missing section '## Environment'“ vede model k přesné opravě. Obecná výzva „zkontroluj to pečlivě“ ne.

## Analogie ze softwarového inženýrství

Model je vývojář a skript je kompilátor. Vývojář je tvořivý a chybuje, kompilátor je přísný a předvídatelný. Kód ale nestačí napsat, překlad někdo musí spustit, a proto ho máme v CI.

## Praktický příklad

```python file=jira-ticket-generator/scripts/validate_ticket.py
```

Skript se neptá na nic interaktivně, má `--help`, vypisuje strukturovaný výsledek a rozlišuje chybu ticketu od chyby použití:

| Kód | Význam | Co má agent udělat |
| --- | --- | --- |
| 0 | ticket je v pořádku | pokračovat |
| 1 | ticket má problémy | opravit je a zkusit znovu |
| 2 | špatné parametry nebo nečitelný soubor | opravit volání, ne ticket |

Spuštění nad nevyplněnou šablonou:

```bash
python scripts/validate_ticket.py --type bug --file assets/bug.md
```

```json title="Zkrácený výstup, kód 1"
{
  "valid": false,
  "problems": [
    "Unfilled placeholder: {{summary, max. 120 characters}}",
    "Unfilled placeholder: {{what is broken and who is affected}}"
  ]
}
```

## Cvičení krok za krokem

::::exercise{title="Zapojte validátor"}
1. Uložte skript do `scripts/validate_ticket.py`.
2. Spusťte ho nad šablonou a potvrďte kód 1.
3. Uložte některý ticket z minulých testů do `draft.md` a zkontrolujte ho.
4. Přidejte do `SKILL.md` krok, který skript zavolá a popíše reakci na každý kód.
5. Smažte z ticketu jednu sekci a sledujte, jestli ji agent po hlášení doplní.

:::solution
```markdown title="Krok v SKILL.md"
4. **Validate** the draft:
   `python scripts/validate_ticket.py --type <bug|story|task> --file <draft.md>`
   - Exit code 0: continue.
   - Exit code 1: fix the reported problems and validate again, at most 2 more times.
   - Exit code 2, or the script cannot run: check the draft by hand
     and state that automated validation did not run.
```
:::
::::

## Očekávaný výsledek

Agent po napsání návrhu spustí skript, případné problémy opraví a vrátí platný ticket. Když mu spuštění zakážete, výslovně uvede, že automatická kontrola neproběhla.

## Časté chyby

:::common-mistake
Smyčka bez limitu: „opravuj, dokud to neprojde“. Když je chyba ve skriptu, agent se točí dokola a spotřebovává tokeny.
:::

- Skript čeká na vstup z klávesnice. V neinteraktivním prostředí se zasekne.
- Chybové hlášení jen `Invalid input`, podle kterého se nedá nic opravit.
- Snaha měřit skriptem kvalitu textu. Existence sekce neznamená, že dává smysl.

## Best practices

:::best-practice
Pište skript bez závislostí, dokud to jde. Ten náš potřebuje jen standardní knihovnu Pythonu, takže odpadá instalace v prostředí agenta.
:::

## Ověření znalostí

```quiz
question: V SKILL.md stojí „ALWAYS run validate_ticket.py“. Co je pravda?
options:
  - text: Kontrola tím vždy proběhne.
    why: Ani velká písmena z instrukce neudělají záruku.
  - text: Kontrola pravděpodobně proběhne, ale jistotu dá až spuštění mimo agenta.
    correct: true
    why: Ano. Nezávislé spuštění v CI nelze přeskočit rozhodnutím modelu.
  - text: Specifikace spuštění vyžaduje od každého agenta.
    why: Specifikace popisuje, kde skripty leží, ne povinnost je spustit.
```

```quiz
question: Které kontroly patří do skriptu?
options:
  - text: Ticket má alespoň dvě akceptační kritéria.
    correct: true
    why: Počet položek se dá jednoznačně spočítat.
  - text: V textu nezůstalo `{{...}}`.
    correct: true
    why: Jde o přesné hledání vzoru.
  - text: Kritéria dávají uživateli smysl.
    why: To vyžaduje úsudek. Skript by ho jen předstíral.
```

## Shrnutí

Model tvoří, kód kontroluje a počet oprav má strop. Skript dává stejný výsledek pokaždé, jeho spuštění ale zaručíte jen mimo agenta. Přesně to začneme budovat v modulu o testování.
