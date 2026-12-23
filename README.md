# Forma — Slope House

[Visit the studio](https://forma-slope.vercel.app/) · Los Angeles, California

[![Forma’s architecture portfolio, with the Hollywood Hills behind the Slope House site](./preview.webp)](https://forma-slope.vercel.app/)

Follow a residence from the first concrete pour to the last piece of furniture. Two interactive studies show how a building takes shape at street scale and how a room changes with each finish.

## Explore the work

1. Select **Watch it rise** or scroll through the five levels. Use **Site**, **Structure** and **Residence** to revisit a stage.
2. Switch the portfolio between grid and list views. Open a project to read its brief and save it locally.
3. At Stone Court, drag the divider over the room or focus it and use the arrow keys. The **Before** and **After** buttons jump to either endpoint.

## Run and customize

Open `index.html` directly or run `python -m http.server 8000` in the repository root and visit [localhost](http://localhost:8000/). There is no build step.

- **Construction** — `app.js` traces the slab edges in an 800 × 500 coordinate system. Keep the camera position consistent when replacing the site, frame and finished views. Adjust `boundaries` if the elevation changes.
- **Interiors** — `style.css` defines the wall and furniture masks. The comparison uses a native range input.
- **Motion** — Plain JavaScript schedules scene updates with `requestAnimationFrame`. Touch scrolling stays native. Reduced motion shows the finished building and a manual room comparison.

## Assets and scope

[Lenis](./assets/lenis-license.txt) is bundled under MIT for desktop wheel smoothing. Local typefaces include [DM Sans](./assets/dm-sans.txt) and [Playfair Display](./assets/playfair-display.txt).

This concept portfolio uses fictional projects and AI-generated imagery. Saves stay in this browser. Project inquiries produce downloadable drafts without transmitting any details.
