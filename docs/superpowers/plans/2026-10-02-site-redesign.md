# Redesign do site pessoal Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Substituir o site Hugo de `jerfsonbruno.github.io` por um site Astro trilíngue (PT/EN/ES) com home de apresentação, blog, livro, pesquisa, publicações, ensino, sobre e download de currículo.

**Architecture:** Site 100% estático gerado pelo Astro. Conteúdo longo (posts, capítulos) em content collections Markdown; dados do currículo em YAML; textos de interface em dicionários JSON por idioma. Lógica pura (i18n, fallback de posts, filtro, citação, tempo de leitura) fica em `src/lib/` e `src/i18n/`, testada com Vitest; páginas e componentes consomem essas funções.

**Tech Stack:** Astro (última estável), TypeScript, Vitest, `@astrojs/mdx`, `remark-math` + `rehype-katex`, `js-yaml` (via Vite YAML import ou `@rollup/plugin-yaml`), GitHub Actions + GitHub Pages. Sem framework CSS.

**Spec:** `docs/superpowers/specs/2026-10-02-site-redesign-design.md`. Protótipo visual de referência: `.superpowers/brainstorm/68778-1790984711/content/proposal-home-v4.html` (estrutura, animações e componentes; **as cores devem seguir a paleta grafite da spec, não o azul-noite do protótipo**).

## Global Constraints

- Idiomas: `pt` (padrão), `en`, `es`; rotas `/pt/…`, `/en/…`, `/es/…`; `/` redireciona pelo idioma do navegador, PT como padrão.
- Endereço: `https://jerfsonbruno.github.io`, sem `base`.
- Paleta escura: fundo `#0e0f11`, superfícies `#17191c`, linhas `#2a2d32`, texto `#f2f0eb`, texto suave `#9a9ea6`. Paleta clara: fundo `#f4f3f0`, superfícies `#ffffff`, texto `#16171a`. Acentos: âmbar (pesquisa), azul `#6ea8fe` **somente no blog**, coral (livro).
- Fontes: Fraunces (títulos) e Inter (texto), hospedadas localmente, sem Google Fonts em runtime.
- Animações respeitam `prefers-reduced-motion`; tudo funciona sem JS (exceto busca/filtro, tema e curvas).
- **Nunca publicar:** telefone, e-mails das referências, nomes de alunos de bancas. O `cv_en.pdf` original nunca vai para `public/`; só `public/cv/cv_en_public.pdf` entregue pelo autor.
- Números exibidos são **derivados dos arquivos YAML** (contagem), nunca digitados à mão.
- Sem seção "Na mídia". Sem comentários, sem newsletter ativa.
- Mensagens de commit em inglês, estilo `feat:`/`fix:`/`chore:`.
- O conteúdo antigo do Hugo vai para `_legacy/` e **não é apagado**.

## Review Focus

1. Visitante abre `/en/blog/` com posts que só existem em PT: devem aparecer com aviso "disponível em português", sem 404 (Task 4, 8).
2. Capítulo ou post com `draft: true`: não pode aparecer em listas, nem ser gerado como página (Task 4, 9).
3. Links externos antigos (`/openia/`, `/curva/`, `/primeiro-post/`…) e imagens dos posts migrados (`/n=10.png`, `/gamma.png`…) quebrados após a migração (Task 10).
4. Botão de currículo apontando para arquivo inexistente: deve ficar oculto, não gerar link 404 (Task 11).
5. Visitante sem JS em `/` ou com busca sem resultado: `/` precisa de link visível para cada idioma; busca vazia mostra mensagem "nenhum post encontrado" (Task 3, 8).

---

### Task 1: Scaffold do projeto, backup do Hugo e Git

**Files:**
- Move: todos os arquivos compilados do Hugo da raiz (`*.html`, `*.png`, `*.gif`, `*.xml`, `*.json`, pastas `css/ js/ lib/ svg/ en/ fr/ zh-cn/ posts/ page/ tags/ categories/ sobre/ images/ *-post/ curva/ openia/ cancer_files/ corona_files/ ggplot_files/ robots.txt LICENSE`) → `_legacy/`. **Não mover:** `docs/`, `.superpowers/`, `.git`.
- Create: `package.json`, `astro.config.mjs`, `tsconfig.json`, `vitest.config.ts`, `.gitignore`, `src/pages/index.astro` (placeholder)
- Test: `tests/smoke.test.ts`

**Interfaces:**
- Produces: projeto Astro rodando (`npm run dev`, `npm run build`, `npm test`); `public/` e `src/` existentes; `_legacy/` com todo o conteúdo antigo.

- [ ] **Step 1:** Primeiro **copie** `images/avatar.png` e as imagens da raiz (`*.png`, `*.gif`) para `public/legacy-img/` (a Task 10 as reorganiza). Depois mova todo o resto listado em Files para `_legacy/` com `mv`, conferindo a lista antes com `ls`.
- [ ] **Step 2:** Rode `git init -b main` e crie `.gitignore` com `node_modules`, `dist`, `.astro`, `.superpowers/`, `.DS_Store`.
- [ ] **Step 3:** Crie o projeto Astro minimalista na raiz (`npm create astro@latest . -- --template minimal --no-git --install`), mantendo `docs/`. Instale `vitest`, `@astrojs/mdx`, `remark-math`, `rehype-katex`, `@rollup/plugin-yaml`.
- [ ] **Step 4:** Em `astro.config.mjs`: `site: 'https://jerfsonbruno.github.io'`, `i18n: { locales: ['pt','en','es'], defaultLocale: 'pt', routing: { prefixDefaultLocale: true } }`, integração MDX, markdown com `remarkMath` + `rehypeKatex`, plugin yaml no Vite.
- [ ] **Step 5:** Escreva `tests/smoke.test.ts` com `expect(1+1).toBe(2)` e `npm test` passa. Adicione scripts `test` (`vitest run`) em `package.json`.
- [ ] **Step 6:** Rode `npm run build`. Esperado: build conclui sem erros.
- [ ] **Step 7: Commit** `chore: scaffold Astro project and move Hugo output to _legacy`

---

### Task 2: Tokens de design, fontes e layout base

**Files:**
- Create: `src/styles/tokens.css`, `src/styles/global.css`, `src/layouts/Base.astro`, `public/fonts/` (Fraunces + Inter woff2)
- Test: `tests/tokens.test.ts`

**Interfaces:**
- Produces: `Base.astro` com props `{ title: string; description?: string; locale: Locale }`, slot padrão, `<html lang={locale}>`, meta tags, script de tema inline (lê `localStorage.theme`, aplica `data-theme` antes da pintura). Variáveis CSS: `--bg --bg2 --ink --mute --line --acc-research --acc-blog --acc-book`.

- [ ] **Step 1:** Teste: lê `src/styles/tokens.css` e verifica que contém exatamente `#0e0f11`, `#17191c`, `#2a2d32`, `#f2f0eb`, `#9a9ea6`, `#f4f3f0`, `#16171a`, `#6ea8fe`, e que **não** contém `#0b1020` (azul-noite do protótipo).
- [ ] **Step 2:** Rode e confirme que falha (arquivo não existe).
- [ ] **Step 3:** Escreva `tokens.css` (escuro padrão, claro em `[data-theme=light]`, escuro explícito em `[data-theme=dark]`; respeitar `prefers-color-scheme` quando não há escolha salva). Baixe as fontes Fraunces e Inter (woff2, latin) para `public/fonts/` e declare `@font-face` com `font-display: swap`.
- [ ] **Step 4:** Implemente `Base.astro` e `global.css` (reset, tipografia, `.wrap` 1060px, bloco `@media (prefers-reduced-motion: reduce)` desligando animações).
- [ ] **Step 5:** Rode `npm test` e `npm run build`. Esperado: passam.
- [ ] **Step 6: Commit** `feat: design tokens, fonts and base layout`

---

### Task 3: Núcleo de i18n e redirecionamento da raiz

**Files:**
- Create: `src/i18n/index.ts`, `src/i18n/pt.json`, `src/i18n/en.json`, `src/i18n/es.json`, `src/pages/index.astro` (substitui o placeholder)
- Test: `tests/i18n.test.ts`

**Interfaces:**
- Produces (em `src/i18n/index.ts`):
  - `type Locale = 'pt' | 'en' | 'es'`; `const LOCALES: readonly Locale[]`; `const DEFAULT_LOCALE: Locale`
  - `t(locale: Locale, key: string): string` — chave com pontos (`nav.blog`); se faltar no idioma, cai no PT; se faltar no PT, devolve a própria chave
  - `localePath(locale: Locale, path: string): string` — `localePath('en','/blog')` → `/en/blog/`
  - `switchLocalePath(pathname: string, to: Locale): string` — troca o prefixo de idioma de um caminho existente, preservando o resto
  - `detectLocale(languages: readonly string[]): Locale` — primeiro idioma suportado (`pt-BR` → `pt`), senão `pt`
- Consumes: nada.

- [ ] **Step 1:** Testes: `t('en','nav.blog')==='Blog'`; `t('es','nav.blog')==='Blog'`; `t('pt','nav.blog')==='Blog'`; chave ausente em `en` cai no PT; chave inexistente devolve a chave; `localePath('es','/livro')==='/es/livro/'`; `switchLocalePath('/en/blog/openia/','pt')==='/pt/blog/openia/'`; `detectLocale(['fr-FR','es-MX'])==='es'`; `detectLocale(['de'])==='pt'`; `detectLocale([])==='pt'`.
- [ ] **Step 2:** Rode `npm test -- i18n` e confirme falha.
- [ ] **Step 3:** Implemente `src/i18n/index.ts`. Os JSON têm no mínimo `nav.{home,research,publications,teaching,blog,book,about}` e `common.{readMore,downloadCv,copyCitation,onlyInPt,noResults}`. Os nomes de rota são os mesmos nos três idiomas (`/en/livro/`, `/es/livro/`), só o prefixo muda; deixe isso em um comentário de uma linha.
- [ ] **Step 4:** `src/pages/index.astro`: página mínima com `<meta http-equiv="refresh" content="0;url=/pt/">`, script que chama `detectLocale(navigator.languages)` e faz `location.replace`, e **links visíveis** para `/pt/`, `/en/`, `/es/` (fallback sem JS). Inclua as strings do script inline (sem importar módulo).
- [ ] **Step 5:** Rode `npm test` e `npm run build`. Esperado: passam.
- [ ] **Step 6: Commit** `feat: i18n core and language-detecting root redirect`

---

### Task 4: Collections e regra de fallback de idioma

**Files:**
- Create: `src/content.config.ts`, `src/lib/posts.ts`, `src/content/blog/.gitkeep`, `src/content/livro/.gitkeep`
- Test: `tests/posts.test.ts`

**Interfaces:**
- Produces:
  - Schema `blog`: `{ title: string; date: Date; tags: string[]; lang: Locale; translationKey: string; draft: boolean = false; summary: string }`
  - Schema `livro`: `{ title: string; chapter: number; lang: Locale; translationKey: string; draft: boolean = true; summary: string }`
  - `type Entry = { id: string; lang: Locale; translationKey: string; draft: boolean; date?: Date; tags?: string[]; title: string; summary: string; body: string }`
  - `type Listed = { entry: Entry; fallback: boolean }`
  - `listForLocale(entries: Entry[], locale: Locale): Listed[]` — exclui `draft`; inclui entradas de `locale`; inclui entradas de outros idiomas **somente** se nenhuma entrada do `locale` tem o mesmo `translationKey` (então `fallback: true`, preferindo PT quando há várias); ordena por `date` desc (livro: por `chapter` asc via `sortKey`)
  - `readingMinutes(text: string): number` — 200 palavras por minuto, arredonda para cima, mínimo 1
  - `filterPosts(items: Listed[], opts: { query: string; tag: string }): Listed[]` — `query` casa título/resumo sem diferenciar maiúsculas e acentos; `tag` vazio = todas

- [ ] **Step 1:** Testes: post PT-only com `locale='en'` → aparece com `fallback:true`; post com tradução EN e `locale='en'` → só a versão EN, `fallback:false`; `draft:true` nunca aparece em nenhum idioma; ordem por data desc; `readingMinutes('')===1`, `readingMinutes('a '.repeat(401))===3`; `filterPosts` com `query:'maxima'` acha "Máxima curvatura"; `tag:'R'` filtra; `query:'zzz'` → `[]`.
- [ ] **Step 2:** Rode e confirme falha.
- [ ] **Step 3:** Implemente `src/lib/posts.ts` e `src/content.config.ts` (loader `glob` do Astro) conforme os schemas.
- [ ] **Step 4:** `npm test` e `npm run build` passam.
- [ ] **Step 5: Commit** `feat: content collections with language fallback and filtering`

---

### Task 5: Cabeçalho, rodapé e seletores de tema e idioma

**Files:**
- Create: `src/components/Header.astro`, `src/components/Footer.astro`, `src/components/ThemeToggle.astro`, `src/components/LangSwitcher.astro`
- Modify: `src/layouts/Base.astro` (inclui Header/Footer)
- Test: `tests/nav.test.ts`

**Interfaces:**
- Consumes: `t`, `localePath`, `switchLocalePath`, `LOCALES` (Task 3).
- Produces: `Header.astro` props `{ locale: Locale; pathname: string }`; `buildNav(locale: Locale): { key: string; href: string; label: string }[]` em `src/lib/nav.ts` com os itens Pesquisa, Publicações, Ensino, Blog, Livro, Sobre.

- [ ] **Step 1:** Teste `buildNav('es')` devolve 6 itens, `href` começando com `/es/`, `label` vindo de `t('es', 'nav.*')`.
- [ ] **Step 2:** Confirme falha; implemente `src/lib/nav.ts` e os componentes. `LangSwitcher` usa `<a>` (sem JS) para as outras duas versões da página atual via `switchLocalePath`. `ThemeToggle` alterna `data-theme` e grava em `localStorage` dentro de `try/catch`. Menu colapsa em celular (botão hambúrguer com `aria-expanded`). Rodapé: © ano corrente, GitHub, LinkedIn, Lattes, ORCID, e-mail `jerfson35@gmail.com`, link do currículo (a Task 11 liga).
- [ ] **Step 3:** `npm test` e `npm run build` passam.
- [ ] **Step 4: Commit** `feat: header, footer, theme and language switchers`

---

### Task 6: Home (hero, curvas, números, seções)

**Files:**
- Create: `src/components/DensityCurves.astro`, `src/components/Hero.astro`, `src/components/StatStrip.astro`, `src/components/Card.astro`, `src/pages/[locale]/index.astro`, `src/data/stats.ts`
- Modify: `src/i18n/*.json` (textos da home)
- Test: `tests/stats.test.ts`

**Interfaces:**
- Produces: `computeStats(data: { publications: Pub[]; talks: Talk[]; committees: Committee[] }): { articles: number; presentations: number; committees: number }` em `src/data/stats.ts`. Também: `getStaticPaths` em `[locale]` retorna as três variações; as demais páginas `[locale]/*.astro` seguem o mesmo padrão.
- Consumes: tipos `Pub`, `Talk`, `Committee` da Task 7 (declare-os agora em `src/data/types.ts`: `Pub { type: 'article'|'accepted'|'chapter'|'full-paper'|'abstract'|'ip'; year: number; authors: string[]; title: string; venue: string; details?: string; doi?: string; pdf?: string }`, `Talk { title: string; event: string; city: string; year: number; kind: 'oral'|'poster'|'keynote'|'course' }`, `Committee { course: string; institution: string; year: number; title: string }`).

- [ ] **Step 1:** Teste de `computeStats`: artigos = `type` `article` + `accepted`; apresentações = talks de `kind` `oral` ou `poster`; bancas = `committees.length`.
- [ ] **Step 2:** Confirme falha; implemente `stats.ts` e `types.ts`.
- [ ] **Step 3:** Construa a home seguindo o protótipo v4 **com a paleta grafite**: hero com foto (usar `public/legacy-img/avatar.png` provisório), linha digitada (frases vêm do dicionário), selos, `DensityCurves` (canvas, 3 curvas com os três acentos, reage ao mouse, para se `prefers-reduced-motion`), faixa de números (contadores animados lendo `computeStats`), seções Pesquisa, Do blog (3 últimos de `listForLocale`), Livro, com revelação ao rolar.
- [ ] **Step 4:** Texto da home em PT (do currículo/Summary), EN e ES (curtos e simples; o autor revisa depois).
- [ ] **Step 5:** `npm test`, `npm run build`; abra `npm run dev` e confira as três rotas, tema claro/escuro e largura de 375px sem rolagem horizontal.
- [ ] **Step 6: Commit** `feat: home page with hero, density curves and stats`

---

### Task 7: Dados do currículo e páginas Pesquisa, Publicações, Ensino, Sobre

**Files:**
- Create: `src/data/publications.yaml`, `src/data/projects.yaml`, `src/data/teaching.yaml`, `src/data/work.yaml`, `src/lib/citation.ts`, `src/components/PubItem.astro`, `src/pages/[locale]/{pesquisa,publicacoes,ensino,sobre}.astro`
- Test: `tests/citation.test.ts`, `tests/data.test.ts`

**Interfaces:**
- Produces: `formatCitation(pub: Pub): string` — `"Autor1, Autor2. Título. Venue, detalhes, ano."` (sem DOI no texto; DOI vira link separado).
- Consumes: `Pub`, `Talk`, `Committee` (Task 6).

- [ ] **Step 1:** Testes: `formatCitation` para um artigo de exemplo devolve exatamente `"Jerfson Bruno do Nascimento Honório, Getúlio José Amorim do Amaral. Unsupervised methods for size and shape. Communications in Statistics – Simulation and Computation, 53, 5643–5658, 2023."`. `data.test.ts`: carrega os YAML e verifica que nenhum texto contém o número de telefone do autor (detector em `tests/helpers/privacy.ts`), `@gmail.com` exceto `jerfson35@gmail.com`, `@ufpe.br`, `@uc.cl`, `@uol.com.br`, e que `committees` não têm campo `student`.
- [ ] **Step 2:** Confirme falha; implemente `citation.ts`.
- [ ] **Step 3:** Preencha os YAML a partir de `/Users/jerfsonbruno/Desktop/cv_en.pdf` (lido na brainstorm): artigos (3 publicados + 1 aceito no JCGS), capítulo de livro, 2 trabalhos completos, resumo CNMAC, propriedade intelectual (Opinform), projetos de pesquisa (3), apresentações em congressos, palestra convidada, curso de R 2018, bancas (só curso, instituição, ano, título), cargos acadêmicos, prêmios (1º lugar RBras 2023; 2º lugar no concurso UPE 2025), atuação profissional (OpinData, OpinForm, institutos, Metanálise), formação. Revisão/edição editorial (Journal of Applied Statistics; conferência em Londres) também.
- [ ] **Step 4:** Páginas: Pesquisa (linhas + projetos + áreas), Publicações (agrupadas por ano e tipo; botão "copiar citação" com `navigator.clipboard` e feedback "copiado ✓"; DOI quando existir), Ensino (cursos, palestras, bancas por ano), Sobre (trajetória, formação, atuação, contato, botão de currículo placeholder até a Task 11). Datas e rótulos traduzidos via dicionário.
- [ ] **Step 5:** `npm test`, `npm run build`, conferência visual das 4 páginas nos 3 idiomas.
- [ ] **Step 6: Commit** `feat: research, publications, teaching and about pages from CV data`

---

### Task 8: Blog (lista, busca, filtro, página do post)

**Files:**
- Create: `src/components/PostList.astro`, `src/components/PostFilter.astro` (script de cliente), `src/pages/[locale]/blog/index.astro`, `src/pages/[locale]/blog/[...slug].astro`, `src/layouts/Post.astro`
- Test: `tests/blog-filter.test.ts` (função de cliente isolada em `src/lib/clientFilter.ts`)

**Interfaces:**
- Produces: `matchesPost(el: { title: string; summary: string; tags: string[] }, opts: { query: string; tag: string }): boolean` em `src/lib/clientFilter.ts`, a mesma regra de `filterPosts` (reuse a normalização; sem duplicar). Cada item da lista leva `data-title`, `data-summary`, `data-tags`.
- Consumes: `listForLocale`, `readingMinutes`, `filterPosts` (Task 4).

- [ ] **Step 1:** Teste de `matchesPost` incluindo `query:''`, `tag:''`, acentos, e tag inexistente → `false`.
- [ ] **Step 2:** Confirme falha; implemente (extrair `normalize` para `src/lib/text.ts` e reutilizar nas duas).
- [ ] **Step 3:** Páginas do blog: lista com busca + chips de tag (turquesa/azul `--acc-blog`), tempo de leitura, aviso `common.onlyInPt` quando `fallback`, mensagem `common.noResults` quando o filtro zera a lista. Página do post com KaTeX, tabela de conteúdo opcional, imagens responsivas, link "voltar ao blog". Um post com fallback é gerado em `/en/blog/<slug>/` mostrando o conteúdo PT e o aviso no topo.
- [ ] **Step 4:** Crie um post de exemplo temporário em `src/content/blog/` (`lang: pt`, com uma fórmula `$$\int_0^1 x^2 dx$$`) para validar; depois será substituído na Task 10.
- [ ] **Step 5:** `npm test`, `npm run build`; confira `/en/blog/` mostrando o post PT com aviso, a fórmula renderizada, e a busca sem resultado.
- [ ] **Step 6: Commit** `feat: blog list, search, filter and post pages`

---

### Task 9: Livro

**Files:**
- Create: `src/components/BookCover.astro`, `src/components/BookProgress.astro`, `src/components/NewsletterForm.astro`, `src/pages/[locale]/livro/index.astro`, `src/pages/[locale]/livro/[...slug].astro`, `src/data/book.yaml`
- Test: `tests/book.test.ts`

**Interfaces:**
- Produces: `bookProgress(total: number, published: number): { percent: number; label: string }` em `src/lib/book.ts` (`label` = `"3 / 10"`; `percent` arredondado; `total<=0` → `{percent:0,label:'0 / 0'}`; `published>total` limita a `total`). `book.yaml`: `{ title, subtitle, totalChapters, newsletter: { enabled: false, action: '' } }`.
- Consumes: `listForLocale` (capítulos publicados = `draft:false`).

- [ ] **Step 1:** Testes de `bookProgress(10,3)` → `{percent:30,label:'3 / 10'}`; `bookProgress(0,0)`; `bookProgress(5,9)` → `{percent:100,label:'5 / 5'}`.
- [ ] **Step 2:** Confirme falha; implemente.
- [ ] **Step 3:** Página do livro: capa 3D (coral), título provisório "Título provisório" até o autor informar, progresso animado, grade de capítulos (publicados com link, demais "em breve"), `NewsletterForm` **renderiza nada** quando `newsletter.enabled` é false, e quando true faz `POST` para `action`.
- [ ] **Step 4:** Crie `src/content/livro/01-introducao.md` (`draft: false`, texto curto de exemplo) e `02-...md` com `draft: true`; confira que o capítulo 2 não gera página nem aparece com link.
- [ ] **Step 5:** `npm test`, `npm run build`; conferência visual nos 3 idiomas.
- [ ] **Step 6: Commit** `feat: book section with chapters, progress and optional newsletter`

---

### Task 10: Migração dos posts antigos e redirecionamentos

**Files:**
- Create: `src/content/blog/<slug>.md` (um por post migrado), `scripts/migrate-posts.mjs`, `tests/redirects.test.ts`
- Modify: `astro.config.mjs` (`redirects`), `public/` (imagens)
- Remove: o post de exemplo da Task 8

**Interfaces:**
- Produces: `redirects` em `astro.config.mjs` mapeando cada URL antiga para `/pt/blog/<slug>/`; módulo `scripts/legacy-map.mjs` exportando `LEGACY_MAP: Record<string,string>` (ex.: `'/openia/': '/pt/blog/openia/'`), importado pelo config e pelo teste.
- Consumes: `_legacy/*-post/index.md`, `_legacy/curva/index.md`, `_legacy/openia/index.md` e imagens em `public/legacy-img/`.

- [ ] **Step 1:** Teste: para cada chave de `LEGACY_MAP`, o valor começa com `/pt/blog/` e existe `src/content/blog/<slug>.md`; para cada imagem referenciada em qualquer post migrado (`![](...)` ou `<img src=...>`), o arquivo existe em `public/`.
- [ ] **Step 2:** Confirme falha.
- [ ] **Step 3:** Escreva `scripts/migrate-posts.mjs`: lê cada `_legacy/<pasta>/index.md`, extrai título (primeiro `# ` ou o `<title>` do HTML da pasta), data (do HTML: "published on DD-MM-YYYY"), resumo (primeiro parágrafo), gera frontmatter (`lang: pt`, `translationKey: <slug>`, `tags`, `draft: false`) e copia imagens referenciadas para `public/blog/<slug>/`, reescrevendo os caminhos. Slugs: `curva`, `openia`, `primeiro-post`, `segundo-post`, `terceiro-post`, `quatro-post`, `quinto-post`, `sexto-post`, `setimo-post`, `oitavo-post`, `nove-post`, `dez-post` (confira os nomes reais em `_legacy/`). Dê títulos legíveis quando o post só tiver o slug; liste no relatório do script os posts sem data para o autor revisar.
- [ ] **Step 4:** Rode o script; revise manualmente o frontmatter de cada arquivo gerado. Remova o post de exemplo.
- [ ] **Step 5:** Configure `redirects` a partir de `LEGACY_MAP`.
- [ ] **Step 6:** `npm test`; `npm run build`; verifique em `dist/openia/index.html` a presença do meta refresh para `/pt/blog/openia/`, e `dist/pt/blog/openia/index.html` renderizando.
- [ ] **Step 7: Commit** `feat: migrate legacy posts and add redirects`

---

### Task 11: Download do currículo

**Files:**
- Create: `src/components/CvButton.astro`, `src/lib/cv.ts`, `public/cv/.gitkeep`
- Modify: `Hero.astro`, `Footer.astro`, `sobre.astro` (usam `CvButton`)
- Test: `tests/cv.test.ts`

**Interfaces:**
- Produces: `cvFor(locale: Locale, available: string[]): { href: string; lang: Locale } | null` em `src/lib/cv.ts` — procura `cv_<locale>_public.pdf` em `available`; se não houver, tenta `cv_en_public.pdf`; senão `null`. `CvButton` props `{ locale: Locale }`; não renderiza nada quando `cvFor` é `null`. A lista `available` vem de `fs.readdirSync('public/cv')` no build.

- [ ] **Step 1:** Testes: `cvFor('pt',['cv_en_public.pdf'])` → `{href:'/cv/cv_en_public.pdf', lang:'en'}`; `cvFor('es',['cv_es_public.pdf','cv_en_public.pdf'])` → ES; `cvFor('pt',[])` → `null`; `cvFor('pt',['cv_en.pdf'])` → `null` (o original **nunca** é oferecido).
- [ ] **Step 2:** Confirme falha; implemente.
- [ ] **Step 3:** `CvButton` mostra "Baixar currículo · PDF · EN" com tamanho do arquivo; atributo `download`. Ligue nos três lugares.
- [ ] **Step 4:** Verifique o build **sem** PDF em `public/cv/`: nenhum botão no HTML. Peça ao autor o `cv_en_public.pdf` e, ao receber, copie para `public/cv/` e confirme o botão e o link.
- [ ] **Step 5:** `npm test` e `npm run build`. Rode os testes de privacidade (detector de telefone em `tests/helpers/privacy.ts`) — Esperado: sem resultados.
- [ ] **Step 6: Commit** `feat: public CV download button`

---

### Task 12: Deploy, 404, QA final e documentação

**Files:**
- Create: `.github/workflows/deploy.yml`, `src/pages/404.astro`, `README.md` (substitui o antigo), `scripts/check-links.mjs`
- Test: `tests/links.test.ts` (roda `check-links` contra `dist/`)

**Interfaces:**
- Produces: `findBrokenLinks(distDir: string): string[]` em `scripts/check-links.mjs` — percorre os HTML de `dist/`, resolve links internos (`href`/`src` iniciando em `/`) e devolve os que não correspondem a arquivo; ignora `#`, `mailto:`, `http(s)://`.

- [ ] **Step 1:** Teste: após `npm run build`, `findBrokenLinks('dist')` devolve `[]`.
- [ ] **Step 2:** Confirme falha; implemente o script. Corrija quaisquer links quebrados encontrados.
- [ ] **Step 3:** `404.astro` em PT/EN/ES curto (o idioma vem do prefixo da URL via script; padrão PT). `deploy.yml`: `actions/checkout`, `actions/setup-node` (LTS), `npm ci`, `npm test`, `npm run build`, `actions/upload-pages-artifact` (`dist`), `actions/deploy-pages`; permissões `pages: write`, `id-token: write`; gatilho `push` em `main`.
- [ ] **Step 4:** Lighthouse (via navegador do app ou `npx lighthouse`) em `/pt/`, `/pt/blog/`, `/pt/livro/`: acessibilidade ≥ 90 e desempenho ≥ 90; corrija o que ficar abaixo.
- [ ] **Step 5:** Revisão no navegador: 3 idiomas × claro/escuro × 375px e 1280px; teste desligando JS em `/`; teste de `prefers-reduced-motion`.
- [ ] **Step 6:** `README.md` curto em PT: como rodar, como adicionar post, como adicionar capítulo, como atualizar publicações, como publicar.
- [ ] **Step 7:** `npm test`, `npm run build`. Esperado: tudo passa.
- [ ] **Step 8: Commit** `chore: deploy workflow, 404 page, link checker and docs`
- [ ] **Step 9 (com o autor):** criar/ligar o repositório remoto `jerfsonbruno/jerfsonbruno.github.io`, `git push`, e em Settings → Pages escolher "GitHub Actions". Confirmar o site no ar.

---

## Self-Review

- **Spec coverage:** páginas (Tasks 6–9), idiomas e fallback (3, 4, 8), paleta (2), currículo (11), privacidade (7, 11), migração e redirects (10), deploy (12), verificação (12). Sem "Na mídia" nem newsletter ativa, conforme o fora de escopo.
- **Consistência de tipos:** `Locale`, `Listed`, `Entry`, `Pub`/`Talk`/`Committee` são definidos uma vez (Tasks 3, 4, 6) e referenciados pelas demais. `cvFor`, `bookProgress`, `computeStats`, `formatCitation` têm uma única definição cada.
- **Pontos que dependem do autor:** foto real (Task 6 usa provisória), `cv_en_public.pdf` (Task 11), título do livro (Task 9), revisão EN/ES (Tasks 6–7), repositório remoto e Pages (Task 12).

---

### Task 13 (added during execution): Polimento pós-revisão

Itens recolhidos pelas revisões das Tasks 1-12 e pelo controlador, todos pequenos e sem mudar o design aprovado:
1. Mostrar as apresentações em congressos (talks `oral`/`poster`) na página Publicações (seção "Apresentações em congressos"), já que a home as conta.
2. Datas e períodos do currículo localizados (hoje "Aug/2026", "May/2026–Aug/2026", "Jun–Dec/2019" ficam em inglês em PT/ES).
3. Feed RSS do blog (`/pt/rss.xml`, `/en/rss.xml`, `/es/rss.xml` ou um único `/rss.xml`) com `@astrojs/rss`, `<link rel="alternate" type="application/rss+xml">` no head e redirecionamento dos feeds antigos `/index.xml` e `/posts/index.xml`.
4. Menu da 404 no idioma da URL (ou links neutros).
5. Resumo do post `visualizacao-de-dados-ggplot2` (começa com "- ").
6. Workflow: rodar `npm run build` antes de `npm test` para o teste de dist contar.
