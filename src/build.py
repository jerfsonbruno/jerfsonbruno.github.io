#!/usr/bin/env python3
"""Static site generator for jerfsonbruno.github.io.

Run from anywhere:  python3 src/build.py
Reads  src/posts/<slug>/{meta.json,content.html}  and writes plain HTML into the repo root.
Posts are Portuguese; the interface exists in Portuguese (/) and English (/en/).
"""
import html
import json
import os
import re
from datetime import date

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))
SITE = "https://jerfsonbruno.github.io"
NAME = "Jerfson Bruno"
EMAIL = "jerfson35@gmail.com"
LINKS = [
    ("GitHub", "https://github.com/jerfsonbruno"),
    ("LinkedIn", "https://www.linkedin.com/in/jerfsonbruno/"),
    ("Google Scholar", "https://scholar.google.com/citations?user=jFGLmGUAAAAJ"),
]
MONTHS = {
    "pt": ["jan", "fev", "mar", "abr", "mai", "jun", "jul", "ago", "set", "out", "nov", "dez"],
    "en": ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"],
}

# One-line summaries, (pt, en).
DESC = {
    "openia": ("Como chamar a API da OpenAI a partir do R com o pacote openai.",
               "How to call the OpenAI API from R with the openai package."),
    "curva": ("O método de máxima curvatura para interpolar dados em R, usado em campos geofísicos.",
              "The maximum curvature method for interpolating data in R, used in geophysical fields."),
    "oitavo-post": ("K-médias para dados de tamanho e forma em espaços não euclidianos. Apresentado no CNMAC e no Conapesc 2022.",
                    "K-means for size-and-shape data in non-Euclidean spaces. Presented at CNMAC and Conapesc 2022."),
    "setimo-post": ("Introdução à análise estatística de forma e um método de classificação para formas planas. Apresentado no CNMAC e no Conapesc 2022.",
                    "An introduction to statistical shape analysis and a classification method for planar shapes. Presented at CNMAC and Conapesc 2022."),
    "dez-post": ("Casos de SRAG no Brasil e em Pernambuco ao longo de dez anos, com previsões por Holt-Winters e ARIMA.",
                 "Severe acute respiratory syndrome (SRAG) cases in Brazil and Pernambuco over ten years, with Holt-Winters and ARIMA forecasts."),
    "quinto-post": ("Otimização não linear para estimar os parâmetros da distribuição gama, comparando R e Ox.",
                    "Nonlinear optimization for the gamma distribution's parameters, comparing R and Ox."),
    "sexto-post": ("Expansão de Edgeworth aplicada a dados simulados da distribuição Lomax.",
                   "Edgeworth expansion applied to data simulated from the Lomax distribution."),
    "primeiro-post": ("Uma olhada na crise do coronavírus e no conjunto de dados Novel Corona Virus 2019, do Kaggle.",
                      "A look at the coronavirus crisis and the Novel Corona Virus 2019 dataset from Kaggle."),
    "terceiro-post": ("Como voltagem e temperatura afetam o tempo médio de resistência de vidros, com modelos lineares generalizados.",
                      "How voltage and temperature affect the mean lifetime of glass, using generalized linear models."),
    "nove-post": ("Desempenho e concordância dos testes de normalidade mais usados, com e sem outliers. Apresentado no Conapesc 2019.",
                  "Performance and agreement of popular normality tests with and without outliers. Presented at Conapesc 2019."),
    "segundo-post": ("Visualização de dados com a gramática de gráficos do ggplot2.",
                     "Data visualization with the ggplot2 grammar of graphics."),
    "quatro-post": ("Um projeto de ciência de dados do início ao fim: classificar tumores de mama como malignos ou benignos.",
                    "A data science project from start to finish: classifying breast tumors as malignant or benign."),
}

AREAS = [
    {
        "key": "spatial", "related": ["curva"],
        "pt": {"title": "Estatística espacial", "when": "Doutorado, em andamento",
               "short": "Modelos para dados que dependem do lugar onde foram medidos: dependência entre pontos vizinhos, interpolação e a incerteza das previsões.",
               "long": "É a ênfase do meu doutorado na UFPE. A figura da página inicial mostra o problema em miniatura: com poucas observações, qual é a superfície mais provável entre elas e o quanto podemos confiar nela?"},
        "en": {"title": "Spatial statistics", "when": "PhD, in progress",
               "short": "Models for data that depend on where they were measured: dependence between nearby points, interpolation, and the uncertainty of predictions.",
               "long": "This is the focus of my PhD at UFPE. The figure on the home page shows the problem in miniature: given a few observations, what is the most likely surface between them, and how far can we trust it?"},
    },
    {
        "key": "shape", "related": ["oitavo-post", "setimo-post"],
        "pt": {"title": "Análise estatística de formas", "when": "Mestrado, UFPE",
               "short": "Agrupamento de objetos descritos pela forma, que vivem em espaços não euclidianos. Apresentado no CNMAC e no Conapesc 2022.",
               "long": "No mestrado, estudei como agrupar formas planas sem supervisão, adaptando o K-médias a espaços não euclidianos. O trabalho foi apresentado no CNMAC e no Conapesc 2022, com orientação do Prof. Dr. Getúlio José Amorim do Amaral."},
        "en": {"title": "Statistical shape analysis", "when": "Master's, UFPE",
               "short": "Clustering objects described by their shape, which live in non-Euclidean spaces. Presented at CNMAC and Conapesc 2022.",
               "long": "During my master's I studied how to cluster planar shapes without supervision, adapting K-means to non-Euclidean spaces. The work was presented at CNMAC and Conapesc 2022, advised by Prof. Dr. Getúlio José Amorim do Amaral."},
    },
    {
        "key": "ts", "related": ["dez-post"],
        "pt": {"title": "Séries temporais", "when": "Graduação, UFCG",
               "short": "Previsão com Holt-Winters e ARIMA, aplicada a casos de síndrome respiratória aguda grave no Brasil e em Pernambuco.",
               "long": "Foi a ênfase da minha graduação. O texto sobre SRAG compara dez anos de casos no Brasil e em Pernambuco para investigar uma possível subnotificação de COVID-19, e prevê as seis semanas seguintes com dois modelos."},
        "en": {"title": "Time series", "when": "Bachelor's, UFCG",
               "short": "Forecasting with Holt-Winters and ARIMA, applied to severe acute respiratory syndrome cases in Brazil and Pernambuco.",
               "long": "This was the focus of my undergraduate degree. The SRAG text compares ten years of cases in Brazil and Pernambuco to look for COVID-19 underreporting, and forecasts the next six weeks with two models."},
    },
    {
        "key": "inference", "related": ["quinto-post", "sexto-post", "nove-post"],
        "pt": {"title": "Inferência e computação estatística", "when": "Disciplinas e projetos",
               "short": "Otimização numérica, expansões assintóticas e estudos de simulação, em R e Ox.",
               "long": "Trabalhos de disciplinas e projetos: estimação por otimização não linear, expansões de Edgeworth e simulações para comparar testes de normalidade, com o código em R e, às vezes, em Ox."},
        "en": {"title": "Inference and statistical computing", "when": "Coursework and projects",
               "short": "Numerical optimization, asymptotic expansions, and simulation studies, in R and Ox.",
               "long": "Coursework and projects: estimation by nonlinear optimization, Edgeworth expansions, and simulations comparing normality tests, with code in R and sometimes Ox."},
    },
]

EDUCATION = [
    {"pt": ("Bacharelado em Estatística", "Universidade Federal de Campina Grande. Ênfase em séries temporais.", ""),
     "en": ("B.Sc. in Statistics", "Federal University of Campina Grande. Focus on time series.", "")},
    {"pt": ("Mestrado em Estatística", "Universidade Federal de Pernambuco. Ênfase em análise estatística de formas.", ""),
     "en": ("M.Sc. in Statistics", "Federal University of Pernambuco. Focus on statistical shape analysis.", "")},
    {"pt": ("Doutorado em Estatística", "Universidade Federal de Pernambuco. Ênfase em estatística espacial.", "Em andamento"),
     "en": ("Ph.D. in Statistics", "Federal University of Pernambuco. Focus on spatial statistics.", "In progress")},
]

T = {
    "pt": {
        "html_lang": "pt-BR", "skip": "Ir para o conteúdo", "home_title": "Jerfson Bruno | Estatística espacial",
        "nav": {"research": "Pesquisa", "posts": "Textos", "about": "Sobre"},
        "theme": "Alternar tema claro e escuro", "lang_label": "Idioma",
        "role": "Doutorando em Estatística na UFPE",
        "bio": "Pesquiso estatística espacial: como modelar e prever dados que dependem do lugar onde foram medidos. Antes, estudei séries temporais e análise estatística de formas.",
        "cta_research": "Ver pesquisa", "cta_posts": "Ler textos",
        "field_label": "Superfície interpolada por krigagem a partir de pontos de observação",
        "field_cap": "Krigagem simples com covariância exponencial. Os pontos são observações e as faixas de cor, a superfície prevista. Clique no campo para adicionar uma observação.",
        "field_add": "Adicionar observação", "field_reset": "Reiniciar",
        "research": "Pesquisa", "research_lede": "Quatro frentes de trabalho, com os textos relacionados a cada uma.",
        "all_research": "Detalhes da pesquisa", "related": "Textos relacionados",
        "recent": "Textos recentes", "all_posts": "Todos os textos",
        "education": "Formação", "contact": "Contato", "contact_lede": "Para falar de pesquisa, orientação ou colaboração, escreva um e-mail.",
        "posts_title": "Textos", "posts_lede": "Anotações e trabalhos em análise de dados, modelagem estatística e aprendizado de máquina, com o código em R. Os textos estão em português.",
        "research_title": "Pesquisa",
        "about_title": "Sobre", "about_lede": "Estatístico e doutorando na Universidade Federal de Pernambuco.",
        "about_p": ["Sou estatístico, cientista de dados e pesquisador. Faço doutorado em Estatística na UFPE, com ênfase em estatística espacial.",
                    "Este site reúne meus trabalhos e anotações em análise de dados, modelagem estatística e aprendizado de máquina. Sempre que possível, compartilho o código em R, e às vezes em Python e Ox."],
        "elsewhere": "Onde me encontrar", "email_label": "E-mail",
        "back": "Todos os textos", "min": "min de leitura", "toc": "Neste texto",
        "prev": "Texto anterior", "next": "Próximo texto",
        "footer_blurb": "Estatística, dados e código.", "rss": "RSS",
        "nf_title": "Página não encontrada", "nf_home": "Página inicial", "nf_text": "O endereço não existe ou mudou de lugar. Volte para a página inicial ou veja a lista de textos.",
        "desc_home": "Jerfson Bruno, doutorando em Estatística na UFPE. Estatística espacial, séries temporais e análise estatística de formas, com textos e código em R.",
        "desc_research": "Pesquisa de Jerfson Bruno: estatística espacial, análise estatística de formas, séries temporais e computação estatística.",
        "desc_posts": "Textos de Jerfson Bruno sobre análise de dados, modelagem estatística e aprendizado de máquina, com código em R.",
        "desc_about": "Jerfson Bruno é estatístico e doutorando em Estatística na UFPE. Formação, links e contato.",
    },
    "en": {
        "html_lang": "en", "skip": "Skip to content", "home_title": "Jerfson Bruno | Spatial statistics",
        "nav": {"research": "Research", "posts": "Writing", "about": "About"},
        "theme": "Switch between light and dark theme", "lang_label": "Language",
        "role": "Ph.D. student in Statistics at UFPE",
        "bio": "I study spatial statistics: how to model and predict data that depend on where they were measured. Before that, I worked on time series and statistical shape analysis.",
        "cta_research": "See research", "cta_posts": "Read writing",
        "field_label": "A surface interpolated by kriging from observation points",
        "field_cap": "Simple kriging with an exponential covariance. Dots are observations and the color bands are the predicted surface. Click the field to add an observation.",
        "field_add": "Add observation", "field_reset": "Reset",
        "research": "Research", "research_lede": "Four lines of work, with the texts related to each.",
        "all_research": "Research details", "related": "Related texts (in Portuguese)",
        "recent": "Recent writing", "all_posts": "All writing",
        "education": "Education", "contact": "Contact", "contact_lede": "To talk about research, supervision, or collaboration, send an email.",
        "posts_title": "Writing", "posts_lede": "Notes and projects on data analysis, statistical modeling, and machine learning, with R code. The texts are written in Portuguese.",
        "research_title": "Research",
        "about_title": "About", "about_lede": "Statistician and Ph.D. student at the Federal University of Pernambuco.",
        "about_p": ["I am a statistician, data scientist, and researcher. I am doing a Ph.D. in Statistics at UFPE, focused on spatial statistics.",
                    "This site collects my projects and notes on data analysis, statistical modeling, and machine learning. Whenever possible I share the code in R, and sometimes in Python and Ox."],
        "elsewhere": "Elsewhere", "email_label": "Email",
        "back": "All writing", "min": "min read", "toc": "In this text",
        "prev": "Previous text", "next": "Next text",
        "footer_blurb": "Statistics, data, and code.", "rss": "RSS",
        "nf_title": "Page not found", "nf_home": "Home page", "nf_text": "This address does not exist or has moved. Go back to the home page or browse the writing.",
        "desc_home": "Jerfson Bruno, Ph.D. student in Statistics at UFPE. Spatial statistics, time series, and statistical shape analysis, with writing and R code.",
        "desc_research": "Research by Jerfson Bruno: spatial statistics, statistical shape analysis, time series, and statistical computing.",
        "desc_posts": "Writing by Jerfson Bruno on data analysis, statistical modeling, and machine learning, with R code (in Portuguese).",
        "desc_about": "Jerfson Bruno is a statistician and Ph.D. student in Statistics at UFPE. Education, links, and contact.",
    },
}

PATHS = {
    "pt": {"home": "/", "research": "/pesquisa/", "posts": "/posts/", "about": "/sobre/"},
    "en": {"home": "/en/", "research": "/en/research/", "posts": "/en/posts/", "about": "/en/about/"},
}
OTHER = {"pt": "en", "en": "pt"}

REDIRECTS = {
    "/sobre/sobremim/": "/sobre/", "/page/1/": "/posts/", "/page/2/": "/posts/",
    "/posts/page/1/": "/posts/", "/categories/": "/posts/", "/tags/": "/posts/",
}

e = html.escape


def load_posts():
    posts = []
    base = os.path.join(ROOT, "src", "posts")
    for slug in sorted(os.listdir(base)):
        mp = os.path.join(base, slug, "meta.json")
        if not os.path.exists(mp):
            continue
        meta = json.load(open(mp, encoding="utf8"))
        body = open(os.path.join(base, slug, "content.html"), encoding="utf8").read()
        # paragraph-length inline code is an author's note, not code
        body = re.sub(r"<p><code>([^<]{60,}?)</code></p>", r'<p class="note">\1</p>', body)
        text = re.sub(r"<pre.*?</pre>", " ", body, flags=re.S)
        text = re.sub(r"<[^>]+>", " ", text)
        words = len(re.findall(r"\w+", text))
        meta["body"] = body
        meta["minutes"] = max(1, round(words / 220))
        meta["desc_pt"], meta["desc_en"] = DESC[slug]
        posts.append(meta)
    posts.sort(key=lambda p: p["date"], reverse=True)
    return posts


def fmt_date(iso, lang):
    y, m, d = (int(x) for x in iso.split("-"))
    if lang == "pt":
        return f"{d} {MONTHS['pt'][m - 1]} {y}"
    return f"{MONTHS['en'][m - 1]} {d}, {y}"


ICON_SUN = ('<svg class="icon-sun" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" '
            'stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="4"/>'
            '<path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>')
ICON_MOON = ('<svg class="icon-moon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" '
             'stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/></svg>')


def layout(lang, *, title, desc, path, body, nav=None, alt=None, math=False, field=False,
           og_type="website", robots=None):
    t = T[lang]
    url = SITE + path
    cur = ' aria-current="page"'
    nav_html = "".join(
        f'<a href="{PATHS[lang][k]}"{cur if nav == k else ""}>{e(t["nav"][k])}</a>'
        for k in ("research", "posts", "about"))
    pt_href = alt if lang == "en" else path
    en_href = alt if lang == "pt" else path
    pt_el = (f'<span aria-current="true" lang="pt">PT</span>' if lang == "pt"
             else f'<a href="{pt_href}" hreflang="pt-BR" lang="pt">PT</a>')
    en_el = (f'<span aria-current="true" lang="en">EN</span>' if lang == "en"
             else f'<a href="{en_href}" hreflang="en" lang="en">EN</a>')
    hreflang = ""
    if alt is None:
        alt = PATHS[OTHER[lang]]["home"]
        pt_href = alt if lang == "en" else path
        en_href = alt if lang == "pt" else path
        pt_el = (f'<span aria-current="true" lang="pt">PT</span>' if lang == "pt"
                 else f'<a href="{pt_href}" hreflang="pt-BR" lang="pt">PT</a>')
        en_el = (f'<span aria-current="true" lang="en">EN</span>' if lang == "en"
                 else f'<a href="{en_href}" hreflang="en" lang="en">EN</a>')
    else:
        hreflang = (f'<link rel="alternate" hreflang="pt-BR" href="{SITE + pt_href}">'
                    f'<link rel="alternate" hreflang="en" href="{SITE + en_href}">')
    extra_css = '<link rel="stylesheet" href="/assets/katex/katex.min.css">' if math else ""
    scripts = ""
    if math:
        scripts += ('<script defer src="/assets/katex/katex.min.js"></script>'
                    '<script defer src="/assets/katex/auto-render.min.js"></script>')
    scripts += '<script defer src="/assets/js/site.js"></script>'
    if field:
        scripts += '<script defer src="/assets/js/field.js"></script>'
    robots_tag = f'<meta name="robots" content="{robots}">' if robots else ""
    links = "".join(f'<a href="{u}" rel="me">{n}</a>' for n, u in LINKS)
    full_title = title if title == t["home_title"] else f"{title} | {NAME}"
    return f"""<!doctype html>
<html lang="{t['html_lang']}" data-theme="dark">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{e(full_title)}</title>
<meta name="description" content="{e(desc)}">
<link rel="canonical" href="{url}">
{hreflang}{robots_tag}
<meta name="theme-color" content="#0b2234">
<meta name="color-scheme" content="dark light">
<meta property="og:type" content="{og_type}">
<meta property="og:site_name" content="{NAME}">
<meta property="og:title" content="{e(full_title)}">
<meta property="og:description" content="{e(desc)}">
<meta property="og:url" content="{url}">
<meta property="og:image" content="{SITE}/assets/og.png">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="/assets/favicon.svg" type="image/svg+xml">
<link rel="alternate" type="application/rss+xml" title="{NAME}" href="/index.xml">
<link rel="preload" href="/assets/fonts/bricolage-grotesque-latin-wght-normal.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="/assets/fonts/source-serif-4-latin-wght-normal.woff2" as="font" type="font/woff2" crossorigin>
<script>try{{var t=localStorage.getItem("theme");document.documentElement.setAttribute("data-theme",t==="light"?"light":"dark")}}catch(e){{}}</script>
<link rel="stylesheet" href="/assets/css/site.css">
{extra_css}
</head>
<body>
<a class="skip" href="#main">{e(t['skip'])}</a>
<header class="site-header">
  <div class="wrap">
    <a class="brand" href="{PATHS[lang]['home']}">{NAME}</a>
    <nav class="nav" aria-label="{e(t['nav']['posts'])}">{nav_html}</nav>
    <div class="tools">
      <div class="lang" role="group" aria-label="{e(t['lang_label'])}">{pt_el}{en_el}</div>
      <button class="icon-btn" id="theme-toggle" type="button" aria-label="{e(t['theme'])}">{ICON_SUN}{ICON_MOON}</button>
    </div>
  </div>
</header>
<main id="main">
{body}
</main>
<footer class="site-footer">
  <div class="wrap">
    <span>&copy; {date.today().year} {NAME}. {e(t['footer_blurb'])}</span>
    <div class="links">{links}<a href="mailto:{EMAIL}">{e(t['email_label'])}</a><a href="/index.xml">{e(t['rss'])}</a></div>
  </div>
</footer>
{scripts}
</body>
</html>
"""


def post_entry(p, lang, show_date=True):
    desc = p["desc_pt"] if lang == "pt" else p["desc_en"]
    hl = ' lang="pt-BR"' if lang == "en" else ""
    return (f'<li><a class="entry" href="/{p["slug"]}/"{hl}>'
            f'<span class="entry-title">{e(p["title"].strip())}</span>'
            f'<span class="entry-date">{fmt_date(p["date"], lang)}</span>'
            f'<p class="entry-desc">{e(desc)}</p></a></li>')


def post_link(slug, posts, lang):
    p = next(x for x in posts if x["slug"] == slug)
    hl = ' lang="pt-BR"' if lang == "en" else ""
    return f'<a href="/{slug}/"{hl}>{e(p["title"].strip().rstrip("."))}</a>'


def contact_block(lang):
    t = T[lang]
    items = "".join(f'<li><span class="k">{n}</span><a href="{u}" rel="me">{u.split("//")[1].rstrip("/")}</a></li>' for n, u in LINKS)
    return f"""<section class="section" id="contact">
<div class="wrap contact-grid">
  <div>
    <h2 class="title">{e(t['contact'])}</h2>
    <p style="font-family:var(--font-text);font-size:1.15rem;color:var(--muted);max-width:28em">{e(t['contact_lede'])}</p>
    <a class="email-big" href="mailto:{EMAIL}">{EMAIL}</a>
  </div>
  <ul class="contact-list">{items}</ul>
</div>
</section>"""


def education_html(lang):
    out = ""
    for ed in EDUCATION:
        name, where, tag = ed[lang]
        cls = ' class="current"' if tag else ""
        tag_html = f' <span class="tag">{e(tag)}</span>' if tag else ""
        out += f"<li{cls}><h3>{e(name)}</h3><p>{e(where)}{tag_html}</p></li>"
    return out


def page_home(lang, posts):
    t = T[lang]
    listed = [p for p in posts if p["listed"]]
    areas = "".join(
        f'<li class="area"><div><h3>{e(a[lang]["title"])}</h3><span class="when">{e(a[lang]["when"])}</span></div>'
        f'<div><p>{e(a[lang]["short"])}</p></div></li>' for a in AREAS)
    recent = "".join(post_entry(p, lang) for p in listed[:5])
    edu = education_html(lang)
    body = f"""<div class="wrap hero">
  <div>
    <h1>{NAME}</h1>
    <p class="role">{e(t['role'])}</p>
    <p class="bio">{e(t['bio'])}</p>
    <div class="actions">
      <a class="btn btn-primary" href="{PATHS[lang]['research']}">{e(t['cta_research'])}</a>
      <a class="btn btn-ghost" href="{PATHS[lang]['posts']}">{e(t['cta_posts'])}</a>
    </div>
  </div>
  <figure class="field">
    <div class="field-stage" id="field-stage"><canvas role="img" aria-label="{e(t['field_label'])}"></canvas></div>
    <div class="field-tools">
      <button class="btn btn-ghost btn-small" id="field-add" type="button">{e(t['field_add'])}</button>
      <button class="btn btn-ghost btn-small" id="field-reset" type="button">{e(t['field_reset'])}</button>
      <span class="field-count" id="field-count" aria-live="off"></span>
    </div>
    <figcaption>{e(t['field_cap'])}</figcaption>
  </figure>
</div>
<section class="section">
  <div class="wrap">
    <div class="section-head"><h2 class="title">{e(t['research'])}</h2><a class="more" href="{PATHS[lang]['research']}">{e(t['all_research'])}</a></div>
    <ul class="areas">{areas}</ul>
  </div>
</section>
<section class="section">
  <div class="wrap">
    <div class="section-head"><h2 class="title">{e(t['recent'])}</h2><a class="more" href="{PATHS[lang]['posts']}">{e(t['all_posts'])}</a></div>
    <ul class="ledger">{recent}</ul>
  </div>
</section>
<section class="section">
  <div class="wrap">
    <h2 class="title" style="margin-bottom:28px">{e(t['education'])}</h2>
    <ol class="timeline">{edu}</ol>
  </div>
</section>
{contact_block(lang)}"""
    return layout(lang, title=t["home_title"], desc=t["desc_home"], path=PATHS[lang]["home"], body=body,
                  alt=PATHS[OTHER[lang]]["home"], field=True)


def page_research(lang, posts):
    t = T[lang]
    rows = ""
    for a in AREAS:
        rel = " &middot; ".join(post_link(s, posts, lang) for s in a["related"])
        rows += (f'<li class="area"><div><h3>{e(a[lang]["title"])}</h3><span class="when">{e(a[lang]["when"])}</span></div>'
                 f'<div><p>{e(a[lang]["long"])}</p><p class="related">{e(t["related"])}: {rel}</p></div></li>')
    body = f"""<div class="wrap">
  <div class="page-head"><h1 class="page-title">{e(t['research_title'])}</h1><p class="lede">{e(t['research_lede'])}</p></div>
  <ul class="areas">{rows}</ul>
</div>
{contact_block(lang)}"""
    return layout(lang, title=t["research_title"], desc=t["desc_research"], path=PATHS[lang]["research"],
                  body=body, nav="research", alt=PATHS[OTHER[lang]]["research"])


def page_posts(lang, posts):
    t = T[lang]
    listed = [p for p in posts if p["listed"]]
    out, year = "", None
    for p in listed:
        y = p["date"][:4]
        if y != year:
            if year is not None:
                out += "</ul>"
            out += f'<h2 class="year">{y}</h2><ul class="ledger">'
            year = y
        out += post_entry(p, lang)
    out += "</ul>"
    body = f"""<div class="wrap">
  <div class="page-head"><h1 class="page-title">{e(t['posts_title'])}</h1><p class="lede">{e(t['posts_lede'])}</p></div>
  {out}
</div>"""
    return layout(lang, title=t["posts_title"], desc=t["desc_posts"], path=PATHS[lang]["posts"],
                  body=body, nav="posts", alt=PATHS[OTHER[lang]]["posts"])


def page_about(lang):
    t = T[lang]
    paras = "".join(f"<p>{e(p)}</p>" for p in t["about_p"])
    edu = education_html(lang)
    body = f"""<div class="wrap">
  <div class="page-head"><h1 class="page-title">{e(t['about_title'])}</h1><p class="lede">{e(t['about_lede'])}</p></div>
  <div class="prose-page">{paras}</div>
</div>
<section class="section">
  <div class="wrap">
    <h2 class="title" style="margin-bottom:28px">{e(t['education'])}</h2>
    <ol class="timeline">{edu}</ol>
  </div>
</section>
{contact_block(lang)}"""
    return layout(lang, title=t["about_title"], desc=t["desc_about"], path=PATHS[lang]["about"],
                  body=body, nav="about", alt=PATHS[OTHER[lang]]["about"])


def page_post(p, posts):
    lang = "pt"
    t = T[lang]
    listed = [x for x in posts if x["listed"]]
    nav_html = ""
    if p["listed"]:
        i = listed.index(p)
        newer = listed[i - 1] if i > 0 else None
        older = listed[i + 1] if i + 1 < len(listed) else None
        if older:
            nav_html += (f'<a class="prev" href="/{older["slug"]}/"><span class="dir">{e(t["prev"])}</span>'
                         f'<span class="ttl">{e(older["title"].strip())}</span></a>')
        else:
            nav_html += "<span></span>"
        if newer:
            nav_html += (f'<a class="next" href="/{newer["slug"]}/"><span class="dir">{e(t["next"])}</span>'
                         f'<span class="ttl">{e(newer["title"].strip())}</span></a>')
    body = f"""<div class="wrap">
  <header class="post-head">
    <a class="back" href="/posts/">{e(t['back'])}</a>
    <h1>{e(p['title'].strip())}</h1>
    <div class="post-meta"><time datetime="{p['date']}">{fmt_date(p['date'], 'pt')}</time><span>{p['minutes']} {e(t['min'])}</span></div>
  </header>
  <div class="post-layout">
    <article class="prose">
{p['body']}
    </article>
    <aside class="toc" id="toc" aria-label="{e(t['toc'])}"><strong>{e(t['toc'])}</strong><ol></ol></aside>
  </div>
  <nav class="post-nav" aria-label="{e(t['posts_title'])}">{nav_html}</nav>
</div>"""
    return layout(lang, title=p["title"].strip(), desc=p["desc_pt"], path=f"/{p['slug']}/", body=body, nav="posts",
                  alt="/en/posts/", math=True, og_type="article", robots=None if p["listed"] else "noindex")


def page_404():
    t = T["pt"]
    body = f"""<div class="wrap notfound">
  <h1 class="page-title">{e(t['nf_title'])}</h1>
  <p class="lede" style="font-family:var(--font-text);font-size:1.2rem;color:var(--muted);margin:16px 0 28px">{e(t['nf_text'])}</p>
  <div class="actions"><a class="btn btn-primary" href="/">{e(t['nf_home'])}</a>
  <a class="btn btn-ghost" href="/posts/">{e(t['posts_title'])}</a></div>
</div>"""
    return layout("pt", title=t["nf_title"], desc=t["nf_text"], path="/404.html", body=body, robots="noindex")


def redirect_page(target):
    url = SITE + target
    return (f'<!doctype html><html lang="pt-BR"><head><meta charset="utf-8"><title>Redirecionando</title>'
            f'<link rel="canonical" href="{url}"><meta name="robots" content="noindex">'
            f'<meta http-equiv="refresh" content="0; url={target}"></head>'
            f'<body><p><a href="{target}">{target}</a></p></body></html>\n')


def write(path, content):
    full = os.path.join(ROOT, path.lstrip("/"))
    if full.endswith("/"):
        full += "index.html"
    os.makedirs(os.path.dirname(full), exist_ok=True)
    with open(full, "w", encoding="utf8") as f:
        f.write(content)


def rss(posts):
    items = ""
    for p in [x for x in posts if x["listed"]]:
        y, m, d = (int(x) for x in p["date"].split("-"))
        pub = date(y, m, d).strftime("%a, %d %b %Y 00:00:00 -0300")
        items += (f"<item><title>{e(p['title'].strip())}</title><link>{SITE}/{p['slug']}/</link>"
                  f"<guid>{SITE}/{p['slug']}/</guid><pubDate>{pub}</pubDate>"
                  f"<description>{e(p['desc_pt'])}</description></item>")
    return (f'<?xml version="1.0" encoding="utf-8"?><rss version="2.0"><channel>'
            f"<title>{NAME}</title><link>{SITE}/</link><description>{e(T['pt']['desc_home'])}</description>"
            f"<language>pt-BR</language>{items}</channel></rss>\n")


def sitemap(posts, today):
    urls = []
    for lang in ("pt", "en"):
        urls += list(PATHS[lang].values())
    urls += [f"/{p['slug']}/" for p in posts if p["listed"]]
    body = "".join(f"<url><loc>{SITE}{u}</loc><lastmod>{today}</lastmod></url>" for u in urls)
    return ('<?xml version="1.0" encoding="utf-8"?>'
            f'<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">{body}</urlset>\n')


def main():
    posts = load_posts()
    for lang in ("pt", "en"):
        write(PATHS[lang]["home"], page_home(lang, posts))
        write(PATHS[lang]["research"], page_research(lang, posts))
        write(PATHS[lang]["posts"], page_posts(lang, posts))
        write(PATHS[lang]["about"], page_about(lang))
    for p in posts:
        write(f"/{p['slug']}/", page_post(p, posts))
    write("/404.html", page_404())
    for src, target in REDIRECTS.items():
        write(src, redirect_page(target))
    write("/index.xml", rss(posts))
    write("/posts/index.xml", rss(posts))
    write("/sitemap.xml", sitemap(posts, date.today().isoformat()))
    write("/robots.txt", f"User-agent: *\nAllow: /\n\nSitemap: {SITE}/sitemap.xml\n")
    print(f"built {len(posts)} posts, 8 pages, {len(REDIRECTS)} redirects")


if __name__ == "__main__":
    main()
