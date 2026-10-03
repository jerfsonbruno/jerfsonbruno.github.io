// Old Hugo URL -> new Astro URL. Shared by astro.config.mjs and tests.
export const POST_SLUGS = {
  'primeiro-post': 'coronavirus-no-mundo',
  'segundo-post': 'visualizacao-de-dados-ggplot2',
  'terceiro-post': 'resistencia-dos-vidros',
  'quatro-post': 'deteccao-cancer-de-mama',
  'quinto-post': 'ox-vs-r-distribuicao-gamma',
  'sexto-post': 'expansoes-de-edgeworth-lomax',
  'setimo-post': 'analise-estatistica-de-forma',
  'oitavo-post': 'classificacao-nao-supervisionada-nao-euclidiano',
  'nove-post': 'testes-de-normalidade-outliers',
  'dez-post': 'previsoes-subnotificacao-covid-srag',
  curva: 'curva',
  openia: 'openia',
};

// Legacy URLs that are not posts (pages and the old Hugo RSS feeds).
export const NON_POST_URLS = ['/posts/', '/sobre/', '/sobre/sobremim/', '/index.xml', '/posts/index.xml'];

export const LEGACY_MAP = {
  ...Object.fromEntries(Object.entries(POST_SLUGS).map(([old, slug]) => [`/${old}/`, `/pt/blog/${slug}/`])),
  '/posts/': '/pt/blog/',
  '/sobre/': '/pt/sobre/',
  '/sobre/sobremim/': '/pt/sobre/',
  '/index.xml': '/pt/rss.xml',
  '/posts/index.xml': '/pt/rss.xml',
};
