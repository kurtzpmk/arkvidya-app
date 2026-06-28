# ARKVIDYA — MVP

Assistente de conhecimento corporativo: responde perguntas usando apenas os documentos da empresa, cita a fonte exata, respeita permissões por usuário e adapta a resposta ao perfil (Técnico, Negócio, Executivo).

> Tudo roda em memória — recarregar a página zera os dados. É um MVP de demonstração.

## Pré-requisitos

- [Node.js](https://nodejs.org) 18 ou superior (inclui o `npm`).

## Rodar localmente (3 passos)

```bash
npm install
npm run dev
```

Abra o endereço que aparecer no terminal (normalmente `http://localhost:5173`).

Para apresentar em aula, isso já basta: rode no seu notebook e projete a tela.

## Os 3 modos de IA

O app escolhe o modo automaticamente, nesta ordem:

1. **Modo demonstração (grátis, padrão).** Sem nenhuma chave, o chat responde por busca de palavras‑chave nos documentos. Todo o resto (login, permissões, modo escuro, base de conhecimento, insights) é real. Ótimo se você não quiser usar uma chave de API.

2. **IA real, local.** Crie um arquivo `.env` (copie de `.env.example`) e preencha:
   ```
   VITE_ANTHROPIC_API_KEY=sua-chave
   ```
   Reinicie o `npm run dev`. Agora as respostas são geradas pela Anthropic.
   ⚠️ Nesse modo a chave fica visível no navegador. Use **só na sua máquina** e **apague/rotacione a chave depois** da apresentação. Nunca faça commit do `.env`.

3. **IA real, segura (deploy).** Veja a próxima seção — a chave fica no servidor.

> Para os modos 2 e 3 você precisa de uma chave da Anthropic (em https://console.anthropic.com), que é um serviço pago.

## Publicar um link (Vercel)

Útil se quiser apenas abrir um endereço na aula, em qualquer computador.

1. Suba o projeto para um repositório no GitHub.
2. Em https://vercel.com, importe esse repositório (a Vercel detecta o Vite sozinho).
3. Em **Settings → Environment Variables**, adicione:
   ```
   ANTHROPIC_API_KEY = sua-chave
   ```
4. Faça o deploy. A função em `api/chat.js` usa essa variável no servidor, então a chave **não** fica exposta. Sem a variável, o site cai no modo demonstração.

Alternativa via terminal:

```bash
npm i -g vercel
vercel        # segue o assistente
# depois adicione ANTHROPIC_API_KEY no painel e rode:
vercel --prod
```

## Como demonstrar

- Entre como **Rafael Lima** e abra o "Runbook de Deploy" (conteúdo liberado, com Abrir fonte); tente o "Plano de Metas 2026" (cadeado).
- Saia, entre como **Ana Souza** e veja o inverso.
- Pergunte algo fora do acesso do usuário → vira **lacuna** em Insights → botão **Documentar** → reabra a pergunta.
- Alterne o **modo claro/escuro** no topo.
- Adicione um documento pelo botão **Adicionar** (modal) arrastando um `.txt`/`.md`.

## Estrutura

```
arkvidya-app/
├─ api/chat.js            função serverless (proxy seguro p/ Vercel)
├─ src/
│  ├─ App.jsx             a aplicação inteira
│  ├─ components/ui.jsx   Button/Input/Textarea/Avatar (substituem o shadcn)
│  ├─ lib/ai.js           lógica de IA (proxy → chamada direta → modo demo)
│  ├─ main.jsx            ponto de entrada
│  └─ index.css           Tailwind
├─ .env.example
├─ package.json
├─ vite.config.js
├─ tailwind.config.js
└─ postcss.config.js
```
