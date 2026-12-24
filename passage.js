/* Shared passage controls for the Verse Library and Verse Wheel. */
(function () {
  const key = 'clc-translation';
  const toolbarToggle = document.querySelector('.translation-toggle');
  const dialog = document.querySelector('dialog.result');
  const hint = dialog.querySelector('.hint');
  let popupVerse = null;

  function firstWords(text) {
    const words = text.trim().split(/\s+/);
    return words.slice(0, 5).join(' ') + (words.length > 5 ? '…' : '');
  }

  // New cards inherit the toolbar's current selection, including aria-pressed.
  function translationToggle() {
    return toolbarToggle.cloneNode(true);
  }

  function createControls(render) {
    const row = document.createElement('div');
    row.className = 'verse-controls';
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'hint-btn';
    row.append(button, translationToggle());

    let mode = 'hint';
    function update(next = mode) {
      mode = next;
      button.textContent = mode === 'hint' ? 'Show passage' : 'Show hint';
      render(mode);
    }
    button.addEventListener('click', () => update(mode === 'hint' ? 'verse' : 'hint'));
    return { row, update };
  }

  function inlineControls(card) {
    const controls = createControls(mode => card.classList.toggle('is-full', mode === 'verse'));
    controls.update();
    return controls.row;
  }

  const popup = createControls(mode => {
    const open = mode !== 'hidden';
    const full = mode === 'verse';
    const tr = document.body.dataset.translation;
    const text = popupVerse.text[tr];
    hint.querySelector('.hint-label').textContent = full ? `Full passage · ${tr}` : 'First five words';
    hint.querySelector('.hint-text').textContent = open ? (full ? text : firstWords(text)) : '';
    hint.classList.toggle('is-open', open);
    hint.classList.toggle('is-verse', full);
    hint.inert = !open;
  });
  popup.row.querySelector('.hint-btn').setAttribute('aria-controls', hint.id);
  hint.before(popup.row);

  // Library navigation keeps the current mode. Each quiz result starts hidden.
  function showPopupVerse(verse, mode) {
    popupVerse = verse;
    popup.update(mode);
  }

  function setTranslation(tr) {
    document.body.dataset.translation = tr;
    document.querySelectorAll('.translation-toggle button').forEach(btn => {
      const active = btn.dataset.tr === tr;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-pressed', String(active));
    });
    document.querySelector('[data-attribution]').textContent = window.versesData.attributions[tr];
    if (dialog.open) popup.update();
  }

  document.addEventListener('click', event => {
    const button = event.target.closest('.translation-toggle button');
    if (!button) return;
    setTranslation(button.dataset.tr);
    try { localStorage.setItem(key, button.dataset.tr); } catch (e) { /* ignore */ }
  });

  let saved;
  try { saved = localStorage.getItem(key); } catch (e) { /* ignore */ }
  setTranslation(saved === 'ESV' ? 'ESV' : 'NIV');

  window.clcPassage = { firstWords, translationToggle, inlineControls, showPopupVerse };
})();
