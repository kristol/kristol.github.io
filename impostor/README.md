# Impostor

A mobile-first party game for 3 to 20 people sharing one phone. The app deals the cards: everyone privately sees the same secret word, except one impostor. Clues, discussion and voting happen around the table.

Plain HTML, CSS and JavaScript. There is no build step, dependency, backend or tracking, and it works offline after the first visit.

## Files

| File | Purpose |
|---|---|
| `index.html` | Menu and reveal screens |
| `style.css` | Design, card flip and animation timing |
| `script.js` | Round logic, shuffle bags and reveal sequence |
| `words.js` | English and Hungarian word lists |
| `manifest.json` | Install settings |
| `service-worker.js` | Offline cache |
| `icons/` | App icons |

## Run it locally

From the repository root:

```sh
python3 -m http.server 8765
```

Open `http://localhost:8765/impostor/`. Opening `index.html` as a file also plays, but installing and offline use need `localhost` or HTTPS.

## Publish on GitHub Pages

In this repository, Pages already serves the root of `main`, so merging this folder publishes it at `https://kristol.github.io/impostor/`.

To host it in a repository of its own:

1. Put these files in the root of the repository and push.
2. Open **Settings → Pages**.
3. Under **Build and deployment**, choose **Deploy from a branch**, then `main` and `/ (root)`, and save.

Every path is relative, including the manifest's `start_url` and `scope` and the service worker registration. The app therefore works from a domain root or any subpath without changes.

## Install on a phone

**iPhone**

1. Open the published address in Safari.
2. Tap **Share**, then **Add to Home Screen**, then **Add**.
3. Open Impostor from the new icon once while online, so that it can store its files.

**Android:** open the address in Chrome and choose **Install app** or **Add to Home screen** from the menu.

iPhone limitations:

- Safari never shows an automatic install prompt.
- The home screen app keeps its own storage, separate from Safari, which is why step 3 matters.
- iOS may clear the offline files after a long time without use. Opening the app online once restores them.
- iOS ignores the portrait setting in the manifest, so use the phone's rotation lock if needed.

## Change words or code

Edit the lists in `words.js`; each entry must be a single word. After changing **any** file, raise `VERSION` in `service-worker.js`. Installed copies download the update in the background and show it the next time the app is opened.

## Privacy

The secret word and the impostor exist only in memory. They are never stored, logged or put in the address, and they are erased when a round ends or is abandoned. Reloading the page also ends the round and starts fresh shuffle bags.

A role is written to the page only when its player taps the card, and it is removed before the card turns back. This prevents accidental peeking. It does not stop someone who inspects the browser's memory.
