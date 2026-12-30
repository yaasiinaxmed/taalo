# Taalo · Taalooyinka Muqdisho 3D

**[Visit the museum](https://taalo.yasinahmed.xyz) · [Explore the exhibits](docs/exhibits.md) · [Report an issue](https://github.com/yaasiinaxmed/taalo/issues)**

_Ku soo dhawoow madxafka taallooyinka Muqdisho. Dooro taallo si aad u akhrido taariikhdeeda, u daawato sawirradeeda, ugana eegto dhinac kasta._

Taalo brings six monuments from across Mogadishu into one virtual plaza. Walk around the sculptures with the orbit camera, compare them with photographs, and read their stories in Somali or English.

[![The museum plaza with Daljirka Daahsoon at the centre and five surrounding monuments](docs/plaza.jpg)](https://taalo.yasinahmed.xyz)

## Inside the museum

| Monument                     | What to look for                                                                       |
| ---------------------------- | -------------------------------------------------------------------------------------- |
| Daljirka Daahsoon            | Follow the blue and white tiled path to the star at the foot of the obelisk.           |
| Sayid Maxamed Cabdulle Xasan | Zoom in on the bronze horse and rider above the stepped stone façade.                  |
| Xaawo Taako                  | Inspect the raised torch, the folds of the robe and the staircase behind the pedestal. |
| Dhagaxtuur                   | Switch between the figure, the inscription wall and the ceremonial approach.           |
| Axmed Gurey                  | Compare the mounted figure’s two sword positions using the gallery.                    |
| Somali Youth League          | Select the founders’ portrait to see the thirteen people commemorated on the façade.   |

The plaza is an imagined setting. Each exhibit describes the monument’s original location in Mogadishu. The sculptures and Villa Somalia exterior are artistic reconstructions based on visual references. Their scale and placement reflect the design of this exhibition.

## Getting around

Select a monument or its thumbnail to open the gallery. Drag to orbit, pinch or scroll to zoom, and use **Dhammaan** (View all) or **Esc** to return to the plaza. **SO** and **EN** switch languages. The moon and sun buttons change the lighting.

**Albaabka** (Entrance) takes you to the museum entrance. Choose **Villa Somalia**, then **Iridda Villa** (Villa gate) and **Waddada** (Street) to see the residence, its entrance and the boulevard separating the two sites.

| Villa gate at sunset                                          | The museum and Villa Somalia                                               |
| ------------------------------------------------------------- | -------------------------------------------------------------------------- |
| ![The illuminated arch of Villa Somalia](docs/villa-gate.jpg) | ![Aerial view of the tree-lined boulevard and both sites](docs/street.jpg) |

## Local development

Use Node.js 22 or later, npm and a browser with WebGL 2 support.

```sh
git clone https://github.com/yaasiinaxmed/taalo.git
cd taalo
npm ci
npm run dev
```

Open the local URL printed by Vite. No API keys or database are required.

| Command           | Purpose                                                                           |
| ----------------- | --------------------------------------------------------------------------------- |
| `npm run build`   | Generate the static production site in `dist/`.                                   |
| `npm run preview` | Serve the production build locally.                                               |
| `npm test`        | Run the Playwright tour in Google Chrome and save screenshots in `test-results/`. |

The tests require Google Chrome. They start their own Vite server and check the six exhibits, camera controls, language switch, lighting and responsive layouts.

## Project structure

| Module                                                        | Responsibility                                                                      |
| ------------------------------------------------------------- | ----------------------------------------------------------------------------------- |
| [main.js](main.js)                                            | Three.js renderer, camera transitions, labels, galleries and bilingual controls     |
| [data.js](data.js)                                            | Exhibit names, descriptions, locations and reference links                          |
| [sculpture.js](sculpture.js) and [geometry.js](geometry.js)   | Model assembly, shared geometry, materials, animated flags and optional GLB loading |
| [plaza.js](plaza.js) and [museum.js](museum.js)               | Plaza, landscaping, museum entrance and streets                                     |
| [district.js](district.js) and [presidency.js](presidency.js) | District layout, Villa Somalia and its gate                                         |

The [exhibit guide](docs/exhibits.md) explains how the individual models use reference images and how to substitute a GLB scan. Some sculptures sample pixel coordinates directly from photographs. Preserve their original framing and dimensions when updating those files.

## Deployment

Vercel builds the project with the Vite preset and serves `dist/` at [taalo.yasinahmed.xyz](https://taalo.yasinahmed.xyz). To host your own copy, deploy the production build at the root of a static site so the gallery paths resolve correctly.

## Credits

Created by [Yasin Ahmed](https://github.com/yaasiinaxmed) with [Three.js](https://threejs.org/), [Vite](https://vite.dev/), Manrope and Lucide.

See [photography and further reading](docs/exhibits.md#photography-and-reading) for image credits and historical sources. The project includes the [Helvetiker font notice](public/helvetiker-license.txt). Check the credits and permissions for individual photographs and illustrations before reusing them.
