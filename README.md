# Car Logo Book

A picture book of 147 car brand logos. Each page holds one logo with its English and Hindi name, the year the brand was founded and its country of origin, a **Listen** button that plays a British English voice saying the name, and a page turn when you tap **Next** or swipe.

It is an installable web app (PWA), so one copy works on Android phones, iPhones, tablets and computers. After the first visit it also works offline.

## Try it on your computer

```bash
python3 -m http.server 8000
```

Open http://localhost:8000. Opening `index.html` by double-click also shows the book, but offline support and installing only work when the files are served over http or https.

## Publish it on GitHub Pages

1. Push this folder to a GitHub repository, with `index.html` at the top level.
2. In the repository go to **Settings, Pages, Build and deployment** and set **Source** to **GitHub Actions**.
3. Push to the `main` branch. The workflow in `.github/workflows/pages.yml` publishes the site, and the address appears in the **Actions** tab. It looks like `https://YOUR-NAME.github.io/YOUR-REPO/`.

(If you prefer, set Source to "Deploy from a branch" with `main` and `/ (root)` instead and delete the workflow file.)

## Install it on a phone

- **Android (Chrome):** open the address, tap the menu, then **Install app** (or **Add to Home screen**).
- **iPhone (Safari):** open the address in Safari, tap the Share button, then **Add to Home Screen**. iPhone only allows this from Safari.

The cover page also has an **Install app** button. On Android Chrome it opens the real install prompt. On iPhone and other browsers it shows the steps above. The button disappears once the app is installed.

The icon then opens the book full screen like a normal app.

## Controls

- **Next / Previous** buttons, a swipe left or right, or the arrow keys turn the page.
- Tap the cover to open the book.
- **Star** (top right of each page) marks a favourite. Starred pages move to the front of the book in the order you starred them, the other pages follow in their usual order, and every page number updates. Tap the star again to take a page out of the favourites; it goes back to its usual place.
- Your stars and their order are saved on the phone (in the browser's local storage), so they are still there after you close the app. They are per phone and per browser. On an iPhone, the app installed on the home screen keeps its own list, separate from Safari.
- Every page has two voice buttons: **UK** (clips in `assets/audio/`) and **India** (clips in `assets/audio-in/`, field `audioIn` in `brands.js`; the button stays greyed out until a clip is added). Tap a playing button again to stop it.
- The small house icon at the top right of every page jumps straight to the front cover.
- On the last page, **Back to cover** (the right-hand button, or the button on the page) jumps straight to the front cover.
- **Listen** on each page plays that brand's name. If there is no sound on an iPhone, check that the side switch is not on silent.
- A page number in the address (for example `#13`) opens that page directly.

## Changing the book

- `brands.js` lists every page: English name (`en`), Hindi name (`hi`), logo files, and the voice clip.
- Logos are in `assets/logos/` and voice clips in `assets/audio/` (one short mp3 per brand, numbered like the pages).
- Each brand in `brands.js` has `year`, `country`, `countryHi` and `flags` (flag files are in `assets/flags/`, from the MIT-licensed flag-icons set) (shown on its page). All 147 pages have a voice clip. A brand with `"audio": null` shows a disabled "Voice soon" button instead. To add or replace a clip, save it as `assets/audio/NN.mp3`, set `"audio"` for that brand in `brands.js`, and bump `VERSION` in `sw.js`.
- Logos are trademarks of their owners and are shown only to identify the brands. Pages 1 to 60 came from your PDF; pages 61 to 147 use the public car-logos-dataset (carlogos.org) plus four logos you supplied (Aptera, Maruti Suzuki, Neta, Seres).
- To add or change a brand, edit `brands.js`, add its files, then change `VERSION` at the top of `sw.js` (for example `v1` to `v2`). Phones that already installed the app only fetch the new copy when that number changes.

## Files

| File | What it does |
| --- | --- |
| `index.html`, `styles.css`, `app.js` | The book: pages, page turn, buttons, voice |
| `brands.js` | The list of brands and their files |
| `sw.js` | Saves everything on the phone for offline use |
| `manifest.webmanifest`, `icons/` | Lets the app be installed with its own icon |
| `.github/workflows/pages.yml` | Publishes the site to GitHub Pages |

## Putting it in the Play Store or App Store

This version needs no store. If you later want a store listing, [Capacitor](https://capacitorjs.com) can wrap these same files into an Android and an iOS app (`npm i @capacitor/core @capacitor/cli`, then `npx cap init` with `webDir` set to `.`). The iOS build needs a Mac with Xcode and an Apple developer account.

## Before you make the repository public

- **Logos:** the car logos are trademarks of their owners. They came from a PDF supplied by the project owner. Check that you are allowed to republish them.
- **Voice:** the voice clips were generated in ElevenLabs. Check your ElevenLabs plan allows this use, because free plans usually need credit to ElevenLabs and do not allow commercial use.
