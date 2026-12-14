# Element Direction Switcher

A browser extension for Chrome, Edge, and Opera that changes the text direction of any part of a page between left-to-right (LTR) and right-to-left (RTL). It also hides elements, highlights them for inspection, and changes grid layouts, all from the right-click menu or keyboard shortcuts.

## Why I made this

Many AI chat tools handle Arabic conversations badly when they contain English text. Mixed-language messages often display in the wrong direction, which makes them hard to read. I kept editing the CSS myself to fix it, so I built this extension to solve the problem once and use it on other websites too.

After using it more, I kept running into other small layout problems on websites, like content I wanted out of the way, sections that were hard to see, and grids that didn't fit. I added tools for those too. It's still a small extension, but it now covers the page problems I run into most often.

## Features

- **Change direction by highlighting text:** Select text, even across several blocks, and press a shortcut to change its direction.
- **Change direction of an element:** Hover over an element and press a shortcut, or use the right-click menu.
- **Hide elements:** Hide the element under your mouse with a shortcut.
- **Selector mode:** Highlight elements as you hover over them to see what you're working with.
- **Change grid columns and rows:** Set a grid's column or row count with a number key.
- **Configurable shortcuts:** Change any shortcut in the settings page.
- **Text field protection:** Text areas, inputs, and editable content are skipped by default.

## Default shortcuts

| Action | Shortcut | Notes |
|---|---|---|
| Switch to LTR | Left Ctrl + Shift | Uses the selection if there is one, otherwise the hovered element |
| Switch to RTL | Right Ctrl + Shift | Same as above |
| Hide hovered element | Ctrl + Esc | Can be taken by the Windows Start menu |
| Toggle selector mode | Ctrl + Alt + S | Press Esc to exit |
| Set grid columns | Ctrl + 1 to 9 | Can clash with browser tab shortcuts |
| Set grid rows | Ctrl + Alt + 1 to 9 | |

All shortcuts except the direction shortcut can be changed in the settings page.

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

**Change direction of selected text:**
1. Select the text you want to change.
2. Press Left Ctrl + Shift for LTR, or Right Ctrl + Shift for RTL.

**Change direction of an element:**
1. Hover over the element.
2. Press a direction shortcut, or right-click and choose **Direction Switcher → Switch text direction**.

**Hide an element:** Hover over it and press Ctrl + Esc.

**Selector mode:** Press Ctrl + Alt + S, then hover over elements. Press Esc to exit.

**Grid columns and rows:** Hover over an element inside a grid, then press Ctrl + a number (columns) or Ctrl + Alt + a number (rows).

Changes last until you reload the page.

## Settings

Open the settings from the extension's **Details** page, then **Extension options**, or right-click the extension icon and choose **Options**.

You can turn each feature on or off and change its shortcut. To change a shortcut, click its box and press the new combination. Each shortcut needs at least one of Ctrl, Alt, or Shift.

| Setting | Default | Description |
|---|---|---|
| Allow changes in text areas and input fields | Off | Lets the extension change text fields |

## Known limitations

- Some websites set `direction`, `display`, or grid sizes in their own CSS with high priority, which can override these changes.
- Some default shortcuts conflict with system or browser shortcuts. Change them in the settings if they don't work.
- Changing grid columns replaces the grid's existing column layout with equal columns.
- Changes are not saved per site. They last until you reload the page.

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