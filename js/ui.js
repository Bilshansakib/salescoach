/* ═══════════════════════════════════════
   ui.js — UI controller & event handlers
   ═══════════════════════════════════════ */

const UI = (() => {

  /* ── State ───────────────────────────── */
  let apiKey = '';

  /* ── Key management ──────────────────── */

  function saveKey() {
    const val = document.getElementById('apiKey').value.trim();
    if (!val || !val.startsWith('sk-')) {
      alert('Please enter a valid Anthropic API key (starts with sk-).');
      return;
    }
    apiKey = val;
    const status = document.getElementById('apiStatus');
    if (status) {
      status.textContent = 'Connected';
      status.className = 'api-status api-status--connected';
    }
  }

  function getKey() { return apiKey; }

  /* ── Main analyze flow ───────────────── */

  async function analyze() {
    const convo  = document.getElementById('convo').value.trim();
    const stage  = document.getElementById('stage').value;
    const platform = document.getElementById('platform').value;
    const btn    = document.getElementById('analyzeBtn');
    const output = document.getElementById('output');

    if (!convo) {
      alert('Please paste a conversation first.');
      return;
    }

    if (!apiKey) {
      alert('Please enter and save your Anthropic API key first.');
      const keyInput = document.getElementById('apiKey');
      if (keyInput) keyInput.focus();
      return;
    }

    btn.disabled = true;
    Renderer.loading(output);

    try {
      const result = await API.analyze({ apiKey, convo, stage, platform });
      Renderer.results(result, output);
    } catch (err) {
      Renderer.error(output, err.message);
    } finally {
      btn.disabled = false;
    }
  }

  /* ── Copy helper ─────────────────────── */

  function copyMessage(btn, text) {
    navigator.clipboard.writeText(text)
      .then(() => {
        btn.textContent = '✅ Copied!';
        setTimeout(() => { btn.textContent = '📋 Copy message'; }, 2200);
      })
      .catch(() => {
        btn.textContent = 'Try again';
        setTimeout(() => { btn.textContent = '📋 Copy message'; }, 1800);
      });
  }

  /* ── Public ──────────────────────────── */
  return { saveKey, getKey, analyze, copyMessage };

})();
