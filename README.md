# CLC Verses

Memory Verses for CLC All-In Groups

[Live Site](https://clc-verses.netlify.app/)

[![Netlify Status](https://api.netlify.com/api/v1/badges/cf36e717-6f83-4b8b-8197-926e6919d1ab/deploy-status)](https://app.netlify.com/sites/clc-verses/deploys)


[Christ Led Communities](https://www.clchq.org/) groups can practice all 49 Scripture passages in the two-year All-In curriculum. The site is static HTML, CSS, and JavaScript. It needs no build step or backend.

## How to practice

1. Open the [home page](https://clc-verses.netlify.app/). Choose **Start memorizing**, follow a module link, or watch the tutorial under **How it works**.
2. In the [Verse Library](https://clc-verses.netlify.app/app/), choose one of the 12 modules or **All Passages**. You can switch between NIV and ESV on any card or in the toolbar. The translation follows you to the quiz.
3. Say the passage from memory. **Inline** cards open with a five-word hint. In **Pop up** mode, each passage stays hidden until you select **Show hint**. Use **Show passage** to see the full text and **Show hint** to return to the hint. The arrow keys move between pop-up cards.
4. Check off a passage on its card or choose **Mark memorized** in the pop-up or quiz result. Each finished module earns a level. Select your level in the header to see progress and the next milestone.
5. Select **Quiz** to open the [Verse Wheel](https://clc-verses.netlify.app/verse-wheel/). Tap **Spin** or the wheel to get a prompt. The text stays hidden until you select **Show hint**, even if you change translations. **No Repeats** works through the current set before starting over. **True Random** allows consecutive repeats. A spin takes one or three seconds.

Choose **All**, **Memorized**, or **Not memorized** to set up the wheel. Select modules to add or remove groups of passages. In **Verse Tracker**, use × to remove a single passage and + to bring it back from **Removed passages**. The wheel always keeps at least one passage.

## Progress and settings

Progress stays in this browser under `clc-progress-v1`, keyed by stable passage IDs in `data.js`. Level calculations live in `progress.js`. Saved theme, translation, display, and wheel selections carry across visits. The default theme follows the device.

**Reset session** clears quiz counts and the current round. Session data lives in `sessionStorage` and expires when the tab closes. **Reset progress** clears memorized marks. Both actions need a second tap within 3.5 seconds.

## Design and testing

Read the [CLC design notes](design.md) before changing the artwork, palette, or practice screens.

Serve the repository root locally with `python3 -m http.server 3210 --bind 127.0.0.1`. To run the optional Chromium checks in another shell with Node 22, use

```sh
npm --prefix test ci
npm --prefix test test
```

Set `CHROME_PATH` to your Chromium executable if it differs from `/usr/bin/chromium`. Set `BASE_URL` if the local server uses another port. The checks use fresh browser storage and cover both themes, desktop and touch layouts, keyboard navigation, passage practice, wheel editing, reset contrast, and automated accessibility checks.

## Live Site

[https://clc-verses.netlify.app/](https://clc-verses.netlify.app/)

## Contributing

1. **Fork the repository** to your own GitHub account.
2. **Create a new branch** for your changes.
3. **Make your changes** to the codebase.
4. **Commit and push** your changes to your fork.
5. **Open a pull request** to merge into the main repository.

## License

This project is licensed under the MIT License. See the [LICENSE](LICENSE) file for more details.
