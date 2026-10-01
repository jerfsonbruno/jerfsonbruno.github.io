# jerfsonbruno.github.io

Site pessoal de Jerfson Bruno, publicado com GitHub Pages. É HTML estático, sem Hugo nem tema.

## Como editar

O código-fonte fica em `src/`. Depois de editar, gere o site e envie os arquivos:

```bash
python3 src/build.py
```

- `src/build.py` define as páginas (início, pesquisa, textos, sobre), os textos em português e inglês, a formação e os links.
- `src/posts/<slug>/content.html` é o corpo de cada texto; `meta.json` guarda título e data.
- `assets/css/site.css`, `assets/js/` e `assets/fonts/` são o estilo, os scripts e as fontes (KaTeX e fontes ficam no próprio repositório, sem CDN).

## Novo texto

1. Crie `src/posts/<slug>/meta.json` com `slug`, `title`, `date` (AAAA-MM-DD), `listed` e `lang`.
2. Escreva o corpo em `src/posts/<slug>/content.html`. Fórmulas usam `$...$` e `$$...$$`.
3. Adicione uma linha com o resumo em `DESC` dentro de `src/build.py`.
4. Rode `python3 src/build.py`.

Os endereços antigos (`/openia/`, `/dez-post/` e os demais) continuam funcionando.
