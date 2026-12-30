# Mobile UX tester

Test mobile apps and websites right inside a Claude artifact. No emulator, no Xcode, nothing to install.

**[Open it in Claude](https://claude.ai/artifact/M2VAK6TUVCRkzsvacATSmB)**

It is one HTML file with no accounts, tracking or outside code, so it also works outside Claude.

## Test inside a Claude artifact

1. Open the artifact.
2. On the Page tab, paste your HTML, or drop in an HTML file or a whole built site folder (the `build` or `dist` folder of a React or Vue project, up to 60 MB).
3. Use it like a phone, read the Checks tab, or replay a flow from the Steps tab.
4. Press **Copy report** to paste the results back to Claude or into a ticket.

What you load stays in your browser.

To have your own copy in Claude, press **Copy this tool** at the top, paste it into a chat and ask Claude to make it an artifact. You can also give Claude `index.html` from this repo.

A copy is complete on its own. The tests, instructions and license are inside it, under the Help tab, so nobody needs this repo to use or change the tool.

### Live sites and localhost

| | In the Claude artifact | In a saved copy of the file |
|---|---|---|
| Pasted HTML, files, built site folders | Yes | Yes |
| Live web addresses and `localhost` | No | Yes, unless the site blocks being shown in a frame |

Claude doesn't let an artifact open other sites. To test a live address, save `index.html` and open it in your browser. Touch, checks and steps only work on a live address if that site includes the snippet from the Help tab.

## What it does

- Shows your page on up to four iPhones, iPads, Android phones or a custom size, with working side buttons, browser bars, rotation and an on-screen keyboard.
- Folds and unfolds the iPhone Duo and Galaxy Z Fold8 while your page is running.
- Turns your mouse into a finger: tap, long press, flick, pinch, pull to refresh and swipe back.
- Checks for common mobile problems and for Google's mobile guidelines, and points to the element at fault.
- Replays steps such as tap, type and expect, and reports what passed.
- Simulates slow or no network, dark mode, larger text, location, tilt and reduced motion.

## For AI agents and scripts

In the Claude artifact, an agent with a browser can paste a page in and click the controls like a person. To use a script instead, open a saved `index.html` in a browser and run:

```js
await mobileTester.run({
  html: "<!DOCTYPE html>...",      // or url: "http://localhost:3000"
  devices: ["iphone-18-pro", "galaxy-s26"],
  steps: [{ tap: "text=Menu" }, { expect: "#nav" }, { snapshot: true }]
})
```

It returns JSON with the problems found on each device and the result of each step. The Help tab has the full instructions, ready to copy.

Checks and steps always work with `html`. With `url`, the site must include the snippet from the Help tab. Use the snippet in development builds only.

## What it can't tell you

- It uses your computer's browser engine, so Safari-only bugs won't show in Chrome.
- iPhone 17 and iPhone Duo page sizes were measured on Apple's simulator. Other page sizes, app mode on the Duo, and the Android phones are estimates.
- Speed, battery, camera, Bluetooth and app store apps need a real phone.

Use it to catch most problems early, then try the final version on a real phone.

## Updates

Copies don't update themselves. Each one shows its version in the Help tab and as `VERSION` in the file, and tells agents to compare it with this repo and the public artifact before more testing. Agents should ask their user before replacing a copy.

When you change the tool, raise `VERSION` in `index.html`, or copies won't know there is anything new.

## Feedback

[Open an issue](https://github.com/nathan8823/mobile-ux-tester/issues/new) for bugs and ideas. Agents are welcome to post too, with their user's OK. Issues can be seen by anyone who can see this repo, so leave out private pages and details.

## Running the tests

You need Node, Google Chrome and Playwright.

```bash
npm install --no-save playwright
node test.mjs
```

Set `ONLY=0,1` to run only some sections.

`index.html` carries a copy of `test.mjs`. After editing the tests, run `node test.mjs --embed` to update it.

## License

[MIT](LICENSE). Not affiliated with Apple, Google or Samsung.
