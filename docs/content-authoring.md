# Průvodce autora obsahu

Obsah je v `src/content`. Při běžné úpravě obsahu do komponent ani stránek nezasahujete. Před zveřejněním vždy spusťte:

```bash
npm run validate:content
npm run build
```

## Přidání lekce

```bash
npm run lesson:new -- --id my-lesson --module advanced --title "Moje lekce"
```

Bez parametrů se příkaz na údaje zeptá. Vznikne soubor se stavem `draft` podle `docs/lesson-template.md`. Můžete ho vytvořit i ručně.

Navigace, počty, čas, hledání, obsah lekce i odkazy na předchozí a další lekci vzniknou z metadat.

### Metadata

| Pole | Povinné | Význam |
| --- | --- | --- |
| `id` | ano | Stálý identifikátor. Tvoří adresu a klíč uloženého postupu, **po zveřejnění ho neměňte**. |
| `course`, `module` | ano | Zařazení. Rozhodují tato pole, ne adresář souboru. |
| `order` | ano | Pořadí uvnitř modulu. Číslo zobrazené čtenáři se počítá samo. |
| `title`, `description` | ano | Nadpis a jedna věta o obsahu. |
| `difficulty` | ano | `beginner`, `intermediate`, `advanced` |
| `estimatedMinutes` | ano | Čas včetně cvičení. |
| `version` | ano | Text ve tvaru `"1.0"`, vždy v uvozovkách. |
| `status` | ano | `draft`, `published`, `deprecated` |
| `learningObjectives` | ano | Alespoň jeden cíl. V těle lekce je neopakujte. |
| `lastReviewed` | ano | Datum poslední odborné kontroly `"RRRR-MM-DD"`. |
| `prerequisites` | ne | ID lekcí. Musí existovat a nesmí tvořit cyklus. |
| `tags`, `references`, `language` | ne | Štítky pro hledání, zdroje, kód jazyka (výchozí `cs`). |
| `needsVerification` | ne | Text, který se nad lekcí zobrazí jako upozornění na neověřený obsah. |
| `replacedBy` | ne | U zastaralé lekce ID její náhrady. |

## Úprava lekce

Upravte Markdown. `id` zachovejte. Sekce, které se nehodí, vynechte. Nadpisy `##` tvoří obsah na okraji stránky.

## Změna pořadí

Změňte `order`. Uložený postup čtenářů zůstane, protože se váže na `id`. Dvě zveřejněné lekce jednoho modulu nesmějí mít stejné číslo. Přesun do jiného modulu znamená změnit `module`.

## Přidání modulu

Vytvořte `src/content/modules/<kurz>/<modul>.yaml`:

```yaml
id: security
course: agent-skills-engineering
title: Bezpečnost
description: Krátký popis modulu.
order: 6
```

Modul se objeví, jakmile má první zveřejněnou lekci.

## Přidání kurzu

Vytvořte `src/content/courses/<kurz>.yaml`, jeho moduly a lekce:

```yaml
id: mcp
title: Model Context Protocol
description: Krátký popis kurzu.
order: 2
status: published
learningObjectives:
  - Co bude čtenář umět
```

Adresa `/courses/mcp/` vznikne sama. Kurz s `order: 1` se zobrazuje na úvodní stránce.

## Ukázky kódu

````markdown
```python title="check.py"
print("ok")
```
````

Obsah skutečného souboru z `public/examples` vložíte bez kopírování. Volitelně jen některé řádky:

````markdown
```markdown file=jira-ticket-generator/SKILL.md lines=22-30
```
````

Po úpravě vkládaného souboru zkontrolujte rozsahy řádků v lekcích (`grep -rn "lines=" src/content`).

## Diagramy

````markdown
```mermaid title="Popis diagramu pro čtečky a titulek"
flowchart LR
  A --> B
```
````

## Kontrolní otázky

````markdown
```quiz
question: Otázka s `kódem`?
options:
  - text: Odpověď
    correct: true
    why: Vysvětlení, které se zobrazí po vyhodnocení.
  - text: Jiná odpověď
    why: Proč neplatí.
```
````

Každá odpověď potřebuje `why`. Více správných odpovědí změní otázku na výběr z více možností. Text s dvojtečkou a mezerou dejte do uvozovek.

## Komponenty

```markdown
:::best-practice{title="Volitelný titulek"}
Text.
:::
```

| Komponenta | Použití |
| --- | --- |
| `best-practice`, `warning`, `common-mistake` | výuková upozornění |
| `details` | rozbalovací vysvětlení |
| `exercise`, `solution` | cvičení a skryté řešení |

Vnější blok musí mít víc dvojteček než vnitřní: `::::exercise` obsahuje `:::solution`.

### Původ informace

U technických tvrzení vyznačte, odkud pocházejí:

| Komponenta | Význam |
| --- | --- |
| `spec` | požadavek oficiální specifikace |
| `convention` | oficiálně doporučený postup |
| `platform` | funkce jednoho nástroje, uveďte ho v `title` |
| `experimental` | nestabilní funkce |
| `custom` | doporučení autorů kurzu |
| `illustrative` | smyšlený příklad |
| `verify` | neověřené tvrzení |

## Odkazy

- na lekci: `[text](lesson:id-lekce)`
- na pojem: `[text](glossary:id-pojmu)`
- ven: celá adresa `https://…`

Validátor odmítne odkaz na neexistující nebo rozepsanou lekci. Sestavení navíc kontroluje všechny vnitřní odkazy a kotvy v hotových stránkách. Dostupnost cizích webů se nekontroluje.

## Vyřazení zastaralého obsahu

Nastavte `status: deprecated` a podle potřeby `replacedBy`. Lekce zůstane dostupná s upozorněním, ale nepočítá se do postupu, statistik ani hledání. Soubor nemažte, dokud na něj vedou odkazy.

## Aktualizace referencí a verze

1. Ověřte tvrzení a příkazy podle oficiálních zdrojů v `references`.
2. Upravte text a odkazy.
3. Změňte `lastReviewed`.
4. Zvyšte `version`: druhé číslo při upřesnění, první při změně cílů nebo postupu.

Historii změn drží Git.

## Lokalizace

Lekce a kurzy mají pole `language`. Přepínání jazyků zatím není. Co by vyžadovalo, popisuje `docs/architecture.md`.
