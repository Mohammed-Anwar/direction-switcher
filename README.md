# Element Direction Switcher

A small browser extension that flips the text direction of any element on a page between left-to-right (LTR) and right-to-left (RTL), with a right-click menu option or a keyboard shortcut.

## Why I made this

Many AI chat tools handle Arabic conversations poorly when they contain English text. Mixed-language messages often display in the wrong direction, which makes them hard to read. I kept having to edit the CSS myself to fix it, so I built this extension to fix the problem once and use it on other websites too.

## Features

- **Right-click menu:** Right-click any element and choose **Switch text direction (LTR ↔ RTL)**. It flips the element's current direction.
- **Keyboard shortcut:** Hover over an element and press:
  - **Left Ctrl + Shift** to set it to LTR
  - **Right Ctrl + Shift** to set it to RTL
- **Text field protection:** Text areas, inputs, and editable content are skipped by default so you don't change them by accident. You can turn this on in the settings.
- **Settings page:** Enable or disable the keyboard shortcut and text field support.

## Installation

### Opera
1. Go to `opera://extensions`.
2. Turn on **Developer mode**.
3. Click **Load unpacked** and select the `direction-switcher` folder.

### Microsoft Edge
1. Go to `edge://extensions`.
2. Turn on **Developer mode** in the left sidebar.
3. Click **Load unpacked** and select the `direction-switcher` folder.

### Google Chrome
1. Go to `chrome://extensions`.
2. Turn on **Developer mode** in the top-right corner.
3. Click **Load unpacked** and select the `direction-switcher` folder.

### Updating
Replace the files in the folder with the new versions, then click the reload icon on the extension card in your browser's extensions page.

## Usage

**With the right-click menu:**
1. Right-click the element you want to change.
2. Choose **Switch text direction (LTR ↔ RTL)**.

**With the keyboard:**
1. Hover over the element.
2. Press Left Ctrl + Shift for LTR, or Right Ctrl + Shift for RTL.

Changes last until you reload the page.

## Settings

Open the settings from the extension's **Details** page, then **Extension options**, or right-click the extension icon and choose **Options**.

| Setting | Default | Description |
|---|---|---|
| Enable Ctrl+Shift shortcut | On | Turns the keyboard shortcut on or off. |
| Allow changes in text areas and input fields | Off | Lets the extension change text fields. |

## Known limitations

- Some websites set `direction` in their own CSS with high priority, which can override the change.
- On Windows, Ctrl+Shift may also switch the keyboard language. This is a system feature, not part of the extension.

## Files

```
direction-switcher/
├── manifest.json
├── background.js
├── content.js
├── options.html
└── options.js
```

## Notes

This extension was made with the help of AI (Claude by Anthropic). I reviewed and tested it myself, but please read the code before using it on sensitive sites.

## Free to use

This extension is free for anyone to use, modify, and share.

## License

MIT 