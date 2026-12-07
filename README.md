# jerfsonbruno.github.io

Site pessoal de Jerfson Bruno (pesquisa, publicações, ensino, blog e livro), em português, inglês e espanhol. Feito com [Astro](https://astro.build), TypeScript e Vitest.

## Como rodar

```sh
npm install
npm run dev      # servidor local em http://localhost:4321
npm test         # testes (Vitest)
npm run build    # gera o site estático em dist/
node scripts/check-links.mjs dist   # procura links internos quebrados
```

## Onde fica cada coisa

| O quê | Onde |
| --- | --- |
| Páginas | `src/pages/[locale]/` (home, pesquisa, publicações, ensino, sobre, blog, livro) e `src/pages/404.astro` |
| Textos da interface (pt/en/es) | `src/i18n/*.json` |
| Dados do currículo | `src/data/*.yaml` |
| Posts do blog | `src/content/blog/` |
| Capítulos do livro | `src/content/livro/` |
| Cores e tokens | `src/styles/tokens.css` |
| Redirects das URLs antigas (Hugo) | `scripts/legacy-map.mjs` |
| Site antigo (arquivo) | `_legacy/`, pode ser apagado quando você se sentir seguro |

A pasta `.superpowers/` (notas de trabalho) está no `.gitignore`.

## Adicionar um post

Crie `src/content/blog/meu-post.md` (ou `.mdx`):

```md
---
title: "Título do post"
date: 2026-10-02
tags: ["R", "Estatística"]
lang: pt              # pt, en ou es
translationKey: meu-post   # mesmo valor em todas as traduções do post
draft: false          # true esconde o post do site
summary: "Uma frase que aparece na listagem e nas buscas."
---

Texto em Markdown. Fórmulas com `$...$` e `$$...$$` (KaTeX).
```

Para publicar uma tradução, crie outro arquivo com o mesmo `translationKey` e o `lang` correspondente. Quem lê em um idioma sem tradução vê o post em português com um aviso.

## Adicionar um capítulo do livro

Crie `src/content/livro/03-titulo.md`:

```md
---
title: "Título do capítulo"
chapter: 3
lang: pt
translationKey: cap-03
draft: false          # padrão é true: capítulos nascem como rascunho
summary: "Resumo curto."
---
```

O livro está escondido por enquanto (`visible: false` em `src/data/book.yaml`): não há menu, seção na home, rotas `/livro/` nem entradas no sitemap. Para mostrá-lo de novo, troque para `visible: true`.

O número total de capítulos (barra de progresso) e a newsletter ficam em `src/data/book.yaml`. Para ligar a newsletter, ponha `enabled: true` e a URL do formulário em `action`.

## Atualizar publicações, projetos e ensino

Edite os arquivos YAML em `src/data/`: `publications.yaml`, `projects.yaml`, `teaching.yaml` (aulas, palestras, bancas), `work.yaml`, `education.yaml`, `awards.yaml`, `service.yaml`. Rode `npm test`: os testes validam o formato.

Resumo, palavras-chave, citações e acesso aberto dos artigos vêm do OpenAlex (API aberta, sem chave) e ficam guardados em `src/data/openalex.json`. Para atualizar, rode manualmente `node scripts/fetch-openalex.mjs` e faça commit do JSON; o build nunca chama a API. Artigos recentes ainda sem registro ficam só com a data da consulta.

## Currículo em PDF e Lattes

- Coloque somente versões públicas em `public/cv/`: `cv_pt_public.pdf`, `cv_en_public.pdf`, `cv_es_public.pdf`. Nunca o original com telefone ou contatos de referências. O botão de download só aparece quando o PDF existe.
- A URL do Lattes fica em `src/lib/site.ts` (`LATTES_URL`) e aparece no rodapé e na página Sobre.

## Publicar

O workflow [`.github/workflows/deploy.yml`](.github/workflows/deploy.yml) testa, constrói, verifica links e publica no GitHub Pages a cada push em `main` (também pode ser disparado manualmente). O site já está no ar em [https://jerfsonbruno.github.io](https://jerfsonbruno.github.io), em português, inglês e espanhol (`/pt/`, `/en/` e `/es/`).

A fonte do GitHub Pages deste repositório é **GitHub Actions** (Settings → Pages → Source). Para republicar, faça push em `main` e acompanhe a aba Actions.
