# Architektura

## Princip

Obsah a aplikace jsou oddělené. Aplikace nezná žádnou konkrétní lekci, modul ani kurz.

```mermaid
flowchart LR
  C[src/content] --> S[schemas.ts: tvar souborů]
  S --> V[validation.ts: vztahy mezi soubory]
  V --> K[catalog.ts: kurzy, moduly, pořadí, součty]
  K --> P[stránky a komponenty Astro]
  C --> M[src/markdown: kvízy, diagramy, upozornění]
  M --> P
  P --> H[statické HTML]
  H --> B[src/scripts: postup, hledání, kvízy]
```

## Vrstvy

| Adresář | Odpovědnost |
| --- | --- |
| `src/content` | kurzy a moduly v YAML, lekce v Markdownu, slovníček |
| `src/utils` | čistá logika bez DOM a většinou bez Astra, pokrytá testy |
| `src/markdown` | převod Markdown bloků na výukové komponenty |
| `src/components`, `src/layouts`, `src/pages` | vzhled a směrování |
| `src/scripts` | chování v prohlížeči |
| `src/styles` | design tokeny a styly |
| `public/examples` | skutečné soubory ukázkového skillu, vkládané do lekcí |
| `scripts` | validace, nová lekce, kontrola odkazů, balení artefaktu |

## Rozhodnutí

- **Schémata jsou jedna.** `schemas.ts` používá Astro, příkaz `validate:content` i Markdown pluginy.
- **Sestavení se zastaví na chybě obsahu.** Integrace v `astro.config.ts` spouští stejnou validaci jako příkaz.
- **Postup se váže na ID lekce.** Změna pořadí, názvu souboru ani modulu ho nepoškodí. Neznámá ID se v uložených datech ponechají, ale nepočítají.
- **Ukázky kódu se neopisují.** Lekce vkládají soubory z `public/examples`, takže text odpovídá testovanému kódu.
- **Mermaid se načítá až na stránce s diagramem.** Když selže, zůstane viditelný zdrojový text.
- **Bez frameworku v prohlížeči.** Stačí krátké moduly v TypeScriptu.

## Artefakt

`npm run build:artifact` přebalí `dist` do `dist-artifact` pro hostování pod jednou adresou. Každá stránka zůstává samostatným souborem v `pages/` a `router.ts` ji načte podle části adresy za `#`. Běžný web tento router nepoužívá.

## Další kurzy

Nový kurz vyžaduje jen soubory v `src/content` (postup v `content-authoring.md`). ID lekcí jsou jedinečná napříč všemi kurzy.

## Budoucí lokalizace

Obsah nese pole `language`. Plný překlad bude potřebovat: jazyk v adrese, klíč spojující překlady jedné lekce, slovníček pro každý jazyk a vyčlenění textů rozhraní, které jsou dnes česky přímo v komponentách.
