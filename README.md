<p align="center">
  <img src="Theme/assets/img/banner.webp" alt="AspenFin banner" width="100%">
</p>

# AspenFin

A clean, deep-blue Jellyfin CSS theme. Source files live in `src/`; built files live in `Theme/` and should be committed so jsDelivr can serve them.

## Compatibility

| Jellyfin | Layout | Status |
| --- | --- | --- |
| 12.x | Modern (default on desktop & mobile) | Supported |
| 12.x | Legacy desktop / Legacy mobile | Supported |
| 12.x | TV | Supported |
| 10.11.x | Desktop / Mobile / TV | Supported |

Jellyfin 12 rebuilt its web UI on MUI CSS variables. AspenFin maps its palette onto them, so the new app bar, library toolbar, menus, drawer, dialogs and form controls pick up the theme too. It also keeps its colors whichever built-in theme (Dark, Light, WMC, ...) a user has picked in their display settings.

AspenFin also includes:

- **Phone and tablet layouts**: width-based rules on top of Jellyfin's user-agent layouts, so narrow desktop windows behave as well.
- **Safe areas**: space for the notch and home indicator on iPhones and iPads (web app and native app).
- **Accessibility**: respects reduced-motion, reduced-transparency and forced-colors settings, and shows focus rings for keyboard users.

> Jellyfin 12 does not load Custom CSS on the admin dashboard, so dashboard pages always use the stock look.

## Install

In Jellyfin, open **Dashboard -> Branding -> Custom CSS** (**Dashboard -> General** on older versions) and paste:

```css
@import url("https://cdn.jsdelivr.net/gh/Aspenini/AspenFin@master/Theme/AspenFin-jellyfin-theme-build-latest-minified.css");
```

Optional Media Bar plugin support:

```css
@import url("https://cdn.jsdelivr.net/gh/Aspenini/AspenFin@master/Theme/assets/add-ons/media-bar-plugin-support-latest-min.css");
```

Optional custom library covers (see [custom-media-covers.md](custom-media-covers.md)):

```css
@import url("https://cdn.jsdelivr.net/gh/Aspenini/AspenFin@master/Theme/assets/add-ons/custom-media-covers-latest-min.css");
```

## Customize

Every option is a CSS variable. Add overrides after the import:

```css
@import url("https://cdn.jsdelivr.net/gh/Aspenini/AspenFin@master/Theme/AspenFin-jellyfin-theme-build-latest-minified.css");

:root {
  --iconPack: "Material Symbols Rounded Minimal"; /* ~115 KB instead of ~5 MB of icons */
  --uiAccentColor: rgb(77, 159, 255);            /* accent color; every shade follows it */
  --extraCardButtonsVisibility: block;           /* show watched/favorite on card hover */
  --libraryLabelVisibility: block;               /* show library names on library cards */
  --itemTitleVisibility: block;                  /* show the title even when a logo exists */
  --overlayPlayButtonPosition: 50%;              /* center the card play button */
  --resumeCardScale: 1.25;                       /* bigger Continue Watching cards */
  --cardHoverScale: 1;                           /* turn off the card lift on hover */
  --backdropTrimFromTop: 10%;                    /* crop the top of backdrops (0%-20%) */
  --loginPageBgUrl: url("https://your.server/Branding/Splashscreen?format=webp&blur=2");
  --loginPageText: "Welcome back";
}
```

The full list, with defaults and notes, is at the bottom of [`src/abstracts/_variables.scss`](src/abstracts/_variables.scss).

## Maintain

Edit the modular source in `src/`. Add-ons live in `src/addons/`.

| Folder | Contents |
| --- | --- |
| `abstracts/` | Palette, sizes and user options |
| `base/` | Globals, fonts, icons and the Jellyfin 12 MUI palette bridge |
| `layout/` | Legacy header/app bar, the modern (Jellyfin 12) app bar, drawer, footer |
| `components/` | Cards, lists, forms, sliders and MUI components |
| `pages/` | Item details, login, music, Live TV, backgrounds |
| `plugins/` | Jellyfin Enhanced and Media Bar basics |
| `utilities/` | Responsive rules, accessibility preferences, TV performance |

Then run:

```sh
bun install
bun run build
```

To check changes against a real server without touching its Custom CSS, run the preview proxy. By default it uses the public Jellyfin demo; pass your own server URL to use that instead. Rebuild and refresh to see edits:

```sh
bun run preview
bun run preview https://jellyfin.example.com
ADDONS=media-bar,covers bun run preview
```

Commit the updated `Theme/` files before publishing.
