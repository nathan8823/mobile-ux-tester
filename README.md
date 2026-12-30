# Mobile UX tester

Test how a page looks and works on a phone, in your browser. No emulator to install.

It is one HTML file with no accounts, tracking or outside code. [Try it online](https://claude.ai/artifact/M2VAK6TUVCRkzsvacATSmB), or download `index.html` and open it. The online version can only test pages you paste or drop in, because its host blocks other sites. The downloaded file can also open URLs.

## What it does

- Shows your page on up to four iPhones, iPads, Android phones or a custom size, with working side buttons, browser bars, rotation and an on-screen keyboard.
- Turns your mouse into a finger: tap, long press, flick, pinch, pull to refresh and swipe back.
- Checks for common mobile problems and for Google's mobile guidelines, and points to the element at fault.
- Replays steps such as tap, type and expect, and reports what passed.
- Simulates slow or no network, dark mode, larger text, location, tilt and reduced motion.

## For AI agents and scripts

Open `index.html` in a browser, then run:

```js
await mobileTester.run({
  html: "<!DOCTYPE html>...",      // or url: "http://localhost:3000"
  devices: ["iphone-17", "galaxy-s25"],
  steps: [{ tap: "text=Menu" }, { expect: "#nav" }, { snapshot: true }]
})
```

It returns JSON with the problems found on each device and the result of each step. The Help tab has the full instructions, ready to copy.

Checks and steps always work with `html`. With `url`, the site must include the snippet from the Help tab. Use the snippet in development builds only.

## What it can't tell you

- It uses your computer's browser engine, so Safari-only bugs won't show in Chrome.
- iPhone 17 page sizes were measured on Apple's simulator. Other page sizes, and the Android frames, are estimates.
- Speed, battery, camera, Bluetooth and app store apps need a real phone.

Use it to catch most problems early, then try the final version on a real phone.

## Running the tests

You need Node, Google Chrome and Playwright.

```bash
npm install --no-save playwright
node test.mjs
```

Set `ONLY=0,1` to run only some sections.

## License

[MIT](LICENSE). Not affiliated with Apple, Google or Samsung.
