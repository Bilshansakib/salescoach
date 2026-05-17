/* ═══════════════════════════════════════
   renderer.js — Render analysis results
   ═══════════════════════════════════════ */

const Renderer = (() => {

  /* ── Helpers ─────────────────────────── */

  function esc(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function scoreColor(score) {
    if (score >= 8) return 'var(--green)';
    if (score >= 5) return 'var(--amber)';
    return 'var(--red)';
  }

  /* ── Sub-builders ────────────────────── */

  function buildScoreCard(r) {
    const score = Math.max(1, Math.min(10, r.score));
    const pct   = (score / 10) * 100;
    const color = scoreColor(score);

    return `
      <div class="score-card anim-up" id="scoreCard">
        <div class="score-card__ring" style="color:${color}">
          <span class="score-card__num"  style="color:${color}">${score}</span>
          <span class="score-card__denom">/ 10</span>
        </div>
        <div>
          <div class="score-card__label">${esc(r.score_label || '')}</div>
          <div class="score-card__bar-track">
            <div class="score-card__bar-fill" id="scoreBar"
                 style="width:0%;background:${color}"></div>
          </div>
          <div class="score-card__caption">${esc(r.score_caption || '')}</div>
        </div>
      </div>`;
  }

  function buildMistakes(r) {
    const items = (r.mistakes || [])
      .map(m => `
        <div class="list-item list-item--wrong">
          <span class="list-item__dot"></span>
          <span>${esc(m)}</span>
        </div>`)
      .join('');

    return `
      <div class="result-block anim-up delay-1">
        <div class="result-block__head">
          <div class="result-block__icon" style="background:#fff1f0">❌</div>
          <span class="result-block__title">What went wrong</span>
        </div>
        <div class="result-block__body">${items}</div>
      </div>`;
  }

  function buildStrengths(r) {
    const list = r.strengths && r.strengths.length ? r.strengths : null;
    const items = list
      ? list.map(s => `
          <div class="list-item list-item--right">
            <span class="list-item__dot"></span>
            <span>${esc(s)}</span>
          </div>`).join('')
      : `<div class="list-item list-item--right">
           <span class="list-item__dot"></span>
           <span>No clear strengths identified — focus on the improvements.</span>
         </div>`;

    return `
      <div class="result-block anim-up delay-2">
        <div class="result-block__head">
          <div class="result-block__icon" style="background:#f0faf4">✅</div>
          <span class="result-block__title">What you did well</span>
        </div>
        <div class="result-block__body">${items}</div>
      </div>`;
  }

  function buildNextMessage(r) {
    const rawMsg = r.next_message || '';
    const escaped = esc(rawMsg);
    // Safe for inline onclick — backticks inside the message are escaped
    const jsLiteral = rawMsg.replace(/\\/g, '\\\\').replace(/`/g, '\\`');

    return `
      <div class="result-block anim-up delay-3">
        <div class="result-block__head">
          <div class="result-block__icon" style="background:#eef5ff">💬</div>
          <span class="result-block__title">Best message to send right now</span>
        </div>
        <div class="message-wrap">
          <div class="message-bubble">${escaped}</div>
          <div class="copy-row">
            <button class="btn-copy" onclick="UI.copyMessage(this, \`${jsLiteral}\`)">
              📋 Copy message
            </button>
          </div>
        </div>
      </div>`;
  }

  function buildLesson(r) {
    return `
      <div class="result-block anim-up delay-4">
        <div class="result-block__head">
          <div class="result-block__icon" style="background:#fffbee">💡</div>
          <span class="result-block__title">Key lesson</span>
        </div>
        <div class="lesson-wrap">
          <p class="lesson-text">"${esc(r.key_lesson || '')}"</p>
        </div>
      </div>`;
  }

  /* ── Public ──────────────────────────── */

  function results(r, outputEl) {
    outputEl.innerHTML = [
      buildScoreCard(r),
      buildMistakes(r),
      buildStrengths(r),
      buildNextMessage(r),
      buildLesson(r),
    ].join('');

    // Animate score bar after paint
    requestAnimationFrame(() => {
      setTimeout(() => {
        const bar = document.getElementById('scoreBar');
        if (bar) bar.style.width = ((Math.max(1, Math.min(10, r.score)) / 10) * 100) + '%';
      }, 80);
    });

    outputEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  function loading(outputEl) {
    outputEl.innerHTML = `
      <div class="loading-card">
        <div class="loading-card__spinner"></div>
        <span class="loading-card__label">Analyzing your conversation…</span>
      </div>`;
  }

  function error(outputEl, message) {
    outputEl.innerHTML = `
      <div class="error-card">
        <div class="error-card__title">Analysis failed</div>
        <div class="error-card__body">
          Something went wrong. Check your API key and try again.
        </div>
        <div class="error-card__debug">${esc(message)}</div>
      </div>`;
  }

  return { results, loading, error };
})();
