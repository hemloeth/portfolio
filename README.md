# Rustam Ali · Digital marketing exhibition

Nine original concept studies in a scrollable 3D gallery. The featured exhibit is **Raakh**, a fictional Hindi thriller campaign with a teaser, a story poll and a poster reveal.

![Desktop gallery with the Raakh poster in focus](docs/exhibition.webp)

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

- Scroll, swipe up or sideways, or use the previous and next buttons. The gallery wraps around in both directions.
- Use the bottom department bar or **Index** to jump directly to a project. On a narrow screen, swipe along the bar to reach the remaining departments.
- Select an adjacent poster to bring it forward. Select the centre poster or **View case study** to open the brief, creative approach, deliverables and samples.
- Use the arrow keys, Page Up, Page Down, Home and End. Press Escape to leave an open panel.
- Use **Motion on** in the header, shown as a wave icon on phones, to turn camera movement off. The site follows the system reduced-motion setting until a manual preference is saved locally. The short, silent Parallax title study plays only on request.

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

The suite checks all nine cases, images, sample controls, URLs, browser history, keyboard and mouse input, touch swipes, opt-in playback, reduced motion and layout at 17 viewport sizes. Mobile tests use Chrome device emulation.

## Code map

| Path | Responsibility |
| --- | --- |
| `app/` | Next.js App Router entry, metadata, fonts and responsive styles |
| `components/Exhibition.tsx` | Exhibition layout, title and case study entry |
| `components/Scene.tsx` | Poster buttons, image sizes and scene lifecycle |
| `lib/camera.ts` | Three.js perspective camera, depth, parallax and eased movement |
| `lib/useExhibition.ts` | Input handling, history and motion preferences |
| `components/Navigation.tsx` | Header, department controls and arrows |
| `components/Panels.tsx` | Accessible dialogs, index and about section |
| `components/CaseStudy.tsx` | Study layout, campaign samples and motion playback |
| `data/projects.ts` | Project copy, samples, slugs and lighting colours |
| `public/art/` | Local 4∶5 WebP posters in full and small sizes |
| `tests/exhibition.spec.ts` | Browser tests |

The camera projects Three.js object transforms onto HTML buttons using CSS 3D. This keeps the posters focusable and works without WebGL. Animation frames stop when the camera settles. To replace a project, edit its data and supply matching `slug.webp` and `slug-small.webp` files under `public/art`. Keep the department ID stable to preserve existing links.
