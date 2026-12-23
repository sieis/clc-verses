# CLC Verses design notes

CLC Verses is a practice companion for Christ Led Communities’ two-year All-In curriculum. Someone opening the site before a group meeting should be able to get to their module, recall a passage, and check the text in either translation.

Use Re-Verse as a reference for the quality of the illustrations, clear hierarchy, responsive practice screens, and ease of navigation. CLC has its own visual language. Build on the red sunrise and open Bible from the original CLC social artwork in `assets/twitterimg.png`. Keep the mountain trail, woodcut symbols, sturdy lettering, and warm paper consistent across screens. Leave Re-Verse’s collage art, cobalt palette, editorial italics, weekly signup, and reading plan with that project.

## Artwork and type

- Use the red sun and open book in `assets/mark.svg` for the wordmark and wheel hub. The favicon and installed app icons use this mark too.
- Pair the large title with the open Bible and mountain in `assets/summit.webp`. Preserve the cross, sun, and bookmark at every width. Use the smaller WebP for narrow screens. Keep both practice links ahead of the image on phones.
- Each All-In module has a woodcut symbol. The alpha mask in `assets/modules.webp` is a four-column, three-row sheet in module ID order. Keep the full title and count on the card. The artwork is decorative.
- Use Anton at weight 400 for the wordmark, big headings, and module names. Use Public Sans for labels, controls, and wheel references. Both Latin WOFF2 files are self-hosted from Fontsource with their licenses in `fonts/`. Set Scripture in the system serif stack at a relaxed line height. Keep artwork away from the passage text.

## Color and contrast

Use the theme variables in `styles.css`. The device setting applies until someone chooses a theme. Keep the browser colors in `theme.js` aligned with the page.

| Role | Light | Dark |
| --- | --- | --- |
| Paper | #faf6eb | #191b18 |
| Ink | #1d201c | #fff6e3 |
| Display red | #df321d | #ff6249 |
| Primary action | #c72e19 | #ff8065 |
| Label on primary | #ffffff | #20170f |

Use the stronger primary pair for small labels and filled actions. Keep the 12 module colors in sync across the library, progress, dialogs, and wheel through `--sec-1` to `--sec-12`. Keep the text and checkmarks legible on every color. Both reset buttons require a second tap. Exclude the armed state from hover styles so the confirmation stays readable when a touchscreen holds hover after a tap.

## Practice and navigation

- Use **Verse Library**, **Verse Wheel**, and **Verse Tracker** as feature names. Use **passage** for a reading that may span several verses. The main navigation calls the wheel **Quiz**.
- Keep the home module links in curriculum order and support direct links such as `/app/?module=4`. Allow pausing the strip, manual scrolling, and keyboard access. Start with a stationary list for reduced motion. Load the tutorial player on demand.
- Show four covers per row on wide screens and two on phones. Switch to one column for passage cards on phones. Maintain both inline review and pop-up navigation, five-word hints, and NIV and ESV.
- Keep the quiz wheel-only. Put Spin directly below the wheel, with settings alongside on desktop and below on mobile. Preserve the option to practice a single passage. A session reset clears spins, while a progress reset clears memorized marks.
- Preserve module IDs, passage IDs, and local storage keys. One complete module earns one level. Progress stays local to the browser. Check both themes, keyboard focus, reduced motion, and the smallest phone layout before merging. The [README](README.md) describes the browser checks.
