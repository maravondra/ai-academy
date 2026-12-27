# Agent Skills Engineering Academy

Statický výukový web o návrhu, testování a údržbě AI Agent Skills. První kurz má 25 českých lekcí v pěti modulech.

## Spuštění

Potřebujete Node.js 22.18 nebo novější.

```bash
npm install
npm run dev
```

Web běží na adrese, kterou vypíše terminál, obvykle `http://localhost:4321`.

## Příkazy

| Příkaz | Účel |
| --- | --- |
| `npm run dev` | vývojový server |
| `npm run build` | validace obsahu, produkční sestavení do `dist` a kontrola vnitřních odkazů |
| `npm run preview` | náhled sestavení |
| `npm test` | automatické testy |
| `npm run check` | kontrola typů |
| `npm run validate:content` | validace obsahu |
| `npm run lesson:new` | nová lekce ze šablony |
| `npm run build:artifact` | sestavení pro hostování pod jednou adresou |

Pro nasazení do podadresáře nastavte `BASE_PATH`, například `BASE_PATH=/academy/ npm run build`.

## Dokumentace

- [Architektura](docs/architecture.md)
- [Průvodce autora obsahu](docs/content-authoring.md)
- [Šablona lekce](docs/lesson-template.md)

Ukázkový skill a jeho testy jsou v `public/examples`.
