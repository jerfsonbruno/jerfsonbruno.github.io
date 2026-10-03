# Redesign do site pessoal de Jerfson Bruno: design

Data: 2026-10-02
Status: aprovado pelo autor em 2026-10-02 (com duas revisões: paleta grafite e download do currículo)

## 1. Objetivo

Reativar `jerfsonbruno.github.io`, parado desde março de 2023 (Hugo + tema LoveIt), com uma identidade nova.

Propósito: site pessoal de professor e pesquisador, com **home de apresentação forte** e **blog em destaque**, mais uma **seção para um livro** que o autor vai escrever. O site do Willams Batista foi apenas o gatilho para a ideia, **não é referência de design**.

Critérios de sucesso:
- A primeira coisa que o visitante vê é quem é o Jerfson (foto, apresentação), não um menu ou lista de posts.
- Funciona em **PT, EN e ES** desde o início.
- Os dados exibidos (números, publicações, cargos) vêm do currículo (`cv_en.pdf`), sem valores inventados.
- Os posts antigos continuam acessíveis e as URLs antigas redirecionam.
- Publica no GitHub Pages no mesmo endereço.

## 2. Decisões já tomadas

| Tema | Decisão |
|---|---|
| Ferramenta | **Astro** (substitui o Hugo) |
| Idiomas | PT, EN, ES |
| Hospedagem | GitHub Pages, via GitHub Actions |
| Identidade visual | **Grafite/preto/cinza** (revisado após a aprovação: o azul-noite do protótipo ficou azul demais). Escuro: fundo `#0e0f11`, superfícies `#17191c`, linhas `#2a2d32`, texto `#f2f0eb`, texto suave `#9a9ea6`. Claro: papel cinza-quente (`#f4f3f0`, superfícies brancas, texto `#16171a`). Acentos: âmbar (pesquisa), **azul suave `#6ea8fe` só no blog** (o único toque de azul) e coral (livro). Serifa Fraunces + sans Inter; modo claro e escuro |
| Currículo | Botão **"Baixar currículo"** na home (destaque), na página Sobre e no rodapé. Arquivo em `public/cv/`; versão em inglês agora, PT/ES quando existirem |
| Home | Apresentação com foto no topo; curvas de densidade animadas ao fundo |
| Seção "Na mídia" | **Fora do escopo** (decisão do autor) |
| Livro | Seção própria dentro do mesmo site |

O protótipo aprovado visualmente é `.superpowers/brainstorm/68778-1790984711/content/proposal-home-v4.html`. Serve de guia para HTML/CSS/JS do tema.

## 3. Páginas

Cada página existe em `/pt/`, `/en/` e `/es/`.

| Página | Conteúdo |
|---|---|
| Início | Apresentação com foto, linha animada, números reais, pesquisa, últimos posts, livro |
| Pesquisa | Linhas e projetos de pesquisa |
| Publicações | Artigos, capítulos, trabalhos completos, resumos, propriedade intelectual; DOI e "copiar citação" |
| Ensino | Cursos e palestras, orientações e bancas (só tema e curso) |
| Blog | Lista com busca, filtro por tema e tempo de leitura; página de cada post |
| Livro | Capa, progresso, lista de capítulos, leitura de cada capítulo |
| Sobre | Trajetória, formação, atuação profissional, contato |
| 404 | Mensagem simples com links úteis |

**Idiomas**
- `/` redireciona para o idioma do navegador, com PT como padrão. O seletor fica no cabeçalho e guarda a escolha.
- Páginas fixas existem nos três idiomas. Os textos EN/ES são escritos por Claude a partir do PT e do currículo, e o autor revisa (o currículo declara inglês e espanhol em nível básico a intermediário; textos curtos e simples).
- Posts e capítulos não precisam existir nos três. Se faltar a tradução, o item aparece na lista com aviso "disponível em português" e leva à versão existente.

**Privacidade (fora do site):** telefone, e-mails das referências do currículo e nomes de alunos. Mantêm-se: e-mail do autor, Lattes, ORCID, GitHub, LinkedIn.

**Download do currículo**
- O botão aparece na home (ao lado de "Ler o blog" e "Conhecer o livro"), no topo da página Sobre e no rodapé. Mostra idioma e tamanho do arquivo (ex.: "Baixar currículo · PDF · EN").
- **Atenção à privacidade:** o `cv_en.pdf` original contém telefone e e-mails de referências. O site só publica uma **versão pública** sem esses dados. O autor gera essa versão (removendo telefone e a seção References no arquivo-fonte do currículo) e a entrega como `cv_en_public.pdf`. Até lá, o botão fica desligado, sem publicar o original.

## 4. Tecnologia

- **Astro**, TypeScript, CSS próprio (sem framework de estilo). Saída 100% estática.
- **Conteúdo:** content collections do Astro.
  - `blog` e `livro` (capítulos): Markdown/MDX com frontmatter (título, data, tema, idioma, rascunho, tempo de leitura calculado).
  - Fórmulas com KaTeX (`remark-math` + `rehype-katex`).
- **Dados estruturados** em YAML, preenchidos a partir do currículo: publicações, projetos, ensino, atuação profissional, números de destaque.
- **Textos de interface** em um dicionário por idioma (`pt`, `en`, `es`).
- **Fontes** Fraunces e Inter hospedadas localmente.
- **Componentes principais:** cabeçalho com seletor de idioma e tema; destaque (hero) com foto; `DensityCurves` (canvas, respeita `prefers-reduced-motion`); cartão; lista de posts com busca/filtro (JS no cliente, sem servidor); capa do livro e barra de progresso; rodapé.
- **Comportamento do visual:** revelação ao rolar (IntersectionObserver), contadores animados, barra de progresso de rolagem. Tudo com fallback sem JS e sem animação para quem reduz movimento.
- **Foto:** o autor fornecerá uma foto real. Até lá, o `avatar.png` antigo serve de provisório. A foto do currículo é candidata.
- **Formulário de aviso do livro:** componente pronto e **desligado** por padrão. Ativa-se quando o autor escolher um serviço de newsletter.

## 5. Estrutura de pastas (alvo)

```
/                     raiz do projeto Astro
  src/
    content/blog/     posts (md/mdx)
    content/livro/    capítulos
    data/             publications.yaml, projects.yaml, teaching.yaml, work.yaml, stats.yaml
    i18n/             pt.json, en.json, es.json
    components/ layouts/ pages/ styles/
  public/             imagens migradas, fontes, favicon
  _legacy/            HTML compilado do Hugo (backup; o autor apaga quando quiser)
  .github/workflows/  deploy.yml
  docs/superpowers/   spec e plano
```

## 6. Migração do conteúdo antigo

- Os `index.md` dos posts (`primeiro-post` … `dez-post`, `curva`, `openia`) e as imagens soltas na raiz vão para `src/content/blog/` e `public/`, com caminhos de imagem corrigidos.
- Redirecionamentos das URLs antigas: por exemplo `/openia/` → `/pt/blog/openia/`. Gerados como páginas de redirecionamento estáticas.
- Os arquivos compilados do Hugo vão para `_legacy/` (não são apagados).
- A seção "Sobre" antiga, vazia, é substituída pela nova.

## 7. Publicação

- GitHub Action constrói e publica no GitHub Pages a cada push em `main`.
- Passos do autor: (1) transformar esta pasta em repositório Git ligado a `jerfsonbruno/jerfsonbruno.github.io`; (2) em Settings → Pages, escolher "GitHub Actions" como fonte. Claude guia ambos.
- O endereço não muda. Domínio próprio não está no escopo.
- `.superpowers/` entra no `.gitignore`.

## 8. Verificação

- `astro build` sem erros nem avisos.
- Verificação de links internos quebrados e dos redirecionamentos antigos.
- Revisão no navegador: três idiomas, claro e escuro, celular e desktop.
- Lighthouse: acessibilidade e desempenho sem alertas graves (meta: ≥ 90 em ambos).
- Conferência dos dados exibidos contra o currículo.

## 9. Fora do escopo

Seção "Na mídia", comentários nos posts, índice de busca no servidor, modo offline, PDF do livro, domínio próprio, newsletter ativa.

## 10. Pontos que dependem do autor (não bloqueiam o plano)

- Foto real.
- Versão pública do currículo (sem telefone nem referências); versões em PT e ES, se quiser.
- Revisão dos textos EN e ES.
- Título e resumo do livro, e quantos capítulos planeja.
- Atuação profissional atual: o currículo lista OpinData, OpinForm e institutos; buscas públicas citam também BCB Consultoria/BCB Inteligência. Confirmar o que entra na página Sobre.
- Escolha do serviço de newsletter, quando quiser ativar.
