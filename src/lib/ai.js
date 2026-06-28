// Camada de IA da ARKVIDYA.
// Tenta, nesta ordem:
//   1. /api/chat        -> função serverless (chave fica no servidor, segura). Usada no deploy (Vercel).
//   2. chamada direta    -> usa VITE_ANTHROPIC_API_KEY do .env (a chave fica visível no navegador; só p/ uso local).
//   3. modo demonstração -> busca por palavras-chave nos documentos, sem nenhuma chave (grátis).

const MODEL = "claude-sonnet-4-6";

function extractJSON(text) {
  if (!text) return null;
  const cleaned = text.replace(/```json/gi, "").replace(/```/g, "").trim();
  const start = cleaned.indexOf("{");
  const end = cleaned.lastIndexOf("}");
  if (start === -1 || end === -1) return null;
  try {
    return JSON.parse(cleaned.slice(start, end + 1));
  } catch {
    return null;
  }
}

function parseReply(data) {
  const text = (data?.content || [])
    .filter((b) => b.type === "text")
    .map((b) => b.text)
    .join("");
  const parsed = extractJSON(text);
  if (parsed) {
    return {
      found: parsed.found !== false,
      answer: parsed.answer || "",
      sources: Array.isArray(parsed.sources) ? parsed.sources : [],
    };
  }
  return { found: true, answer: text || "Não consegui formular uma resposta agora.", sources: [] };
}

// Modo demonstração (offline): casa a pergunta com o parágrafo mais relevante dos documentos liberados.
function mockAnswer(docs, question) {
  const q = (question || "").toLowerCase();
  const words = q
    .replace(/[^\p{L}\p{N}\s]/gu, " ")
    .split(/\s+/)
    .filter((w) => w.length > 3);

  let best = null;
  let bestScore = 0;
  for (const d of docs || []) {
    for (const para of d.content.split(/\n\n+/)) {
      const pl = para.toLowerCase();
      let score = 0;
      for (const w of words) if (pl.includes(w)) score++;
      if (score > bestScore) {
        bestScore = score;
        best = { doc: d, para: para.trim() };
      }
    }
  }

  if (!best || bestScore === 0) {
    return {
      found: false,
      answer:
        "Não encontrei essa informação nos documentos disponíveis para o seu perfil. (modo demonstração — configure uma chave de API para respostas geradas por IA.)",
      sources: [],
    };
  }
  return {
    found: true,
    answer: `${best.para}\n\n(Resposta do modo demonstração, baseada em busca por palavras-chave. Configure uma chave de API para respostas completas geradas por IA.)`,
    sources: [{ id: best.doc.id, quote: best.para.slice(0, 180) }],
  };
}

export async function askArkvidya({ system, messages, docs, question }) {
  // 1. Função serverless (deploy)
  try {
    const r = await fetch("/api/chat", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ system, messages }),
    });
    if (r.ok) {
      const data = await r.json();
      if (data && data.content) return parseReply(data);
    }
  } catch {
    // sem função serverless (ex.: rodando localmente) — segue para o próximo modo
  }

  // 2. Chamada direta do navegador (apenas local; a chave fica exposta no bundle)
  const key = import.meta.env.VITE_ANTHROPIC_API_KEY;
  if (key) {
    const r = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-api-key": key,
        "anthropic-version": "2023-06-01",
        "anthropic-dangerous-direct-browser-access": "true",
      },
      body: JSON.stringify({ model: MODEL, max_tokens: 1000, system, messages }),
    });
    const data = await r.json();
    if (!r.ok) throw new Error(data?.error?.message || "Erro na API");
    return parseReply(data);
  }

  // 3. Modo demonstração (sem chave)
  return mockAnswer(docs, question);
}
