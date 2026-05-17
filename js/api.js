/* ═══════════════════════════════════════
   api.js — Anthropic API service
   ═══════════════════════════════════════ */

const API = (() => {
  const ENDPOINT  = 'https://api.anthropic.com/v1/messages';
  const MODEL     = 'claude-sonnet-4-20250514';
  const MAX_TOKENS = 1000;

  /**
   * Build the structured analysis prompt.
   * @param {string} convo
   * @param {string} stage
   * @param {string} platform
   * @returns {string}
   */
  function buildPrompt(convo, stage, platform) {
    return `You are an expert sales coach for freelancers on platforms like Fiverr and Upwork.

Analyze this client conversation and respond ONLY with a raw JSON object. No markdown, no backticks, no explanation.

Conversation stage: ${stage}
Platform: ${platform}

Conversation:
${convo}

Return exactly this JSON structure:
{
  "score": <integer 1-10>,
  "score_label": "<one word: Poor | Fair | Good | Strong | Excellent>",
  "score_caption": "<one short sentence describing the overall quality>",
  "mistakes": ["<specific mistake 1>", "<specific mistake 2>", "<specific mistake 3 if any>"],
  "strengths": ["<strength 1>", "<strength 2 if any>"],
  "next_message": "<the exact ready-to-send message to move the deal forward>",
  "key_lesson": "<single most important lesson from this conversation>"
}`;
  }

  /**
   * Call the Anthropic API and return parsed analysis JSON.
   * @param {object} opts
   * @param {string} opts.apiKey
   * @param {string} opts.convo
   * @param {string} opts.stage
   * @param {string} opts.platform
   * @returns {Promise<object>}
   */
  async function analyze({ apiKey, convo, stage, platform }) {
    const res = await fetch(ENDPOINT, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': apiKey,
        'anthropic-version': '2023-06-01',
        'anthropic-dangerous-direct-browser-access': 'true',
      },
      body: JSON.stringify({
        model: MODEL,
        max_tokens: MAX_TOKENS,
        messages: [{ role: 'user', content: buildPrompt(convo, stage, platform) }],
      }),
    });

    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      throw new Error(err.error?.message || `HTTP ${res.status}`);
    }

    const data = await res.json();
    const raw  = data.content
      .filter(b => b.type === 'text')
      .map(b => b.text)
      .join('')
      .replace(/```json|```/g, '')
      .trim();

    return JSON.parse(raw);
  }

  return { analyze };
})();
