# Pendências do autor

Coisas que só você pode fazer ou decidir. Nada aqui impede o site de funcionar.

## Antes de publicar

- [ ] **Currículo público.** O `cv_en.pdf` original tem seu telefone e os e-mails das referências, então ele **não** foi copiado para o site. Gere uma versão sem telefone e sem a seção *References* e salve em `public/cv/cv_en_public.pdf` (também `cv_pt_public.pdf` e `cv_es_public.pdf`, se quiser). Enquanto não houver arquivo, o botão "Baixar currículo" fica escondido.
- [ ] **Foto real.** A foto atual (`public/img/avatar.png`) é o avatar do site antigo.
- [ ] **Livro (escondido por enquanto).** Para mostrar o livro de novo (menu, home, rotas `/livro/` e sitemap), troque `visible: false` por `visible: true` em `src/data/book.yaml`. Antes disso, defina o título e número de capítulos em `src/data/book.yaml` (hoje "Título provisório", 10). Trocar ou apagar os capítulos de exemplo em `src/content/livro/` (`01-introducao.md`, `02-conceitos.md`).
- [ ] **Revisar os textos em inglês e espanhol** (home, páginas fixas e descrições do currículo). Foram escritos por IA a partir do português e do currículo.

## Dados do currículo que ficaram de fora

O PDF do currículo estava cortado na margem nestes itens, e não foram inventados. Se quiser, me passe os dados completos:

- Palestra "What a Statistician Can Do in the Job Market: Trajectory, Methodology and Challenges", *Statistician's Day – UAEST/UFCG*: faltam **ano** e cidade.
- Curso "Bridging Course on Algebraic Expressions, Functions, Polynomial Operations and Trigonometry", *24th ENAPET*: faltam **ano** e cidade (parece ser Natal/RN).
- Pôster no *25th SINAPE* sobre possíveis casos de subnotificação de COVID-19 em síndrome respiratória aguda grave: falta o **final do título**.
- **DOIs** dos artigos (o currículo não tem). Basta preencher o campo `doi` em `src/data/publications.yaml`.

## Decisões que tomei por você (desfaça se discordar)

- Removi **3 e-mails de terceiros** que estavam em 3 posts migrados (dois do Prof. Getúlio, um da Profa. Amanda). Os nomes ficaram. Está no commit `b5a2125` e dá para reverter.
- Os posts antigos receberam **tags e títulos descritivos** inferidos do conteúdo (ex.: `primeiro-post` virou `coronavirus-no-mundo`), e as datas vêm do site antigo. Confira em `src/content/blog/`.
- No post `ox-vs-r-distribuicao-gamma`, só reformatei os blocos `$$` das fórmulas para o KaTeX renderizar. O texto não mudou.
- A barra de progresso do topo e as curvas da home usam as três cores de destaque. O azul está só no blog e no restante da interface é usado com moderação.

## Para publicar (passo a passo no README)

1. Criar o remoto e fazer backup do `main` atual, que tem o site Hugo antigo.
2. Em *Settings → Pages*, escolher **GitHub Actions** como fonte.
3. Quando estiver seguro, apagar a pasta `_legacy/` (o site antigo; ela ainda contém um e-mail de referência).

## Backlog (opcional)

Converter o GIF do post `openia` (690 KB) para vídeo ou WebP; redirecionar `/page/2/`, `/tags/` e `/categories/` antigos; fechar o menu do celular com Esc; pequenos testes extras anotados nas revisões.
