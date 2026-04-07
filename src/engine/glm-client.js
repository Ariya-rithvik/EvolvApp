/**
 * GLM Client — Multiple API backends
 * Uses ORIGINAL quality prompts + proper max_tokens
 */

/* global puter */

let config = {
  backend: 'none',
  apiKey: '',
};

export function setConfig(backend, apiKey) {
  config.backend = backend;
  config.apiKey = apiKey || '';
  localStorage.setItem('evolvapp_backend', backend);
  localStorage.setItem('evolvapp_key', apiKey || '');
}

export function getConfig() { return { ...config }; }

export function loadSavedConfig() {
  const b = localStorage.getItem('evolvapp_backend');
  const k = localStorage.getItem('evolvapp_key');
  if (b) { config.backend = b; config.apiKey = k || ''; return true; }
  return false;
}

function extractText(response) {
  if (typeof response === 'string') return response;
  if (response?.choices?.[0]?.message?.content) return response.choices[0].message.content;
  if (response?.message?.content) return response.message.content;
  if (response?.text) return response.text;
  if (response?.content) {
    if (typeof response.content === 'string') return response.content;
    if (Array.isArray(response.content)) return response.content.map(c => c.text || '').join('');
  }
  if (Array.isArray(response)) return response.map(r => r.text || r.message?.content || '').join('');
  const s = String(response);
  return s !== '[object Object]' ? s : '';
}

async function callOpenRouter(systemPrompt, userPrompt, temperature) {
  const resp = await fetch('https://openrouter.ai/api/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${config.apiKey}`,
      'HTTP-Referer': window.location.origin,
      'X-Title': 'EvolvApp',
    },
    body: JSON.stringify({
      model: 'z-ai/glm-4.7-flash',
      temperature,
      max_tokens: 4096,
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: userPrompt },
      ],
    }),
  });
  if (!resp.ok) {
    const t = await resp.text().catch(() => '');
    throw new Error(`OpenRouter ${resp.status}: ${t.substring(0, 200)}`);
  }
  return extractText(await resp.json());
}

async function callZai(systemPrompt, userPrompt, temperature) {
  const resp = await fetch('https://open.bigmodel.cn/api/paas/v4/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${config.apiKey}`,
    },
    body: JSON.stringify({
      model: 'glm-4-plus',
      temperature,
      max_tokens: 4096,
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: userPrompt },
      ],
    }),
  });
  if (!resp.ok) {
    const t = await resp.text().catch(() => '');
    throw new Error(`Z.ai ${resp.status}: ${t.substring(0, 200)}`);
  }
  return extractText(await resp.json());
}

async function callPuter(systemPrompt, userPrompt, temperature) {
  if (typeof puter === 'undefined') throw new Error('Puter.js not loaded');
  const combined = `${systemPrompt}\n\n---\n\n${userPrompt}`;
  const models = ['z-ai/glm-5-turbo', 'z-ai/glm-5'];
  let lastErr;
  for (const model of models) {
    try {
      const r = await puter.ai.chat(combined, { model, temperature });
      const text = extractText(r);
      if (text && text.length > 50) return text;
    } catch (e) { lastErr = e; }
  }
  throw lastErr || new Error('Puter.js models failed');
}

export async function callGLM(systemPrompt, userPrompt, options = {}) {
  const { temperature = 0.8, retries = 1 } = options;
  if (config.backend === 'none') throw new Error('No API configured.');

  for (let attempt = 0; attempt <= retries; attempt++) {
    try {
      switch (config.backend) {
        case 'openrouter': return await callOpenRouter(systemPrompt, userPrompt, temperature);
        case 'zai': return await callZai(systemPrompt, userPrompt, temperature);
        case 'puter': return await callPuter(systemPrompt, userPrompt, temperature);
        default: throw new Error('Unknown backend');
      }
    } catch (err) {
      console.warn(`Attempt ${attempt + 1} (${config.backend}) failed:`, err.message);
      if (attempt < retries) await new Promise(r => setTimeout(r, 2000));
      else throw err;
    }
  }
}

/**
 * Generate app — FULL QUALITY PROMPTS (same as the working slow version)
 */
export async function generateApp(appDescription, complexityLevel, styleLevel) {
  const sys = `You are EvolvApp's code generator. You create complete, self-contained HTML applications.

CRITICAL RULES:
1. Output ONLY raw HTML code. No markdown, no backtick fences, no explanation text before or after.
2. Everything must be in a SINGLE HTML file — inline CSS in <style>, inline JS in <script>.
3. The app must be FULLY FUNCTIONAL and INTERACTIVE.
4. NO external dependencies, NO CDN links, NO imports.
5. Use modern CSS (grid, flexbox, custom properties, animations).
6. Must work perfectly when loaded in an iframe.
7. Your response must start with <!DOCTYPE html> and end with </html>.
8. Make it visually polished — this is a demo.`;

  const user = `Create a complete HTML application for:
"${appDescription}"

DESIGN VARIANT:
- Complexity: ${complexityLevel}
  ${complexityLevel === 'minimal' ? '-> Core feature only. Clean, focused, nothing extra. One-screen app.' : ''}
  ${complexityLevel === 'standard' ? '-> Core feature + 2-3 supporting features. Good UX with navigation if needed.' : ''}
  ${complexityLevel === 'feature-rich' ? '-> Full-featured with multiple sections, settings, data persistence, and polished interactions.' : ''}

- Visual Style: ${styleLevel}
  ${styleLevel === 'playful' ? '-> Bright colors, rounded corners, fun animations, emoji/icons, bouncy transitions, friendly typography.' : ''}
  ${styleLevel === 'professional' ? '-> Clean layout, neutral palette, sharp typography, subtle shadows, enterprise-ready feel.' : ''}
  ${styleLevel === 'experimental' ? '-> Bold creative choices: unusual layouts, gradient meshes, glassmorphism, dark mode, neon accents, or brutalist design.' : ''}

IMPORTANT: Output ONLY the HTML. Start with <!DOCTYPE html>`;

  return extractHTML(await callGLM(sys, user, { temperature: 0.9 }));
}

export async function mutateApp(existingHTML, appDescription, mutationDirection) {
  const sys = `You are EvolvApp's mutation engine. You take an existing HTML app and create a VARIANT that explores a different point in the design space.

CRITICAL RULES:
1. Output ONLY raw HTML code. No markdown, no backtick fences, no explanation.
2. Keep the core functionality but change the design/approach based on the mutation direction.
3. Everything self-contained in a single HTML file.
4. Your response must start with <!DOCTYPE html> and end with </html>.
5. The variant should be NOTICEABLY DIFFERENT from the parent but still solve the same problem.`;

  const user = `Original app concept: "${appDescription}"

Here is the parent app's code (abbreviated):
${existingHTML.substring(0, 2500)}

MUTATION DIRECTION: ${mutationDirection}

Create a variant. Make it visually and structurally distinct.
IMPORTANT: Output ONLY the HTML. Start with <!DOCTYPE html>`;

  return extractHTML(await callGLM(sys, user, { temperature: 1.0 }));
}

/**
 * Crossover — combine two parent apps into one child
 */
export async function crossoverApps(htmlA, htmlB, appDescription, targetComplexity, targetStyle) {
  const sys = `You are EvolvApp's crossover engine. You take TWO different HTML apps and COMBINE them into a NEW app that takes the best of both.

CRITICAL RULES:
1. Output ONLY raw HTML code. No markdown, no explanation.
2. Single self-contained HTML file with inline CSS/JS.
3. Start with <!DOCTYPE html> end with </html>.
4. Take the VISUAL DESIGN (colors, layout, typography, animations) from Parent A.
5. Take the FEATURES and FUNCTIONALITY (buttons, logic, interactions) from Parent B.
6. Merge them into one cohesive app that looks AND works great.
7. NO external CDN links.`;

  const user = `App concept: "${appDescription}"
Target: ${targetStyle} × ${targetComplexity}

PARENT A (design donor — take its visual style):
${htmlA.substring(0, 2000)}

PARENT B (feature donor — take its functionality):
${htmlB.substring(0, 2000)}

Create a NEW app combining A's design with B's features. Output ONLY HTML:`;

  return extractHTML(await callGLM(sys, user, { temperature: 0.9 }));
}

function extractHTML(raw) {
  if (!raw || typeof raw !== 'string' || raw.length < 30) return fallback('Empty response');
  let h = raw.trim().replace(/```html?\s*/gi, '').replace(/```/g, '');
  const starts = [h.indexOf('<!DOCTYPE'), h.indexOf('<!doctype'), h.indexOf('<html')].filter(i => i !== -1);
  if (starts.length) h = h.substring(Math.min(...starts));
  const end = h.lastIndexOf('</html>');
  if (end !== -1) h = h.substring(0, end + 7);
  if (!h.includes('<html') && !h.includes('<!DOCTYPE') && !h.includes('<!doctype')) {
    if (h.includes('<div') || h.includes('<h1') || h.includes('<button') || h.includes('<p')) {
      h = `<!DOCTYPE html><html><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1.0"><style>*{margin:0;padding:0;box-sizing:border-box}body{font-family:system-ui;padding:20px;min-height:100vh}</style></head><body>${h}</body></html>`;
    } else return fallback('Could not parse HTML');
  }
  return h;
}

function fallback(msg) {
  return `<!DOCTYPE html><html><head><meta charset="UTF-8"><style>body{display:flex;align-items:center;justify-content:center;min-height:100vh;font-family:system-ui;background:#1a1a2e;color:#eee;text-align:center;padding:24px}</style></head><body><div><h3 style="font-size:16px">Generation issue</h3><p style="font-size:13px;color:#999;margin-top:8px">${msg}</p><p style="margin-top:12px;color:#00ff87;font-size:13px">Click Regenerate to retry</p></div></body></html>`;
}
