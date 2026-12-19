# Rustam Ali · Digital marketing exhibition

Walk through nine connected WebGL rooms in a digital marketing portfolio built with Next.js App Router and Three.js. The featured exhibit is **Raakh**, a fictional Hindi thriller campaign with a teaser, a story poll and a poster reveal.

![The cinema gallery with a film projector and the Raakh installation](docs/exhibition.webp)

![The nine 3D installations](docs/rooms.webp)

All artwork was generated for this portfolio. The projects are fictional creative exercises. The copy describes proposed deliverables and creative decisions. It makes no claims about client work, production credits, releases, spend or performance. The analytics case is a measurement plan. The site does not send analytics events.

## Run locally

Use Node.js 22 or later and npm. The project was tested with Node.js 24.22.1 and npm 11.19.1.

```sh
git clone --branch feature/rustam-ali-exhibition https://github.com/hemloeth/portfolio.git
cd portfolio
npm ci
npm run dev
```

Open [localhost on port 3000](http://localhost:3000). If you already have the source, run the last two commands from the folder containing `package.json`. Fonts, artwork and icons are served locally. No API keys, database or environment file are needed.

## Explore

- Scroll to move forward or backward. Drag left or right to look around. The arrows take the camera along the route to the adjacent room.
- Choose any of the nine thumbnails or open **Index** to jump straight to a department. The index also lists project names.
- Click a 3D object, its framed print or **View case study** for the brief, approach, deliverables and samples. The motion study plays only when requested.
- Use arrow keys, Page Up, Page Down, Home or End to navigate and Escape to close a panel. Arrow navigation wraps at the ends of the walk.
- Use the wave button to toggle reduced motion. The system preference applies until you make a choice. In reduced motion, navigation changes rooms immediately.
- Phones and desktops open in a live 3D entrance. Pick a skill, use Enter gallery or follow the guide from the rooftop. Swipe vertically to walk and drag horizontally to look around. WebGL 2 is required. Use Retry after enabling hardware acceleration.

### Direct links

Append `/case` to any department fragment to open its case study, for example [Raakh](http://localhost:3000/#social-media/case).

| Department | Concept | Fragment |
| --- | --- | --- |
| Social Media | Raakh · Bollywood film campaign | `#social-media` |
| Paid Ads | Stryde · running shoe launch | `#paid-ads` |
| SEO | Saanjh · boutique stay search guide | `#seo` |
| Branding | Kori · matcha identity | `#branding` |
| Video & Motion | Parallax · sci-fi title sequence | `#video-motion` |
| 3D Banners | Pulp! · citrus display campaign | `#3d-banners` |
| Landing Pages | ODO · headphone product page | `#landing-pages` |
| Email Marketing | Forma · listening series | `#email-marketing` |
| Analytics | Nival · fragrance discovery funnel | `#analytics` |

## Production and checks

Stop the development server before building. Run these from the project root.

```sh
npm run lint
npm run typecheck
npm run build
npm start
```

The production server defaults to [localhost on port 3000](http://localhost:3000). For a custom port, use `npm start -- --hostname 127.0.0.1 --port 3147`.

After a production build, Playwright can start a separate server on port 3148.

```sh
npx playwright install chromium
npm test
```

To test an existing production server with installed Chrome on Windows, run the following in a second PowerShell window. Set the URL to the running server.

```powershell
$env:TEST_URL = "http://127.0.0.1:3147"
$env:PLAYWRIGHT_CHANNEL = "chrome"
npm test
```

The suite checks all nine case studies, assets, sample controls, links, history, camera movement, object picking, touch swipes, title playback, reduced motion, missing WebGL and layout at 17 viewport sizes. Mobile tests use Chrome device emulation.

## Code map

| Path | Responsibility |
| --- | --- |
| `app/` | Next.js App Router, fonts and responsive styling. Both `/` and `/gallery` open the walkthrough. |
| `components/Exhibition.tsx` | Gallery layout and case study entry |
| `components/Scene.tsx` | WebGL canvas, loading and retry states |
| `lib/gallery/entrance.ts`, `lettering.ts` | Rooftop skyline, express trains and extruded lettering from Space Grotesk Bold (SIL OFL license in `docs/lettering-license.txt`) |
| `lib/gallery/path.ts` | Room positions, camera path, view direction and field of view |
| `lib/gallery/tour.ts` | Three.js renderer, camera, picking, resource cleanup and visibility |
| `lib/gallery/rooms.ts`, `floor.ts` | Walls, ceiling, light strips, thresholds, signage, wall prints and floor reflections |
| `lib/gallery/geometry.ts` | Mesh helpers, material batching and procedural textures |
| `lib/gallery/projector.ts`, `shoe.ts`, `objects.ts` | The nine sculptural exhibits |
| `lib/useExhibition.ts` | Scroll, touch, keyboard, URL state and motion preferences |
| `components/Navigation.tsx`, `Panels.tsx` | Masthead, thumbnail navigation, index, about and dialogs |
| `components/CaseStudy.tsx` | Creative samples and the short Parallax title study |
| `data/projects.ts` | Concepts, copy, samples, image slugs, colours and department IDs |
| `public/art/` | Local WebP posters and thumbnails |
| `tests/exhibition.spec.ts` | Playwright browser coverage |

The live walkthrough places physical meshes at fixed world coordinates. The camera follows a spline through the passage between rooms. Translation, yaw and lens angle change with scroll position. Reflections use a lower-resolution mirrored camera. `lib/gallery/guide.ts` animates the original male character. Scroll distance drives the guide’s stride. At each stop the guide turns to present the work. The guide walks in a dedicated 3D aisle beside the gallery on wide screens and below it on portrait screens. `lib/gallery/aisle.ts` defines separate viewports for the two cameras. Scissoring and viewport-relative picking keep the character and exhibits separate even when dragging to turn. Scroll velocity controls the gait blend and cadence is capped for fast swipes. A shadow receiver and separate foot shadows track the walk. The head, jointed hands and layered sneakers use procedural meshes in `portrait.ts`, `details.ts` and `sculpt.ts`. `lib/gallery/skills.ts` contains a distinct animated demonstration for each discipline. Select the guide to enter or open the current case study. Idle animation pauses in reduced motion and while a panel is open.

The posters are original AI-generated concept artwork. The objects and architecture are modelled procedurally in the project. If changing an exhibit, update the model and project data together. Keep the department ID stable so existing links continue to work.
