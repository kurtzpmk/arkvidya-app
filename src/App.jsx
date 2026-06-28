import React, { useState, useRef, useEffect, useContext, createContext } from "react";
import { Button, Input, Textarea, Avatar, AvatarFallback, AvatarImage } from "./components/ui";
import { askArkvidya } from "./lib/ai";
import {
  Brain, Lock, Send, Quote, Loader2, ShieldCheck, BookText, FolderClosed, Cloud,
  MessagesSquare, Sparkles, CheckCircle2, Building2, Database, Plus, Upload, Trash2,
  FileText, ChevronDown, ChevronRight, Lightbulb, X, Sun, Moon, LogOut,
  ExternalLink, Code2, Briefcase, Crown, TrendingUp, BarChart3, HelpCircle, ArrowRight,
  Link2, ThumbsUp, ThumbsDown, Flag,
  Share2, FileDown, MessageSquarePlus, MessageSquare, Star,
  Mic, Paperclip, Pencil, Camera, Square,
} from "lucide-react";

/* -------------------------------------------------------------------------- */
/*  Tema                                                                      */
/* -------------------------------------------------------------------------- */

function makeTheme(dark) {
  return {
    dark,
    page: dark ? "bg-slate-900 text-slate-100" : "bg-slate-50 text-slate-900",
    bar: dark ? "bg-slate-800 border-slate-700" : "bg-white border-slate-200",
    card: dark ? "bg-slate-800 border-slate-700" : "bg-white border-slate-200",
    inset: dark ? "bg-slate-900 border-slate-700" : "bg-slate-50 border-slate-200",
    border: dark ? "border-slate-700" : "border-slate-200",
    borderSoft: dark ? "border-slate-700" : "border-slate-100",
    heading: dark ? "text-slate-100" : "text-slate-900",
    body: dark ? "text-slate-200" : "text-slate-700",
    bodyStrong: dark ? "text-slate-100" : "text-slate-800",
    muted: dark ? "text-slate-400" : "text-slate-500",
    faint: dark ? "text-slate-500" : "text-slate-400",
    hover: dark ? "hover:bg-slate-700" : "hover:bg-slate-100",
    navTrack: dark ? "bg-slate-900" : "bg-slate-100",
    navActive: dark ? "bg-slate-700 text-gold-300" : "bg-white text-gold-700",
    navIdle: dark ? "text-slate-400 hover:text-slate-100" : "text-slate-500 hover:text-slate-800",
    input: dark ? "bg-slate-900 border-slate-700 text-slate-100" : "",
    chipIdle: dark
      ? "border border-slate-700 bg-slate-900 text-slate-400 hover:text-slate-200"
      : "border border-slate-200 bg-white text-slate-400 hover:text-slate-600",
    dropzone: dark
      ? "border-slate-600 bg-slate-900 hover:border-gold-500"
      : "border-gold-200 bg-gold-50 hover:border-gold-400",
    suggestion: dark
      ? "border-slate-700 bg-slate-800 text-slate-200 hover:border-gold-500 hover:bg-slate-700"
      : "border-slate-200 bg-white text-slate-700 hover:border-gold-300 hover:bg-gold-50",
    assistantBubble: dark
      ? "bg-slate-800 border-slate-700 text-slate-100"
      : "bg-white border-slate-200 text-slate-800",
    track: dark ? "bg-slate-700" : "bg-slate-100",
    iconBtn: dark ? "text-slate-300 hover:bg-slate-700" : "text-slate-500 hover:bg-slate-100",
  };
}

const ThemeContext = createContext(makeTheme(false));
const useTheme = () => useContext(ThemeContext);

/* -------------------------------------------------------------------------- */
/*  Perfis e usuários                                                         */
/* -------------------------------------------------------------------------- */

const PERSONAS = {
  tecnico: {
    label: "Técnico",
    icon: Code2,
    instruction: "perfil Técnico: traga detalhe técnico, passos concretos, comandos e termos precisos.",
    badge: "bg-sky-50 text-sky-700 border border-sky-200",
    badgeDark: "bg-sky-900 text-sky-200 border border-sky-800",
  },
  negocio: {
    label: "Negócio",
    icon: Briefcase,
    instruction: "perfil Negócio: foque em processo, impacto e contexto de negócio, evitando jargão técnico.",
    badge: "bg-emerald-50 text-emerald-700 border border-emerald-200",
    badgeDark: "bg-emerald-900 text-emerald-200 border border-emerald-800",
  },
  executivo: {
    label: "Executivo",
    icon: Crown,
    instruction: "perfil Executivo: resposta curta, direta e orientada à decisão, destacando números quando houver.",
    badge: "bg-gold-50 text-gold-700 border border-gold-200",
    badgeDark: "bg-navy-800 text-gold-200 border border-navy-700",
  },
};

const USERS = [
  {
    id: "u-rafael",
    name: "Rafael Lima",
    title: "Tech Lead",
    department: "Engenharia",
    persona: "tecnico",
    initials: "RL",
  },
  {
    id: "u-ana",
    name: "Ana Souza",
    title: "Diretora de Operações",
    department: "Diretoria",
    persona: "executivo",
    initials: "AS",
  },
];

const SOURCE_META = {
  Confluence: { icon: BookText, tint: "bg-sky-50 text-sky-600", tintDark: "bg-sky-900 text-sky-300" },
  SharePoint: { icon: FolderClosed, tint: "bg-blue-50 text-blue-600", tintDark: "bg-blue-900 text-blue-300" },
  "Google Drive": { icon: Cloud, tint: "bg-amber-50 text-amber-600", tintDark: "bg-amber-900 text-amber-300" },
  Teams: { icon: MessagesSquare, tint: "bg-gold-50 text-gold-600", tintDark: "bg-navy-800 text-gold-300" },
  Upload: { icon: FileText, tint: "bg-slate-100 text-slate-600", tintDark: "bg-slate-700 text-slate-300" },
};
const sourceMeta = (s) => SOURCE_META[s] || SOURCE_META.Upload;
const sourceTint = (s, dark) => (dark ? sourceMeta(s).tintDark : sourceMeta(s).tint);

const SOURCE_OPTIONS = ["Upload", "SharePoint", "Google Drive", "Confluence", "Teams"];
const TYPE_OPTIONS = ["Documento", "Política", "Processo", "Runbook", "Transcrição", "FAQ", "Confidencial"];
const CONNECTED_SOURCES = ["SharePoint", "Google Drive", "Confluence", "Teams"];

const INITIAL_DOCS = [
  {
    id: "doc-remoto", title: "Política de Trabalho Remoto", source: "Confluence", type: "Política",
    department: "RH", access: ["tecnico", "negocio", "executivo"], indexed: true,
    path: "Confluence › RH › Trabalho Remoto", url: "https://atlas.confluence.com/rh/trabalho-remoto",
    content: `1. Modelo de trabalho
A Atlas adota o modelo híbrido. Todos os colaboradores devem comparecer ao escritório no mínimo 2 dias por semana, preferencialmente terças e quintas, quando ocorrem as cerimônias de time.

2. Trabalho 100% remoto
É permitido apenas para colaboradores a mais de 100 km de uma unidade, mediante aprovação do gestor direto e registro no RH.

3. Reserva de espaço
A reserva de mesa é feita pelo aplicativo interno Atlas Desk com até 24h de antecedência. Salas de reunião seguem o mesmo fluxo.`,
  },
  {
    id: "doc-reembolso", title: "Processo de Reembolso de Despesas", source: "SharePoint", type: "Processo",
    department: "Financeiro", access: ["tecnico", "negocio", "executivo"], indexed: true,
    path: "SharePoint › Financeiro › Reembolsos", url: "https://atlas.sharepoint.com/financeiro/reembolsos",
    content: `Despesas elegíveis
Viagens, hospedagem, refeições com clientes e material de trabalho.

Como solicitar
Lance a despesa no sistema Concur em até 30 dias, com nota fiscal anexada. Despesas sem nota fiscal não são reembolsáveis.

Alçadas de aprovação
Reembolsos até R$ 500 são aprovados pelo gestor direto; acima disso exigem aprovação do diretor da área.

Pagamento
O crédito ocorre junto à folha do mês seguinte ao da aprovação.`,
  },
  {
    id: "doc-lgpd", title: "Política de Segurança da Informação e LGPD", source: "SharePoint", type: "Política",
    department: "Segurança", access: ["tecnico", "negocio", "executivo"], indexed: true,
    path: "SharePoint › Segurança › LGPD", url: "https://atlas.sharepoint.com/seguranca/lgpd",
    content: `Classificação
Dados pessoais de clientes são classificados como Confidenciais e armazenados apenas em sistemas homologados.

Retenção
O período de retenção de dados pessoais de clientes é de 5 anos após o encerramento do contrato, salvo obrigação legal diversa. Após esse prazo, os dados devem ser anonimizados ou eliminados.

Compartilhamento
O compartilhamento com terceiros exige contrato com cláusula de proteção de dados.

Incidentes
Incidentes de segurança devem ser reportados ao DPO em até 24 horas.`,
  },
  {
    id: "doc-deploy", title: "Runbook de Deploy em Produção", source: "Confluence", type: "Runbook",
    department: "Engenharia", access: ["tecnico"], indexed: true,
    path: "Confluence › Engenharia › Deploy", url: "https://atlas.confluence.com/eng/deploy",
    content: `Pipeline
O deploy em produção é feito via GitHub Actions, disparado por merge na branch main após aprovação de 2 revisores. A promoção segue staging → produção, com testes automatizados e smoke test obrigatórios.

Rollback
Em caso de falha, acione o rollback com "atlas deploy rollback --last" ou reverta o merge. O tempo alvo de recuperação (RTO) é de 15 minutos.

Janelas
Deploys são proibidos às sextas após as 15h e em véspera de feriado.

Observabilidade
O plantão (on-call) valida a saúde dos serviços (latência, erro 5xx, filas) após cada release via dashboard no Grafana.`,
  },
  {
    id: "doc-arch", title: "Arquitetura e Stack da Plataforma", source: "Confluence", type: "Documento",
    department: "Engenharia", access: ["tecnico"], indexed: true,
    path: "Confluence › Engenharia › Arquitetura", url: "https://atlas.confluence.com/eng/arquitetura",
    content: `Visão geral
A plataforma Atlas é composta por microsserviços que se comunicam via gRPC interno e expõem uma API REST no gateway.

Back-end
Serviços em Go (núcleo) e Python (processamento de dados e IA). Mensageria com Kafka. Banco principal PostgreSQL; cache em Redis; busca em OpenSearch.

Front-end
React com TypeScript e design system próprio (Atlas UI). Build e deploy do painel via Vercel.

Infraestrutura
Kubernetes (EKS) na AWS, infraestrutura como código com Terraform, observabilidade com Prometheus e Grafana.`,
  },
  {
    id: "doc-pr", title: "Padrões de Código e Pull Requests", source: "Confluence", type: "Processo",
    department: "Engenharia", access: ["tecnico"], indexed: true,
    path: "Confluence › Engenharia › Padrões", url: "https://atlas.confluence.com/eng/padroes",
    content: `Branches
Trabalhamos em trunk-based: branches curtas a partir de main, com prefixo feat/, fix/ ou chore/.

Pull Requests
Todo PR exige no mínimo 2 aprovações e CI verde (lint, testes unitários e cobertura mínima de 80%). PRs devem ter no máximo 400 linhas alteradas sempre que possível.

Estilo
Formatação automática: gofmt para Go e Prettier + ESLint no front-end. Commits seguem o padrão Conventional Commits.

Segurança
Nenhum segredo em código — use o cofre (Atlas Vault). Dependências são verificadas automaticamente no CI.`,
  },
  {
    id: "doc-metas", title: "Plano de Metas e Receita 2026", source: "Google Drive", type: "Confidencial",
    department: "Diretoria", access: ["executivo"], indexed: true,
    path: "Google Drive › Diretoria › Planejamento", url: "https://drive.atlas.com/diretoria/metas-2026",
    content: `Receita
A meta de receita recorrente anual (ARR) para 2026 é de R$ 48 milhões, crescimento de 35% sobre 2025.

Expansão
Abertura do mercado do México no segundo semestre e contratação de 40 novas posições, sendo 18 em engenharia.

Indicadores
Margem bruta alvo de 72%. Churn líquido de receita abaixo de 4%. Payback de CAC em até 14 meses.`,
  },
  {
    id: "doc-kickoff", title: "Transcrição — Kickoff do Projeto Órion", source: "Teams", type: "Transcrição",
    department: "Produto", access: ["tecnico", "negocio"], indexed: true,
    path: "Teams › Produto › Projeto Órion", url: "https://teams.atlas.com/produto/orion-kickoff",
    content: `[Transcrição da reunião de kickoff]

Mariana (PO): o objetivo do Órion é reduzir o tempo de onboarding de clientes de 6 para 2 semanas.

Rafael (Tech Lead): vamos começar pela automação do provisionamento; estimo 6 semanas para o primeiro entregável.

Mariana: o go-live piloto fica para 15 de setembro, com 3 clientes selecionados.

Carla (Negócios): a meta é validar a redução de tempo antes de escalar para toda a base. Ficou decidido que o Rafael assume a parte técnica e a Carla a relação com os clientes-piloto.`,
  },
];

const SUGGESTIONS_BY_PERSONA = {
  tecnico: [
    "Como faço o rollback de um deploy em produção?",
    "Qual a stack de back-end da plataforma?",
    "Quantas aprovações um Pull Request precisa?",
    "Quantos dias de home office por semana?",
  ],
  negocio: [
    "Como funciona o reembolso de despesas?",
    "Qual o objetivo do Projeto Órion?",
    "Quantos dias de home office por semana?",
    "Como reporto um incidente de segurança?",
  ],
  executivo: [
    "Qual é a meta de receita para 2026?",
    "Qual a margem bruta alvo?",
    "Quando abrimos o mercado do México?",
    "Por quanto tempo retemos dados de clientes?",
  ],
};

const FAKE_GAPS = [
  { id: "g-seed-1", question: "Qual o limite de diária para viagens internacionais?", persona: "negocio", count: 7, seeded: true },
  { id: "g-seed-2", question: "Como solicito acesso ao ambiente de homologação?", persona: "tecnico", count: 5, seeded: true },
  { id: "g-seed-3", question: "Qual é o processo de offboarding de um colaborador?", persona: "negocio", count: 4, seeded: true },
  { id: "g-seed-4", question: "Existe política de horas extras e banco de horas?", persona: "negocio", count: 3, seeded: true },
];

const FAKE_TOP_QUESTIONS = [
  { q: "Quantos dias de home office por semana?", count: 142 },
  { q: "Como funciona o reembolso de despesas?", count: 118 },
  { q: "Qual o procedimento de deploy em produção?", count: 97 },
  { q: "Por quanto tempo retemos dados de clientes?", count: 73 },
  { q: "Qual a stack da plataforma?", count: 51 },
];

const FAKE_TOP_DOCS = [
  { title: "Política de Trabalho Remoto", count: 312, pct: 100 },
  { title: "Processo de Reembolso de Despesas", count: 248, pct: 79 },
  { title: "Runbook de Deploy em Produção", count: 201, pct: 64 },
  { title: "Política de Segurança e LGPD", count: 163, pct: 52 },
  { title: "Arquitetura e Stack da Plataforma", count: 118, pct: 38 },
];

const FAKE_BY_PERSONA = [
  { key: "tecnico", count: 540, pct: 54 },
  { key: "negocio", count: 310, pct: 31 },
  { key: "executivo", count: 150, pct: 15 },
];

const NAV = [
  { key: "chat", label: "Assistente", icon: MessagesSquare },
  { key: "kb", label: "Conhecimento", icon: Database },
  { key: "insights", label: "Insights", icon: Lightbulb },
];

function makeForm(over = {}) {
  return {
    title: "", source: "Upload", type: "Documento", content: "", department: "",
    access: ["tecnico", "negocio", "executivo"], fromGap: null, ...over,
  };
}

function makeFreshChats() {
  const id = "c-" + Date.now();
  return { conversations: [{ id, title: "Novo chat", messages: [] }], activeId: id };
}

/* -------------------------------------------------------------------------- */
/*  App                                                                       */
/* -------------------------------------------------------------------------- */

export default function Arkvidya() {
  const [themeName, setThemeName] = useState("light");
  const dark = themeName === "dark";
  const theme = makeTheme(dark);
  const toggleTheme = () => setThemeName((t) => (t === "dark" ? "light" : "dark"));

  const [currentUser, setCurrentUser] = useState(null);
  const [tab, setTab] = useState("chat");
  const [docs, setDocs] = useState(INITIAL_DOCS);
  // Chats guardados por usuário — cada perfil tem suas próprias conversas
  const [chatStore, setChatStore] = useState({});
  const [toast, setToast] = useState("");

  const uid = currentUser?.id || "_anon";
  const conversations = chatStore[uid]?.conversations ?? [];
  const activeId = chatStore[uid]?.activeId ?? null;
  const setConversations = (updater) =>
    setChatStore((store) => {
      const cur = store[uid]?.conversations ?? [];
      const next = typeof updater === "function" ? updater(cur) : updater;
      return { ...store, [uid]: { ...store[uid], conversations: next } };
    });
  const setActiveId = (id) =>
    setChatStore((store) => ({ ...store, [uid]: { ...store[uid], activeId: id } }));

  const activeConv = conversations.find((c) => c.id === activeId) || conversations[0];
  const messages = activeConv ? activeConv.messages : [];
  const setMessages = (updater) =>
    setConversations((prev) =>
      prev.map((c) =>
        c.id === activeId
          ? { ...c, messages: typeof updater === "function" ? updater(c.messages) : updater }
          : c
      )
    );
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [gaps, setGaps] = useState(FAKE_GAPS);
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState(makeForm());
  const [expandedId, setExpandedId] = useState(null);
  const [feedbacks, setFeedbacks] = useState([]);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [profiles, setProfiles] = useState(() => {
    try { return JSON.parse(localStorage.getItem("arkvidya_profiles") || "{}"); } catch { return {}; }
  });
  const [profileOpen, setProfileOpen] = useState(false);
  const [attachment, setAttachment] = useState(null);
  const [listening, setListening] = useState(false);

  function recordFeedback(entry) {
    setFeedbacks((prev) => [{ ...entry, id: "fb-" + Date.now(), persona }, ...prev]);
    if (entry.msgId) {
      setConversations((prev) =>
        prev.map((c) => ({
          ...c,
          messages: c.messages.map((m) =>
            m.id === entry.msgId ? { ...m, feedback: { rating: entry.rating, comment: entry.comment || "" } } : m
          ),
        }))
      );
    }
  }

  function flash(message) {
    setToast(message);
    setTimeout(() => setToast(""), 2200);
  }

  function saveProfile(updates) {
    setProfiles((prev) => ({ ...prev, [currentUser.id]: { ...prev[currentUser.id], ...updates } }));
    setCurrentUser((u) => ({ ...u, ...updates }));
  }

  function attachChatFile(files) {
    const file = files && files[0];
    if (!file) return;
    const name = file.name;
    const textLike = /\.(txt|md|markdown|csv|json|log|text)$/i.test(name) || (file.type || "").startsWith("text");
    if (textLike) {
      const reader = new FileReader();
      reader.onload = (ev) => setAttachment({ name, content: String(ev.target?.result || "") });
      reader.readAsText(file);
    } else {
      setAttachment({ name, content: "", unsupported: true });
      flash("Apenas arquivos de texto têm o conteúdo lido pela IA");
    }
    if (chatFileRef.current) chatFileRef.current.value = "";
  }

  function stopListening() {
    try { recognitionRef.current?.stop(); } catch { /* ignore */ }
    recognitionRef.current = null;
    setListening(false);
  }
  function toggleMic() {
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SR) return;
    if (listening) { stopListening(); return; }
    const rec = new SR();
    rec.lang = "pt-BR";
    rec.interimResults = true;
    rec.continuous = false;
    speechBaseRef.current = input ? input.trim() + " " : "";
    rec.onresult = (e) => {
      let transcript = "";
      for (let i = 0; i < e.results.length; i++) transcript += e.results[i][0].transcript;
      setInput((speechBaseRef.current + transcript).trimStart());
    };
    rec.onend = () => setListening(false);
    rec.onerror = () => setListening(false);
    recognitionRef.current = rec;
    setListening(true);
    try { rec.start(); } catch { setListening(false); }
  }
  function newChat() {
    const id = "c-" + Date.now();
    setConversations((prev) => [{ id, title: "Novo chat", messages: [] }, ...prev]);
    setActiveId(id);
    setTab("chat");
    setInput("");
  }
  function selectChat(id) {
    setActiveId(id);
    setTab("chat");
  }
  function toggleFavorite(id) {
    setConversations((prev) => prev.map((c) => (c.id === id ? { ...c, favorite: !c.favorite } : c)));
  }
  function deleteChat(id) {
    setChatStore((store) => {
      const cur = store[uid]?.conversations ?? [];
      let next = cur.filter((c) => c.id !== id);
      let nextActive = store[uid]?.activeId;
      if (next.length === 0) {
        const fresh = { id: "c-" + Date.now(), title: "Novo chat", messages: [] };
        next = [fresh];
        nextActive = fresh.id;
      } else if (id === nextActive) {
        nextActive = next[0].id;
      }
      return { ...store, [uid]: { ...store[uid], conversations: next, activeId: nextActive } };
    });
  }
  function exportConversation() {
    if (!messages.length) return;
    const body = messages
      .map((m) =>
        m.role === "user"
          ? `## Você\n${m.text}`
          : `## ARKVIDYA\n${m.answer}${
              m.sources?.length
                ? "\n\nFontes: " + m.sources.map((s) => docById(s.id)?.title).filter(Boolean).join("; ")
                : ""
            }`
      )
      .join("\n\n");
    const md = `# ${activeConv.title}\nARKVIDYA · ${currentUser?.name || ""}\n\n${body}\n`;
    try {
      const blob = new Blob([md], { type: "text/markdown;charset=utf-8" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `${activeConv.title || "conversa"}.md`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
      flash("Conversa exportada (.md)");
    } catch {
      flash("Não foi possível exportar");
    }
  }
  async function shareConversation() {
    if (!messages.length) return;
    const link = `https://arkvidya.atlas.app/c/${activeConv.id.replace(/[^a-z0-9]/gi, "").slice(-10)}`;
    try {
      if (navigator.share) {
        await navigator.share({ title: activeConv.title, text: "Conversa na ARKVIDYA", url: link });
        flash("Conversa compartilhada");
      } else {
        await navigator.clipboard.writeText(link);
        flash("Link de compartilhamento copiado");
      }
    } catch {
      flash("Compartilhamento cancelado");
    }
  }

  const scrollRef = useRef(null);
  const fileRef = useRef(null);
  const chatFileRef = useRef(null);
  const recognitionRef = useRef(null);
  const speechBaseRef = useRef("");

  const persona = currentUser?.persona;
  const aiName = currentUser?.aiName || currentUser?.name || "";
  const speechSupported = typeof window !== "undefined" && !!(window.SpeechRecognition || window.webkitSpeechRecognition);
  const accessibleDocs = docs.filter((d) => d.indexed && persona && d.access.includes(persona));
  const docById = (id) => docs.find((d) => d.id === id);
  const formValid = form.title.trim() && form.content.trim() && form.access.length > 0;

  useEffect(() => {
    if (tab === "chat" && scrollRef.current) scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
  }, [messages, loading, tab]);

  useEffect(() => {
    try { localStorage.setItem("arkvidya_profiles", JSON.stringify(profiles)); } catch { /* quota/indisponível — ignora */ }
  }, [profiles]);

  async function send(question) {
    const att = attachment;
    let q = (question ?? input).trim();
    if ((!q && !att) || loading) return;
    if (!q && att) q = `Analise o arquivo "${att.name}".`;
    stopListening();
    setConversations((prev) =>
      prev.map((c) => {
        if (c.id !== activeId) return c;
        const title = c.messages.length === 0 ? q.slice(0, 40) + (q.length > 40 ? "…" : "") : c.title;
        return { ...c, title, messages: [...c.messages, { id: Date.now(), role: "user", text: q, attachment: att ? { name: att.name } : undefined }] };
      })
    );
    setInput("");
    setAttachment(null);
    setLoading(true);

    const docsBlock = accessibleDocs.length
      ? accessibleDocs.map((d) => `# ${d.id} — "${d.title}" (fonte: ${d.source})\n${d.content}`).join("\n\n")
      : "(nenhum documento disponível para este perfil)";

    const system = `Você é a ARKVIDYA, o assistente de conhecimento corporativo da empresa Atlas.
Responda à pergunta do colaborador usando EXCLUSIVAMENTE os documentos abaixo — a base à qual ESTE usuário tem acesso.

Regras:
- Baseie-se apenas no conteúdo dos documentos. Nunca invente informação que não esteja neles.
- Se a resposta não estiver nos documentos disponíveis, defina "found": false e explique gentilmente que não há essa informação na base acessível a este perfil.
- Sempre cite o(s) documento(s) usados e inclua o TRECHO EXATO (copiado literalmente do documento) que sustenta a resposta.
- Adapte a profundidade e o tom ao ${PERSONAS[persona].instruction}
- O nome do colaborador é "${aiName}". Trate-o pelo nome quando soar natural, sem repetir a cada frase.
- Responda em português do Brasil. Seja direto ao ponto.

DOCUMENTOS DISPONÍVEIS PARA ESTE USUÁRIO:
${docsBlock}

Responda APENAS com um objeto JSON válido, sem markdown e sem crases, exatamente neste formato:
{"found": true, "answer": "sua resposta adaptada ao perfil", "sources": [{"id": "id-do-documento", "quote": "trecho exato copiado do documento"}]}`;

    const fullQ = att?.content
      ? `${q}\n\n--- Conteúdo do arquivo anexado "${att.name}" ---\n${att.content}`
      : q;

    const apiMessages = [];
    for (const m of messages) {
      if (m.role === "user") apiMessages.push({ role: "user", content: m.text });
      else if (m.answer) apiMessages.push({ role: "assistant", content: m.answer });
    }
    apiMessages.push({ role: "user", content: fullQ });

    try {
      const r = await askArkvidya({ system, messages: apiMessages, docs: accessibleDocs, question: fullQ });
      const reply = {
        id: Date.now() + 1, role: "assistant",
        answer: r.answer || "Não consegui formular uma resposta agora.",
        found: r.found !== false, sources: Array.isArray(r.sources) ? r.sources : [],
      };
      setMessages((prev) => [...prev, reply]);

      if (reply.found === false) {
        setGaps((prev) =>
          prev.some((g) => g.question.trim().toLowerCase() === q.toLowerCase())
            ? prev
            : [{ id: "g-" + Date.now(), question: q, persona, count: 1 }, ...prev]
        );
      }
    } catch {
      setMessages((prev) => [
        ...prev,
        { id: Date.now() + 1, role: "assistant", error: true, answer: "Não consegui consultar a base agora. Verifique a conexão e tente novamente." },
      ]);
    } finally {
      setLoading(false);
    }
  }

  function handleFiles(files) {
    const file = files && files[0];
    if (!file) return;
    const name = file.name.replace(/\.[^.]+$/, "");
    const textLike = /\.(txt|md|markdown|csv|json|log|text)$/i.test(file.name) || (file.type || "").startsWith("text");
    if (textLike) {
      const reader = new FileReader();
      reader.onload = (ev) => setForm((prev) => ({ ...prev, title: prev.title || name, content: String(ev.target?.result || "") }));
      reader.readAsText(file);
    } else {
      setForm((prev) => ({
        ...prev, title: prev.title || name,
        content: prev.content || `(Cole aqui o conteúdo de "${file.name}". Nesta demonstração, apenas arquivos de texto têm o conteúdo extraído automaticamente.)`,
      }));
    }
  }

  function openModal(prefill) {
    setForm(prefill || makeForm());
    setModalOpen(true);
  }
  function addDoc() {
    if (!formValid) return;
    const id = "doc-" + Date.now();
    const newDoc = {
      id, title: form.title.trim(), source: form.source, type: form.type, content: form.content.trim(),
      department: form.department.trim(), access: [...form.access], indexed: false, addedByUser: true,
      path: `${form.source} › ${form.department.trim() || "Geral"} › ${form.title.trim()}`, url: "",
    };
    setDocs((prev) => [newDoc, ...prev]);
    if (form.fromGap) setGaps((prev) => prev.filter((g) => g.id !== form.fromGap));
    setForm(makeForm());
    setModalOpen(false);
    setExpandedId(id);
    setTimeout(() => setDocs((prev) => prev.map((d) => (d.id === id ? { ...d, indexed: true } : d))), 1500);
  }
  function deleteDoc(id) { setDocs((prev) => prev.filter((d) => d.id !== id)); }
  function toggleFormAccess(key) {
    setForm((prev) => ({
      ...prev,
      access: prev.access.includes(key) ? prev.access.filter((k) => k !== key) : [...prev.access, key],
    }));
  }
  function createFromGap(gap) {
    setTab("kb");
    openModal(makeForm({ title: gap.question, fromGap: gap.id }));
  }

  function openDoc(doc) {
    try {
      const body = doc.content.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/\n/g, "<br>");
      const html = `<!doctype html><meta charset="utf-8"><title>${doc.title}</title><style>body{font-family:system-ui,Segoe UI,sans-serif;max-width:720px;margin:40px auto;padding:0 24px;color:#0f172a;line-height:1.7}small{color:#64748b}h1{font-size:22px;margin:6px 0 16px}hr{border:none;border-top:1px solid #e2e8f0;margin:0 0 20px}</style><small>${doc.path}</small><h1>${doc.title}</h1><hr><div>${body}</div>`;
      const blob = new Blob([html], { type: "text/html" });
      window.open(URL.createObjectURL(blob), "_blank");
    } catch { /* sandbox pode bloquear popup */ }
  }

  const indexedCount = docs.filter((d) => d.indexed).length;
  const questionsAsked = conversations.reduce((n, c) => n + c.messages.filter((m) => m.role === "user").length, 0);

  function login(u) {
    setChatStore((store) => (store[u.id] ? store : { ...store, [u.id]: makeFreshChats() }));
    setCurrentUser({ ...u, ...(profiles[u.id] || {}) });
    setTab("chat");
  }

  if (!currentUser) {
    return <LoginScreen theme={theme} onToggle={toggleTheme} onLogin={login} />;
  }

  return (
    <ThemeContext.Provider value={theme}>
      <div className={`flex h-screen flex-col overflow-hidden ${theme.page} ${dark ? "dark" : ""}`}>
        {/* Top bar */}
        <header className={`flex shrink-0 flex-wrap items-center justify-between gap-y-2 border-b px-4 py-2.5 sm:px-6 ${theme.bar}`}>
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-navy-700 text-white shadow-sm">
                <Brain className="h-5 w-5" />
              </div>
              <div className="leading-tight">
                <span className="text-base font-bold tracking-tight">
                  <span className={theme.heading}>ARK</span><span className="text-gold-500">VIDYA</span>
                </span>
                <span className={`block text-xs ${theme.muted}`}>conhecimento corporativo</span>
              </div>
            </div>

            <nav className={`flex items-center gap-1 rounded-lg p-1 ${theme.navTrack}`}>
              {NAV.map((n) => {
                const active = tab === n.key;
                const Icon = n.icon;
                return (
                  <button
                    key={n.key}
                    onClick={() => setTab(n.key)}
                    className={`flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-sm font-medium transition ${active ? theme.navActive + " shadow-sm" : theme.navIdle}`}
                  >
                    <Icon className="h-4 w-4" />
                    <span className="hidden sm:inline">{n.label}</span>
                    {n.key === "insights" && gaps.length > 0 && (
                      <span className="ml-0.5 inline-flex h-4 items-center justify-center rounded-full bg-amber-500 px-1.5 text-xs font-semibold text-white">
                        {gaps.length}
                      </span>
                    )}
                  </button>
                );
              })}
            </nav>
          </div>

          <div className="flex items-center gap-2">
            <PersonaTag persona={persona} />
            <div className="relative">
              <button
                onClick={() => setUserMenuOpen((v) => !v)}
                className={`flex items-center gap-2 rounded-lg px-1.5 py-1 transition ${theme.hover}`}
                title="Seu perfil"
              >
                <div className="hidden text-right leading-tight lg:block">
                  <div className={`text-xs font-semibold ${theme.bodyStrong}`}>{currentUser.name}</div>
                  <div className={`text-xs ${theme.faint}`}>{currentUser.title}</div>
                </div>
                <Avatar className="h-8 w-8">
                  {currentUser.avatar ? (
                    <AvatarImage src={currentUser.avatar} />
                  ) : (
                    <AvatarFallback className="bg-navy-700 text-xs font-semibold text-white">{currentUser.initials}</AvatarFallback>
                  )}
                </Avatar>
                <ChevronDown className={`h-3.5 w-3.5 transition ${theme.faint} ${userMenuOpen ? "rotate-180" : ""}`} />
              </button>
              {userMenuOpen && (
                <UserMenu
                  user={currentUser} persona={persona}
                  visible={accessibleDocs.length} indexed={indexedCount}
                  conversations={conversations.length} questions={questionsAsked} feedbacks={feedbacks.length}
                  onClose={() => setUserMenuOpen(false)}
                  onEdit={() => { setUserMenuOpen(false); setProfileOpen(true); }}
                  onLogout={() => { setUserMenuOpen(false); setCurrentUser(null); }}
                />
              )}
            </div>
            <button onClick={toggleTheme} title="Modo claro/escuro" className={`rounded-md p-2 transition ${theme.iconBtn}`}>
              {dark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </button>
          </div>
        </header>

        {/* Content */}
        <div className="flex min-h-0 flex-1 flex-col">
          {/* CHAT */}
          {tab === "chat" && (
            <div className="flex min-h-0 flex-1">
              <ChatSidebar
                conversations={conversations} activeId={activeId}
                onSelect={selectChat} onNew={newChat} onDelete={deleteChat} onToggleFavorite={toggleFavorite}
              />
              <div className="flex min-h-0 flex-1 flex-col">
                <div className={`flex shrink-0 items-center gap-2 border-b px-4 py-2 sm:px-6 ${theme.bar}`}>
                  <button onClick={newChat} title="Novo chat" className={`inline-flex items-center gap-1.5 rounded-md border px-2 py-1.5 text-xs font-medium transition md:hidden ${theme.card} ${theme.hover} ${theme.body}`}>
                    <MessageSquarePlus className="h-3.5 w-3.5" /> Novo
                  </button>
                  <span className={`min-w-0 flex-1 truncate text-sm font-semibold ${theme.bodyStrong}`}>{activeConv.title}</span>
                  <button onClick={() => toggleFavorite(activeConv.id)} title={activeConv.favorite ? "Desafixar conversa" : "Favoritar conversa"} className={`inline-flex items-center gap-1.5 rounded-md border px-2 py-1.5 text-xs font-medium transition ${theme.card} ${theme.hover} ${activeConv.favorite ? "text-amber-500" : theme.body}`}>
                    <Star className={`h-3.5 w-3.5 ${activeConv.favorite ? "fill-amber-400 text-amber-400" : ""}`} />
                  </button>
                  <button onClick={exportConversation} disabled={!messages.length} title="Exportar conversa (.md)" className={`inline-flex items-center gap-1.5 rounded-md border px-2 py-1.5 text-xs font-medium transition disabled:opacity-50 ${theme.card} ${theme.hover} ${theme.body}`}>
                    <FileDown className="h-3.5 w-3.5" /> <span className="hidden sm:inline">Exportar</span>
                  </button>
                  <button onClick={shareConversation} disabled={!messages.length} title="Compartilhar conversa" className={`inline-flex items-center gap-1.5 rounded-md border px-2 py-1.5 text-xs font-medium transition disabled:opacity-50 ${theme.card} ${theme.hover} ${theme.body}`}>
                    <Share2 className="h-3.5 w-3.5" /> <span className="hidden sm:inline">Compartilhar</span>
                  </button>
                </div>
                <div ref={scrollRef} className="min-h-0 flex-1 overflow-y-auto">
                  <div className="mx-auto w-full max-w-3xl px-4 py-6 sm:px-6">
                    {messages.length === 0 ? (
                      <ChatEmpty user={currentUser} count={accessibleDocs.length} onPick={(q) => send(q)} onManage={() => setTab("kb")} disabled={loading} />
                    ) : (
                      <div className="space-y-6">
                        {messages.map((m) =>
                          m.role === "user" ? <UserBubble key={m.id} text={m.text} attachment={m.attachment} /> : <AssistantBubble key={m.id} msg={m} docById={docById} onFeedback={recordFeedback} />
                        )}
                        {loading && <Thinking />}
                      </div>
                    )}
                  </div>
                </div>

              <div className={`shrink-0 border-t px-4 py-3 sm:px-6 ${theme.bar}`}>
                {attachment && (
                  <div className="mx-auto mb-2 flex w-full max-w-3xl">
                    <div className={`inline-flex max-w-full items-center gap-2 rounded-lg border px-2.5 py-1.5 text-xs ${theme.card} ${theme.body}`}>
                      <FileText className="h-3.5 w-3.5 shrink-0 text-gold-600" />
                      <span className="truncate">{attachment.name}</span>
                      {attachment.unsupported && <span className={theme.faint}>(não lido)</span>}
                      <button onClick={() => setAttachment(null)} className={`shrink-0 rounded p-0.5 ${theme.faint} hover:text-rose-500`} title="Remover anexo">
                        <X className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                )}
                <div className="mx-auto flex w-full max-w-3xl items-center gap-2">
                  <input ref={chatFileRef} type="file" accept=".txt,.md,.markdown,.csv,.json,.log,text/*" className="hidden" onChange={(e) => attachChatFile(e.target.files)} />
                  <button onClick={() => chatFileRef.current?.click()} disabled={loading} title="Anexar arquivo para a IA" className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-md border transition disabled:opacity-50 ${theme.card} ${theme.hover} ${theme.body}`}>
                    <Paperclip className="h-4 w-4" />
                  </button>
                  {speechSupported && (
                    <button
                      onClick={toggleMic}
                      disabled={loading}
                      title={listening ? "Parar de ouvir" : "Falar em vez de digitar"}
                      className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-md border transition disabled:opacity-50 ${listening ? "border-rose-300 bg-rose-500 text-white" : `${theme.card} ${theme.hover} ${theme.body}`}`}
                    >
                      {listening ? <Square className="h-4 w-4 animate-pulse" /> : <Mic className="h-4 w-4" />}
                    </button>
                  )}
                  <Input
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); send(); } }}
                    placeholder={listening ? "Ouvindo… fale agora" : `Pergunte algo como ${PERSONAS[persona].label}…`}
                    className={`h-11 ${theme.input}`}
                    disabled={loading}
                  />
                  <Button onClick={() => send()} disabled={loading || (!input.trim() && !attachment)} className="h-11 bg-navy-700 px-4 hover:bg-navy-800">
                    {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
                  </Button>
                </div>
                <div className={`mx-auto mt-2 flex w-full max-w-3xl items-center gap-1.5 text-xs ${theme.faint}`}>
                  <ShieldCheck className="h-3 w-3" />
                  Respostas limitadas às fontes que {currentUser.name.split(" ")[0]} pode acessar.
                </div>
              </div>
              </div>
            </div>
          )}

          {/* CONHECIMENTO */}
          {tab === "kb" && (
            <div className="min-h-0 flex-1 overflow-y-auto">
              <div className="mx-auto w-full max-w-3xl px-4 py-6 sm:px-6">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2">
                      <Building2 className={`h-4 w-4 ${theme.faint}`} />
                      <h2 className={`text-lg font-bold tracking-tight ${theme.heading}`}>Base de conhecimento</h2>
                    </div>
                    <p className={`mt-1 text-sm ${theme.muted}`}>
                      {indexedCount} fontes indexadas · {accessibleDocs.length} visíveis para {currentUser.name.split(" ")[0]}
                    </p>
                  </div>
                  <Button onClick={() => openModal()} className="h-9 shrink-0 bg-navy-700 px-3 hover:bg-navy-800">
                    <Plus className="mr-1 h-4 w-4" /> Adicionar
                  </Button>
                </div>

                <div className="mt-3 flex flex-wrap items-center gap-2">
                  <span className={`text-xs ${theme.faint}`}>Origens conectadas:</span>
                  {CONNECTED_SOURCES.map((s) => (
                    <span key={s} className={`flex items-center gap-1.5 rounded-full border px-2 py-0.5 text-xs ${theme.card} ${theme.muted}`}>
                      <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />{s}
                    </span>
                  ))}
                </div>

                <div className="mt-5 space-y-2.5">
                  {docs.map((doc) => (
                    <DocCard
                      key={doc.id} doc={doc} user={currentUser}
                      expanded={expandedId === doc.id}
                      onToggle={(id) => setExpandedId((p) => (p === id ? null : id))}
                      onDelete={deleteDoc} onOpen={openDoc}
                    />
                  ))}
                  {docs.length === 0 && (
                    <div className={`rounded-xl border border-dashed px-4 py-10 text-center text-sm ${theme.card} ${theme.faint}`}>
                      Nenhum documento na base. Adicione o primeiro.
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* INSIGHTS */}
          {tab === "insights" && (
            <InsightsView gaps={gaps} indexedCount={indexedCount} onDocument={createFromGap} onDismiss={(id) => setGaps((p) => p.filter((g) => g.id !== id))} />
          )}
        </div>

        {modalOpen && (
          <AddDocModal
            form={form} setForm={setForm} fileRef={fileRef} handleFiles={handleFiles}
            toggleFormAccess={toggleFormAccess} formValid={formValid}
            onClose={() => { setModalOpen(false); setForm(makeForm()); }} onSubmit={addDoc}
          />
        )}

        {profileOpen && (
          <ProfileModal user={currentUser} onSave={saveProfile} onClose={() => setProfileOpen(false)} />
        )}

        {toast && (
          <div className="pointer-events-none fixed inset-x-0 bottom-6 z-[60] flex justify-center px-4">
            <div className="flex items-center gap-2 rounded-full bg-slate-900 px-4 py-2 text-sm font-medium text-white shadow-lg">
              <CheckCircle2 className="h-4 w-4 text-emerald-400" /> {toast}
            </div>
          </div>
        )}
      </div>
    </ThemeContext.Provider>
  );
}

/* ----------------------------- Chats -------------------------------------- */

function ChatSidebar({ conversations, activeId, onSelect, onNew, onDelete, onToggleFavorite }) {
  const theme = useTheme();
  const ordered = conversations
    .map((c, i) => ({ c, i }))
    .sort((a, b) => Number(!!b.c.favorite) - Number(!!a.c.favorite) || a.i - b.i)
    .map((x) => x.c);
  return (
    <aside className={`hidden w-60 shrink-0 flex-col border-r md:flex ${theme.bar}`}>
      <div className="p-3">
        <button onClick={onNew} className="flex w-full items-center justify-center gap-1.5 rounded-lg bg-navy-700 px-3 py-2 text-sm font-medium text-white transition hover:bg-navy-800">
          <MessageSquarePlus className="h-4 w-4" /> Novo chat
        </button>
      </div>
      <div className={`px-3 pb-1 text-xs font-medium ${theme.faint}`}>Conversas</div>
      <div className="min-h-0 flex-1 space-y-1 overflow-y-auto px-2 pb-3">
        {ordered.map((c) => {
          const active = c.id === activeId;
          return (
            <div
              key={c.id}
              onClick={() => onSelect(c.id)}
              className={`group flex cursor-pointer items-center gap-1.5 rounded-lg px-2.5 py-2 text-sm transition ${active ? theme.navActive + " font-medium shadow-sm" : `${theme.body} ${theme.hover}`}`}
            >
              {c.favorite ? (
                <Star className="h-3.5 w-3.5 shrink-0 fill-amber-400 text-amber-400" />
              ) : (
                <MessageSquare className="h-3.5 w-3.5 shrink-0 opacity-70" />
              )}
              <span className="min-w-0 flex-1 truncate">{c.title}</span>
              <button
                onClick={(e) => { e.stopPropagation(); onToggleFavorite(c.id); }}
                title={c.favorite ? "Desafixar conversa" : "Favoritar conversa"}
                className={`shrink-0 rounded p-0.5 transition ${c.favorite ? "text-amber-400 opacity-100" : `opacity-0 group-hover:opacity-100 ${theme.faint} hover:text-amber-400`}`}
              >
                <Star className={`h-3.5 w-3.5 ${c.favorite ? "fill-amber-400" : ""}`} />
              </button>
              <button
                onClick={(e) => { e.stopPropagation(); onDelete(c.id); }}
                title="Excluir conversa"
                className={`shrink-0 rounded p-0.5 opacity-0 transition group-hover:opacity-100 ${theme.faint} hover:text-rose-500`}
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </div>
          );
        })}
      </div>
    </aside>
  );
}

function UserMenu({ user, persona, visible, indexed, conversations, questions, feedbacks, onClose, onEdit, onLogout }) {
  const theme = useTheme();
  const p = PERSONAS[persona];
  const Icon = p.icon;
  const restricted = Math.max(0, indexed - visible);
  const pct = indexed ? Math.round((visible / indexed) * 100) : 0;
  return (
    <>
      <button className="fixed inset-0 z-40 cursor-default" onClick={onClose} aria-hidden tabIndex={-1} />
      <div className={`absolute right-0 z-50 mt-2 w-72 overflow-hidden rounded-xl border shadow-xl ${theme.card}`}>
        <div className="flex items-center gap-3 p-4">
          <Avatar className="h-10 w-10">
            {user.avatar ? (
              <AvatarImage src={user.avatar} />
            ) : (
              <AvatarFallback className="bg-navy-700 text-sm font-semibold text-white">{user.initials}</AvatarFallback>
            )}
          </Avatar>
          <div className="min-w-0 flex-1">
            <div className={`truncate text-sm font-semibold ${theme.bodyStrong}`}>{user.name}</div>
            <div className={`truncate text-xs ${theme.faint}`}>{user.title} · {user.department}</div>
            {user.aiName && <div className={`truncate text-xs ${theme.faint}`}>A IA te chama de <span className="font-medium text-gold-600">{user.aiName}</span></div>}
          </div>
          <button onClick={onEdit} title="Editar perfil" className={`shrink-0 rounded-md p-1.5 transition ${theme.iconBtn}`}>
            <Pencil className="h-3.5 w-3.5" />
          </button>
        </div>

        <div className={`border-t px-4 py-3 ${theme.borderSoft}`}>
          <div className={`mb-2 flex items-center gap-1.5 text-xs font-medium ${theme.muted}`}>
            <ShieldCheck className="h-3.5 w-3.5" /> Seu acesso à base
          </div>
          <div className="mb-2 flex items-center gap-2">
            <span className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-medium ${theme.dark ? p.badgeDark : p.badge}`}>
              <Icon className="h-3 w-3" />{p.label}
            </span>
            <span className={`text-xs ${theme.faint}`}>{visible} de {indexed} fontes</span>
          </div>
          <div className={`mb-2 h-1.5 w-full overflow-hidden rounded-full ${theme.inset}`}>
            <div className="h-full rounded-full bg-gold-500" style={{ width: `${pct}%` }} />
          </div>
          <div className={`flex items-center justify-between text-xs ${theme.faint}`}>
            <span className="inline-flex items-center gap-1"><CheckCircle2 className="h-3 w-3 text-emerald-500" /> {visible} visíveis</span>
            <span className="inline-flex items-center gap-1"><Lock className="h-3 w-3" /> {restricted} restritas</span>
          </div>
        </div>

        <div className={`grid grid-cols-3 gap-px border-t ${theme.borderSoft}`}>
          <MenuStat icon={MessageSquare} value={conversations} label="conversas" />
          <MenuStat icon={HelpCircle} value={questions} label="perguntas" />
          <MenuStat icon={ThumbsUp} value={feedbacks} label="feedbacks" />
        </div>

        <div className={`border-t p-1.5 ${theme.borderSoft}`}>
          <button onClick={onLogout} className={`flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-sm font-medium transition ${theme.body} ${theme.hover}`}>
            <LogOut className="h-4 w-4" /> Trocar usuário
          </button>
        </div>
      </div>
    </>
  );
}

function MenuStat({ icon: Icon, value, label }) {
  const theme = useTheme();
  return (
    <div className="flex flex-col items-center gap-0.5 py-3">
      <Icon className={`h-3.5 w-3.5 ${theme.faint}`} />
      <span className={`text-sm font-bold ${theme.heading}`}>{value}</span>
      <span className={`text-[11px] ${theme.faint}`}>{label}</span>
    </div>
  );
}

function ProfileModal({ user, onSave, onClose }) {
  const theme = useTheme();
  const [name, setName] = useState(user.name || "");
  const [aiName, setAiName] = useState(user.aiName || (user.name || "").split(" ")[0] || "");
  const [avatar, setAvatar] = useState(user.avatar || "");
  const photoRef = useRef(null);

  function pickPhoto(files) {
    const file = files && files[0];
    if (!file || !(file.type || "").startsWith("image")) return;
    const reader = new FileReader();
    reader.onload = (ev) => setAvatar(String(ev.target?.result || ""));
    reader.readAsDataURL(file);
  }
  function save() {
    const finalName = name.trim() || user.name;
    const initials = finalName.split(/\s+/).slice(0, 2).map((w) => w[0]?.toUpperCase() || "").join("") || user.initials;
    onSave({ name: finalName, aiName: aiName.trim() || finalName.split(" ")[0], avatar: avatar || undefined, initials });
    onClose();
  }

  return (
    <div className="fixed inset-0 z-[55] flex items-center justify-center p-4" style={{ backgroundColor: "rgba(2,6,23,0.6)" }} onClick={onClose}>
      <div className={`w-full max-w-md overflow-hidden rounded-2xl border shadow-xl ${theme.card}`} onClick={(e) => e.stopPropagation()}>
        <div className={`flex items-center justify-between border-b px-4 py-3 ${theme.borderSoft}`}>
          <h3 className={`text-sm font-semibold ${theme.heading}`}>Editar perfil</h3>
          <button onClick={onClose} className={`rounded-md p-1.5 transition ${theme.iconBtn}`}><X className="h-4 w-4" /></button>
        </div>
        <div className="space-y-4 p-4">
          <div className="flex items-center gap-4">
            <div className="relative">
              <Avatar className="h-16 w-16">
                {avatar ? <AvatarImage src={avatar} /> : <AvatarFallback className="bg-navy-700 text-lg font-semibold text-white">{user.initials}</AvatarFallback>}
              </Avatar>
              <button onClick={() => photoRef.current?.click()} title="Alterar foto" className="absolute -bottom-1 -right-1 flex h-7 w-7 items-center justify-center rounded-full bg-navy-700 text-white shadow ring-2 ring-white hover:bg-navy-800">
                <Camera className="h-3.5 w-3.5" />
              </button>
              <input ref={photoRef} type="file" accept="image/*" className="hidden" onChange={(e) => pickPhoto(e.target.files)} />
            </div>
            <div className="text-sm">
              <button onClick={() => photoRef.current?.click()} className="font-medium text-gold-600 hover:underline">Alterar foto</button>
              {avatar && (
                <>
                  <span className={`mx-2 ${theme.faint}`}>·</span>
                  <button onClick={() => setAvatar("")} className={`${theme.faint} hover:text-rose-500`}>Remover</button>
                </>
              )}
            </div>
          </div>

          <div>
            <label className={`mb-1 block text-xs font-medium ${theme.muted}`}>Nome exibido</label>
            <Input value={name} onChange={(e) => setName(e.target.value)} placeholder="Seu nome" className={theme.input} />
          </div>
          <div>
            <label className={`mb-1 block text-xs font-medium ${theme.muted}`}>Como a IA deve te chamar</label>
            <Input value={aiName} onChange={(e) => setAiName(e.target.value)} placeholder="Ex.: Rafael, Rafa, Dr. Lima…" className={theme.input} />
            <p className={`mt-1 text-xs ${theme.faint}`}>A ARKVIDYA vai te tratar por esse nome nas respostas.</p>
          </div>
        </div>
        <div className={`flex justify-end gap-2 border-t px-4 py-3 ${theme.borderSoft}`}>
          <button onClick={onClose} className={`h-9 rounded-md px-4 text-sm font-medium transition ${theme.body} ${theme.hover}`}>Cancelar</button>
          <Button onClick={save} className="h-9 bg-navy-700 px-4 hover:bg-navy-800">Salvar</Button>
        </div>
      </div>
    </div>
  );
}

/* ----------------------------- Login -------------------------------------- */

/* Marcas (fictícias, apenas visual) para o login social */
function TeamsMark(props) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" {...props}>
      <path d="M20.6 9.2h-4.1V7.8a2.6 2.6 0 1 0-1.6 0v1.4H8.5v8.1a4.2 4.2 0 0 0 4.2 4.2h.8a4.2 4.2 0 0 0 4.2-4.2v-.5h2.9c.8 0 1.4-.6 1.4-1.4v-4.8c0-.8-.6-1.4-1.4-1.4Zm-5.7-3.8a1.4 1.4 0 1 1 2.8 0 1.4 1.4 0 0 1-2.8 0ZM7.4 8.6a2.4 2.4 0 1 0 0-4.8 2.4 2.4 0 0 0 0 4.8Zm1.1 1.2H3.3c-.7 0-1.3.6-1.3 1.3v4.4a3.7 3.7 0 0 0 3.7 3.7c.4 0 .9-.1 1.3-.2v-1.2a5.4 5.4 0 0 1-.5-2.3V9.8Z" />
    </svg>
  );
}
function OutlookMark(props) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" {...props}>
      <path d="M13 4.5 22 6v12l-9 1.5V4.5Zm1.6 4.2v6.6l5-.4V9.1l-5-.4ZM2 6.6 12 5v14L2 17.4V6.6Zm5 3.1c-1.7 0-2.8 1.4-2.8 3.3s1.1 3.3 2.8 3.3 2.8-1.4 2.8-3.3S8.7 9.7 7 9.7Zm0 1.6c.8 0 1.2.8 1.2 1.7s-.4 1.7-1.2 1.7-1.2-.8-1.2-1.7.4-1.7 1.2-1.7Z" />
    </svg>
  );
}
function GoogleMark(props) {
  return (
    <svg viewBox="0 0 24 24" {...props}>
      <path fill="#4285F4" d="M21.6 12.2c0-.6-.1-1.2-.2-1.8H12v3.5h5.4a4.6 4.6 0 0 1-2 3v2.5h3.2c1.9-1.7 3-4.3 3-7.2Z" />
      <path fill="#34A853" d="M12 22c2.7 0 4.9-.9 6.6-2.4l-3.2-2.5c-.9.6-2 .9-3.4.9-2.6 0-4.8-1.7-5.6-4.1H3.1v2.6A10 10 0 0 0 12 22Z" />
      <path fill="#FBBC05" d="M6.4 13.9a6 6 0 0 1 0-3.8V7.5H3.1a10 10 0 0 0 0 9l3.3-2.6Z" />
      <path fill="#EA4335" d="M12 6c1.5 0 2.8.5 3.8 1.5l2.8-2.8A10 10 0 0 0 3.1 7.5l3.3 2.6C7.2 7.7 9.4 6 12 6Z" />
    </svg>
  );
}

const SSO_PROVIDERS = [
  { key: "teams", label: "Teams", Mark: TeamsMark, className: "text-[#5059C9]" },
  { key: "outlook", label: "Outlook", Mark: OutlookMark, className: "text-[#0A66C2]" },
  { key: "google", label: "Google", Mark: GoogleMark, className: "" },
];

function LoginScreen({ theme, onToggle, onLogin }) {
  const [ssoLoading, setSsoLoading] = useState(null);

  function signInWith(provider) {
    if (ssoLoading) return;
    setSsoLoading(provider);
    // SSO fictício — simula a autenticação e entra com o primeiro perfil de demonstração
    setTimeout(() => {
      setSsoLoading(null);
      onLogin(USERS[0]);
    }, 1200);
  }

  return (
    <div className={`relative flex h-screen items-center justify-center px-4 ${theme.page}`}>
      <button onClick={onToggle} title="Modo claro/escuro" className={`absolute right-4 top-4 rounded-md p-2 transition ${theme.iconBtn}`}>
        {theme.dark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
      </button>

      <div className={`w-full max-w-md rounded-2xl border p-6 shadow-sm ${theme.card}`}>
        <div className="mb-6 flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-navy-700 text-white shadow-sm">
            <Brain className="h-6 w-6" />
          </div>
          <div className="leading-tight">
            <div className="text-lg font-bold tracking-tight">
              <span className={theme.heading}>ARK</span><span className="text-gold-500">VIDYA</span>
            </div>
            <div className={`text-xs ${theme.muted}`}>conhecimento corporativo · Atlas</div>
          </div>
        </div>

        <h1 className={`text-base font-semibold ${theme.heading}`}>Entrar na sua conta</h1>
        <p className={`mt-1 text-sm ${theme.muted}`}>Use sua conta corporativa ou selecione um perfil de demonstração.</p>

        <div className="mt-5 grid grid-cols-3 gap-2">
          {SSO_PROVIDERS.map(({ key, label, Mark, className }) => {
            const loading = ssoLoading === key;
            return (
              <button
                key={key}
                onClick={() => signInWith(key)}
                disabled={!!ssoLoading}
                title={`Entrar com ${label}`}
                className={`flex flex-col items-center justify-center gap-1.5 rounded-xl border px-2 py-3 transition disabled:opacity-60 ${theme.card} ${theme.hover}`}
              >
                {loading ? (
                  <Loader2 className={`h-5 w-5 animate-spin ${theme.faint}`} />
                ) : (
                  <Mark className={`h-5 w-5 ${className}`} />
                )}
                <span className={`text-xs font-medium ${theme.body}`}>{label}</span>
              </button>
            );
          })}
        </div>

        <div className="my-5 flex items-center gap-3">
          <div className={`h-px flex-1 ${theme.dark ? "bg-slate-700" : "bg-slate-200"}`} />
          <span className={`text-xs ${theme.faint}`}>ou entre com um perfil de demonstração</span>
          <div className={`h-px flex-1 ${theme.dark ? "bg-slate-700" : "bg-slate-200"}`} />
        </div>

        <div className="space-y-2.5">
          {USERS.map((u) => {
            const p = PERSONAS[u.persona];
            const Icon = p.icon;
            const badge = theme.dark ? p.badgeDark : p.badge;
            return (
              <button
                key={u.id} onClick={() => onLogin(u)}
                className={`flex w-full items-center gap-3 rounded-xl border p-3 text-left transition ${theme.card} ${theme.hover}`}
              >
                <Avatar className="h-10 w-10">
                  <AvatarFallback className="bg-navy-700 text-sm font-semibold text-white">{u.initials}</AvatarFallback>
                </Avatar>
                <div className="min-w-0 flex-1">
                  <div className={`truncate text-sm font-semibold ${theme.bodyStrong}`}>{u.name}</div>
                  <div className={`truncate text-xs ${theme.faint}`}>{u.title} · {u.department}</div>
                </div>
                <span className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-medium ${badge}`}>
                  <Icon className="h-3 w-3" />{p.label}
                </span>
                <ArrowRight className={`h-4 w-4 ${theme.faint}`} />
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}

/* ----------------------------- Peças reutilizáveis ------------------------ */

function PersonaTag({ persona }) {
  const theme = useTheme();
  const p = PERSONAS[persona];
  const Icon = p.icon;
  const badge = theme.dark ? p.badgeDark : p.badge;
  return (
    <span className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-medium ${badge}`}>
      <Icon className="h-3 w-3" />{p.label}
    </span>
  );
}

function ChatEmpty({ user, count, onPick, onManage, disabled }) {
  const theme = useTheme();
  return (
    <div className="flex flex-col items-center pt-10 text-center sm:pt-16">
      <div className={`mb-5 flex h-12 w-12 items-center justify-center rounded-2xl ${theme.dark ? "bg-navy-800 text-gold-300" : "bg-gold-100 text-gold-600"}`}>
        <Sparkles className="h-6 w-6" />
      </div>
      <h1 className={`text-2xl font-bold tracking-tight ${theme.heading}`}>Olá, {user.aiName || user.name.split(" ")[0]} 👋 Como posso ajudar?</h1>
      <p className={`mt-3 max-w-md text-sm leading-relaxed ${theme.muted}`}>
        A ARKVIDYA busca na base da Atlas e responde direto ao ponto, citando o trecho exato de onde veio. Ajusta a resposta ao perfil{" "}
        <span className={`font-medium ${theme.body}`}>{PERSONAS[user.persona].label}</span> —{" "}
        <button onClick={onManage} className="font-medium text-gold-600 underline-offset-2 hover:underline">{count} fontes disponíveis</button>.
      </p>
      <div className="mt-8 w-full max-w-xl">
        <div className={`mb-3 text-xs font-medium uppercase tracking-wide ${theme.faint}`}>Experimente</div>
        <div className="grid gap-2 sm:grid-cols-2">
          {SUGGESTIONS_BY_PERSONA[user.persona].map((q) => (
            <button key={q} onClick={() => onPick(q)} disabled={disabled} className={`rounded-xl border px-3.5 py-3 text-left text-sm transition disabled:opacity-50 ${theme.suggestion}`}>
              {q}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

function UserBubble({ text, attachment }) {
  return (
    <div className="flex flex-col items-end gap-1">
      {attachment && (
        <div className="inline-flex items-center gap-1.5 rounded-lg bg-gold-100 px-2.5 py-1 text-xs font-medium text-gold-700">
          <FileText className="h-3.5 w-3.5" /> {attachment.name}
        </div>
      )}
      <div className="max-w-lg rounded-2xl rounded-br-sm bg-navy-700 px-4 py-2.5 text-sm text-white">{text}</div>
    </div>
  );
}

function Thinking() {
  const theme = useTheme();
  return (
    <div className="flex items-start gap-3">
      <Avatar className="h-8 w-8">
        <AvatarFallback className="bg-navy-700 text-white"><Brain className="h-4 w-4" /></AvatarFallback>
      </Avatar>
      <div className={`flex items-center gap-2 rounded-2xl rounded-tl-sm border px-4 py-3 text-sm ${theme.assistantBubble} ${theme.muted}`}>
        <Loader2 className="h-3.5 w-3.5 animate-spin text-gold-600" />
        Consultando a base de conhecimento…
      </div>
    </div>
  );
}

function AssistantBubble({ msg, docById, onFeedback }) {
  const theme = useTheme();
  const notFound = msg.found === false;
  return (
    <div className="flex items-start gap-3">
      <Avatar className="h-8 w-8 shrink-0">
        <AvatarFallback className="bg-navy-700 text-white"><Brain className="h-4 w-4" /></AvatarFallback>
      </Avatar>
      <div className="min-w-0 flex-1 space-y-3">
        <div
          className={`rounded-2xl rounded-tl-sm border px-4 py-3 ${
            msg.error
              ? (theme.dark ? "border-rose-800 bg-rose-900 text-rose-200" : "border-rose-200 bg-rose-50 text-rose-700")
              : notFound
              ? (theme.dark ? "border-amber-800 bg-amber-900 text-amber-200" : "border-amber-200 bg-amber-50 text-amber-900")
              : theme.assistantBubble
          }`}
        >
          <p className="whitespace-pre-wrap text-sm leading-relaxed">{msg.answer}</p>
          {notFound && (
            <p className={`mt-2 text-xs ${theme.dark ? "text-amber-300" : "text-amber-700"}`}>
              Esta pergunta foi registrada em Insights como uma lacuna. Documentos com cadeado podem conter a resposta para outros perfis.
            </p>
          )}
        </div>

        {!msg.error && msg.sources && msg.sources.length > 0 && (
          <div className="space-y-2">
            <div className={`flex items-center gap-1.5 text-xs font-medium ${theme.muted}`}>
              <Quote className="h-3.5 w-3.5" /> Fontes citadas
              <span className={`ml-0.5 rounded-full px-1.5 text-xs ${theme.inset} ${theme.muted}`}>{msg.sources.length}</span>
            </div>
            {msg.sources.map((src, i) => {
              const doc = docById(src.id);
              if (!doc) return null;
              const Icon = sourceMeta(doc.source).icon;
              return (
                <div key={i} className={`rounded-xl border px-3 py-2.5 ${theme.card}`}>
                  <div className="flex items-center gap-2">
                    <div className={`flex h-6 w-6 items-center justify-center rounded-md ${sourceTint(doc.source, theme.dark)}`}>
                      <Icon className="h-3.5 w-3.5" />
                    </div>
                    <span className={`text-xs font-semibold ${theme.bodyStrong}`}>{doc.title}</span>
                    <span className={`text-xs ${theme.faint}`}>· {doc.source}</span>
                    <CheckCircle2 className="ml-auto h-3.5 w-3.5 text-emerald-500" />
                  </div>
                  {src.quote && (
                    <p className={`mt-2 border-l-2 border-gold-400 pl-3 text-xs italic leading-relaxed ${theme.body}`}>{src.quote}</p>
                  )}
                </div>
              );
            })}
          </div>
        )}

        {!msg.error && <FeedbackBar msg={msg} onFeedback={onFeedback} />}
      </div>
    </div>
  );
}

function FeedbackBar({ msg, onFeedback }) {
  const theme = useTheme();
  const [rating, setRating] = useState(msg.feedback?.rating ?? null);
  const [reporting, setReporting] = useState(false);
  const [text, setText] = useState("");
  const [sent, setSent] = useState(!!msg.feedback);

  function rate(value) {
    if (sent) return;
    setRating(value);
    if (value === "up") {
      onFeedback?.({ msgId: msg.id, rating: "up", answer: msg.answer });
      setSent(true);
    } else {
      setReporting(true);
    }
  }

  function submitReport() {
    onFeedback?.({ msgId: msg.id, rating: rating || "down", comment: text.trim(), answer: msg.answer });
    setReporting(false);
    setSent(true);
  }

  if (sent) {
    return (
      <div className={`flex items-center gap-1.5 text-xs ${theme.faint}`}>
        <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500" /> Obrigado! Seu feedback foi registrado.
      </div>
    );
  }

  return (
    <div className="space-y-2">
      <div className={`flex flex-wrap items-center gap-2 text-xs ${theme.faint}`}>
        <span>Esta resposta foi útil?</span>
        <button
          onClick={() => rate("up")}
          title="Resposta útil"
          className={`rounded-md border p-1 transition ${theme.card} ${theme.hover} ${rating === "up" ? "text-emerald-500" : theme.body}`}
        >
          <ThumbsUp className="h-3.5 w-3.5" />
        </button>
        <button
          onClick={() => rate("down")}
          title="Resposta não útil"
          className={`rounded-md border p-1 transition ${theme.card} ${theme.hover} ${rating === "down" ? "text-rose-500" : theme.body}`}
        >
          <ThumbsDown className="h-3.5 w-3.5" />
        </button>
        <button
          onClick={() => setReporting((v) => !v)}
          className={`ml-auto inline-flex items-center gap-1 rounded-md border px-2 py-1 transition ${theme.card} ${theme.hover} ${theme.body}`}
        >
          <Flag className="h-3 w-3" /> Relatar problema
        </button>
      </div>

      {reporting && (
        <div className="space-y-2">
          <Textarea
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="O que houve de errado? Ex.: informação incorreta, desatualizada, fora de contexto ou fonte indevida."
            className={`h-20 resize-y text-xs ${theme.input}`}
          />
          <div className="flex justify-end gap-2">
            <button onClick={() => setReporting(false)} className={`h-8 rounded-md px-3 text-xs font-medium transition ${theme.body} ${theme.hover}`}>
              Cancelar
            </button>
            <Button onClick={submitReport} disabled={!text.trim()} className="h-8 bg-navy-700 px-3 text-xs hover:bg-navy-800">
              Enviar relato
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}

function DocCard({ doc, user, expanded, onToggle, onDelete, onOpen }) {
  const theme = useTheme();
  const Icon = sourceMeta(doc.source).icon;
  const hasAccess = doc.access.includes(user.persona);

  return (
    <div className={`rounded-xl border ${theme.card}`}>
      <div className="flex items-start gap-3 p-3">
        <div className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${sourceTint(doc.source, theme.dark)}`}>
          <Icon className="h-4 w-4" />
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <span className={`truncate text-sm font-semibold ${theme.bodyStrong}`}>{doc.title}</span>
            {doc.addedByUser && (
              <span className={`rounded-full px-1.5 py-0.5 text-xs font-medium ${theme.dark ? "bg-navy-800 text-gold-200" : "bg-gold-50 text-gold-600"}`}>Novo</span>
            )}
            {!hasAccess && (
              <span className={`inline-flex items-center gap-1 rounded-full px-1.5 py-0.5 text-xs font-medium ${theme.dark ? "bg-amber-900 text-amber-200" : "bg-amber-50 text-amber-700"}`}>
                <Lock className="h-3 w-3" />Restrito
              </span>
            )}
          </div>
          <div className={`mt-0.5 flex flex-wrap items-center gap-x-2 text-xs ${theme.faint}`}>
            <span>{doc.source}</span><span>·</span><span>{doc.type}</span>
            {doc.department && (<><span>·</span><span>{doc.department}</span></>)}
          </div>
        </div>
        <div className="flex shrink-0 items-center gap-2.5">
          {doc.indexed ? (
            <span className="flex items-center gap-1 text-xs text-emerald-500"><CheckCircle2 className="h-3.5 w-3.5" /><span className="hidden sm:inline">Indexado</span></span>
          ) : (
            <span className="flex items-center gap-1 text-xs text-amber-500"><Loader2 className="h-3.5 w-3.5 animate-spin" /><span className="hidden sm:inline">Indexando</span></span>
          )}
          <button onClick={() => onDelete(doc.id)} className={`transition ${theme.faint} hover:text-rose-500`} title="Remover"><Trash2 className="h-4 w-4" /></button>
        </div>
      </div>

      <div className={`flex flex-wrap items-center justify-between gap-2 border-t px-3 py-2 ${theme.borderSoft}`}>
        <div className="flex flex-wrap items-center gap-1.5">
          <span className={`text-xs ${theme.faint}`}>Acesso:</span>
          {doc.access.length === 0 ? (
            <span className={`text-xs ${theme.faint}`}>ninguém</span>
          ) : (
            doc.access.map((k) => <PersonaTag key={k} persona={k} />)
          )}
        </div>
        <button onClick={() => onToggle(doc.id)} className="flex items-center gap-1 text-xs font-medium text-gold-600 hover:text-gold-600">
          {expanded ? <>Ocultar <ChevronDown className="h-3.5 w-3.5" /></> : <>Ver conteúdo <ChevronRight className="h-3.5 w-3.5" /></>}
        </button>
      </div>

      {expanded && (
        <div className={`border-t px-3 py-3 ${theme.borderSoft}`}>
          {hasAccess ? (
            <>
              <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                <span className={`text-xs ${theme.faint}`}>{doc.path}</span>
                <div className="flex items-center gap-2">
                  <button onClick={() => onOpen(doc)} className={`inline-flex items-center gap-1 rounded-md border px-2 py-1 text-xs font-medium transition ${theme.card} ${theme.hover} ${theme.body}`}>
                    <ExternalLink className="h-3.5 w-3.5" /> Abrir fonte
                  </button>
                </div>
              </div>
              <p className={`whitespace-pre-wrap text-xs leading-relaxed ${theme.body}`}>{doc.content}</p>
            </>
          ) : (
            <div className={`flex flex-col items-center gap-1 rounded-lg border border-dashed px-4 py-6 text-center ${theme.inset}`}>
              <Lock className={`h-5 w-5 ${theme.faint}`} />
              <p className={`text-sm font-medium ${theme.body}`}>Conteúdo restrito</p>
              <p className={`text-xs ${theme.faint}`}>
                O perfil {PERSONAS[user.persona].label} não tem permissão para ver este documento. Solicite acesso ao responsável.
              </p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

function StatCard({ label, value, sub, icon: Icon }) {
  const theme = useTheme();
  return (
    <div className={`rounded-xl border p-3 ${theme.card}`}>
      <div className={`flex items-center gap-1.5 text-xs ${theme.faint}`}><Icon className="h-3.5 w-3.5" />{label}</div>
      <div className={`mt-1 text-2xl font-bold tracking-tight ${theme.heading}`}>{value}</div>
      {sub && <div className={`mt-0.5 text-xs ${theme.faint}`}>{sub}</div>}
    </div>
  );
}

function Bar({ label, value, pct, icon: Icon }) {
  const theme = useTheme();
  return (
    <div>
      <div className="mb-1 flex items-center justify-between text-xs">
        <span className={`flex items-center gap-1.5 ${theme.body}`}>{Icon && <Icon className="h-3 w-3" />}{label}</span>
        <span className={theme.faint}>{value}</span>
      </div>
      <div className={`h-2 overflow-hidden rounded-full ${theme.track}`}>
        <div className="h-full rounded-full bg-gold-500" style={{ width: `${pct}%` }} />
      </div>
    </div>
  );
}

function InsightsView({ gaps, indexedCount, onDocument, onDismiss }) {
  const theme = useTheme();
  return (
    <div className="min-h-0 flex-1 overflow-y-auto">
      <div className="mx-auto w-full max-w-3xl space-y-6 px-4 py-6 sm:px-6">
        <div>
          <div className="flex items-center gap-2">
            <Lightbulb className={`h-4 w-4 ${theme.faint}`} />
            <h2 className={`text-lg font-bold tracking-tight ${theme.heading}`}>Insights</h2>
          </div>
          <p className={`mt-1 text-sm ${theme.muted}`}>O que a empresa está perguntando — e onde falta conhecimento.</p>
        </div>

        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          <StatCard label="Perguntas" value="1.248" sub="últimos 30 dias" icon={MessagesSquare} />
          <StatCard label="Taxa de resposta" value="87%" sub="últimos 30 dias" icon={CheckCircle2} />
          <StatCard label="Horas economizadas" value="~96h" sub="vs. busca manual" icon={TrendingUp} />
          <StatCard label="Fontes indexadas" value={indexedCount} sub="na base agora" icon={Database} />
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          <div className={`rounded-xl border p-4 ${theme.card}`}>
            <div className={`mb-3 flex items-center gap-1.5 text-sm font-semibold ${theme.bodyStrong}`}>
              <HelpCircle className="h-4 w-4 text-gold-600" /> Perguntas mais frequentes
            </div>
            <div className="space-y-2">
              {FAKE_TOP_QUESTIONS.map((t, i) => (
                <div key={i} className="flex items-start justify-between gap-2">
                  <span className={`text-xs ${theme.body}`}>{t.q}</span>
                  <span className={`shrink-0 rounded-full px-1.5 text-xs ${theme.inset} ${theme.muted}`}>{t.count}</span>
                </div>
              ))}
            </div>
          </div>

          <div className={`rounded-xl border p-4 ${theme.card}`}>
            <div className={`mb-3 flex items-center gap-1.5 text-sm font-semibold ${theme.bodyStrong}`}>
              <BarChart3 className="h-4 w-4 text-gold-600" /> Consultas por perfil
            </div>
            <div className="space-y-3">
              {FAKE_BY_PERSONA.map((b) => (
                <Bar key={b.key} label={PERSONAS[b.key].label} icon={PERSONAS[b.key].icon} value={`${b.count} (${b.pct}%)`} pct={b.pct} />
              ))}
            </div>
          </div>
        </div>

        <div className={`rounded-xl border p-4 ${theme.card}`}>
          <div className={`mb-3 flex items-center gap-1.5 text-sm font-semibold ${theme.bodyStrong}`}>
            <BarChart3 className="h-4 w-4 text-gold-600" /> Documentos mais consultados
          </div>
          <div className="space-y-3">
            {FAKE_TOP_DOCS.map((d, i) => (
              <Bar key={i} label={d.title} value={`${d.count}`} pct={d.pct} />
            ))}
          </div>
        </div>

        <div>
          <h3 className={`text-sm font-semibold ${theme.bodyStrong}`}>Lacunas de conhecimento</h3>
          <p className={`mt-1 text-sm ${theme.muted}`}>
            Quando a ARKVIDYA não encontra a resposta na base, a pergunta entra aqui. São oportunidades de documentação — e temas que, sem isso, viram um chamado ou uma interrupção no time.
          </p>
          <div className="mt-3 space-y-2">
            {gaps.length === 0 ? (
              <div className={`rounded-xl border border-dashed px-4 py-8 text-center text-sm ${theme.card} ${theme.faint}`}>
                Nenhuma lacuna no momento.
              </div>
            ) : (
              gaps.map((g) => (
                <div key={g.id} className={`flex items-start justify-between gap-3 rounded-xl border px-3.5 py-3 ${theme.dark ? "border-amber-800 bg-amber-900" : "border-amber-200 bg-amber-50"}`}>
                  <div className="min-w-0">
                    <p className={`text-sm ${theme.dark ? "text-amber-100" : "text-slate-800"}`}>{g.question}</p>
                    <div className="mt-1.5 flex items-center gap-2">
                      <PersonaTag persona={g.persona} />
                      {g.count > 1 && <span className={`text-xs ${theme.dark ? "text-amber-300" : "text-amber-700"}`}>perguntada {g.count}×</span>}
                    </div>
                  </div>
                  <div className="flex shrink-0 items-center gap-1">
                    <Button onClick={() => onDocument(g)} className="h-8 bg-navy-700 px-2.5 text-xs hover:bg-navy-800">
                      <Plus className="mr-1 h-3.5 w-3.5" /> Documentar
                    </Button>
                    <button onClick={() => onDismiss(g.id)} className={`rounded-md p-1.5 ${theme.dark ? "text-amber-300 hover:bg-amber-900" : "text-amber-500 hover:bg-amber-100"}`} title="Dispensar">
                      <X className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

function AddDocModal({ form, setForm, fileRef, handleFiles, toggleFormAccess, formValid, onClose, onSubmit }) {
  const theme = useTheme();
  const selectCls = `h-10 w-full rounded-md border px-3 text-sm outline-none ${theme.input || "bg-white border-slate-200 text-slate-900"}`;

  // Integração fictícia com sistemas conectados (demonstração)
  const [connecting, setConnecting] = useState(null);
  const [connected, setConnected] = useState(null);
  function connectSource(src) {
    if (connecting) return;
    setConnecting(src);
    setTimeout(() => {
      setConnecting(null);
      setConnected(src);
      setForm((p) => ({
        ...p,
        source: src,
        title: p.title || `Documento importado do ${src}`,
        content:
          p.content ||
          `[Conteúdo sincronizado de ${src}]\n\nEste documento foi importado automaticamente pela integração com o ${src}. Revise e edite o conteúdo antes de indexar.`,
      }));
    }, 1200);
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4" style={{ backgroundColor: "rgba(2,6,23,0.6)" }} onClick={onClose}>
      <div className={`max-h-full w-full max-w-lg overflow-y-auto rounded-2xl border shadow-xl ${theme.card}`} onClick={(e) => e.stopPropagation()}>
        <div className={`flex items-center justify-between border-b px-4 py-3 ${theme.borderSoft}`}>
          <h3 className={`text-sm font-semibold ${theme.heading}`}>{form.fromGap ? "Documentar pergunta sem resposta" : "Novo documento"}</h3>
          <button onClick={onClose} className={`rounded-md p-1.5 transition ${theme.iconBtn}`}><X className="h-4 w-4" /></button>
        </div>

        <div className="space-y-3 p-4">
          <div
            onDragOver={(e) => e.preventDefault()}
            onDrop={(e) => { e.preventDefault(); handleFiles(e.dataTransfer.files); }}
            onClick={() => fileRef.current?.click()}
            className={`cursor-pointer rounded-lg border-2 border-dashed px-4 py-6 text-center transition ${theme.dropzone}`}
          >
            <Upload className="mx-auto mb-1 h-5 w-5 text-gold-600" />
            <p className={`text-sm font-medium ${theme.body}`}>Arraste um arquivo .txt ou .md, ou clique para selecionar</p>
            <p className={`mt-0.5 text-xs ${theme.faint}`}>O conteúdo é lido e indexado automaticamente</p>
            <input ref={fileRef} type="file" accept=".txt,.md,.markdown,.csv,.json,.log,text/*" className="hidden" onChange={(e) => handleFiles(e.target.files)} />
          </div>

          <div>
            <div className={`mb-1.5 flex items-center gap-1.5 text-xs ${theme.muted}`}>
              <Link2 className="h-3.5 w-3.5" /> Ou importe de um sistema conectado
            </div>
            <div className="grid grid-cols-2 gap-2">
              {CONNECTED_SOURCES.map((s) => {
                const Icon = sourceMeta(s).icon;
                const isConnecting = connecting === s;
                const isConnected = connected === s;
                return (
                  <button
                    key={s}
                    type="button"
                    disabled={!!connecting}
                    onClick={() => connectSource(s)}
                    className={`inline-flex items-center justify-center gap-1.5 rounded-md border px-3 py-2 text-xs font-medium transition disabled:opacity-60 ${theme.card} ${theme.hover} ${theme.body}`}
                  >
                    {isConnecting ? (
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    ) : isConnected ? (
                      <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500" />
                    ) : (
                      <Icon className="h-3.5 w-3.5" />
                    )}
                    {isConnecting ? "Conectando…" : isConnected ? `${s} conectado` : s}
                  </button>
                );
              })}
            </div>
          </div>

          <Input value={form.title} onChange={(e) => setForm((p) => ({ ...p, title: e.target.value }))} placeholder="Título do documento" className={theme.input} />

          <div className="grid grid-cols-2 gap-3">
            <select value={form.source} onChange={(e) => setForm((p) => ({ ...p, source: e.target.value }))} className={selectCls}>
              {SOURCE_OPTIONS.map((s) => <option key={s} value={s}>{s}</option>)}
            </select>
            <select value={form.type} onChange={(e) => setForm((p) => ({ ...p, type: e.target.value }))} className={selectCls}>
              {TYPE_OPTIONS.map((t) => <option key={t} value={t}>{t}</option>)}
            </select>
          </div>

          <Textarea value={form.content} onChange={(e) => setForm((p) => ({ ...p, content: e.target.value }))} placeholder="Conteúdo do documento (cole o texto ou carregue um arquivo acima)" className={`h-28 resize-y ${theme.input}`} />

          <Input value={form.department} onChange={(e) => setForm((p) => ({ ...p, department: e.target.value }))} placeholder="Departamento — ex.: Financeiro, Engenharia (opcional)" className={theme.input} />

          <div>
            <div className={`mb-1.5 flex items-center gap-1.5 text-xs ${theme.muted}`}><Lock className="h-3.5 w-3.5" /> Quem pode acessar</div>
            <div className="flex flex-wrap gap-1.5">
              {Object.entries(PERSONAS).map(([k, p]) => {
                const on = form.access.includes(k);
                const Icon = p.icon;
                const cls = on ? (theme.dark ? p.badgeDark : p.badge) : theme.chipIdle;
                return (
                  <button key={k} type="button" onClick={() => toggleFormAccess(k)} className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-medium transition ${cls}`}>
                    <Icon className="h-3 w-3" />{p.label}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        <div className={`flex justify-end gap-2 border-t px-4 py-3 ${theme.borderSoft}`}>
          <button onClick={onClose} className={`h-9 rounded-md px-4 text-sm font-medium transition ${theme.body} ${theme.hover}`}>Cancelar</button>
          <Button onClick={onSubmit} disabled={!formValid} className="h-9 bg-navy-700 hover:bg-navy-800">Adicionar e indexar</Button>
        </div>
      </div>
    </div>
  );
}
