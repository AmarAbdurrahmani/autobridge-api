import type { Dict } from "./en";
const pt: Dict = {
  nav: { markets: "Mercados", how: "Como funciona", demo: "Demo ao vivo", docs: "Docs", pricing: "Preços", services: "Serviços", faq: "FAQ", cta: "Chave grátis", menu: "Menu", skip: "Ir para o conteúdo", language: "Idioma" },
  hero: {
    badge: "API de dados automóveis · 8 países ao vivo",
    a: "A API de dados automóveis.", b: "Anúncios reais de 8 países.",
    sub: "Para stands, importadores e marketplaces. Um endpoint por país devolve preços, quilómetros, fotos e o link do anúncio original em JSON limpo. Ao vivo: Alemanha, Itália, França, Espanha, Países Baixos, Bélgica, Áustria e Luxemburgo.",
    figures: "Valores indicativos por mercado.",
    readDocs: "Ler a documentação", openDemo: "Experimentar a demo",
  },
  form: {
    email: "O seu email", market: "Mercado", all: "Todos os mercados", submit: "Obter a chave GRÁTIS", sending: "A criar a chave…",
    note: "Sem cartão. 100 pedidos por dia, grátis.", done: "A sua chave está pronta", doneSub: "Copie-a agora. Só é mostrada uma vez.",
    copy: "Copiar", copied: "Copiado", again: "Criar outra chave", bad: "Escreva um email completo, por exemplo nome@empresa.com.", fail: "Não foi possível criar a chave. Tente de novo dentro de momentos.",
    mailed: "Também a enviámos para o seu email.", resent: "Este email já tem uma chave", resentSub: "Enviámo-la para o seu email. Veja também o spam.",
  },
  play: {
    kicker: "Mercados", a: "Abra um país.", b: "Veja a resposta.",
    sub: "Escolha um mercado, filtre por marca e leia a resposta. Selecione um carro para encontrar a sua linha no JSON.",
    list: "Mercados", preview: "Pré-visualização", cars: "carros", loading: "A carregar", error: "O pedido falhou.", retry: "Tentar de novo",
    off: "Este mercado ainda não está ligado.", older: "Página anterior", newer: "Página seguinte",
  },
  stats: {
    kicker: "Estatísticas", a: "Quantos carros,", b: "mercado a mercado.", sub: "Selecione uma barra para abrir esse mercado na demo.",
    label: "Veículos à venda", note: "Valores indicativos por mercado, não o número de carros na API. Hoje só os mercados com a marca LIVE têm anúncios.", balkans: "Balcãs", fresh: "Novos mercados",
  },
  how: {
    kicker: "Como funciona", a: "Como se faz", b: "uma linha.", sub: "Cada site escreve os anúncios à sua maneira. Recebe sempre os mesmos 13 campos.",
    steps: [
      { t: "Pedida", d: "Chama um endpoint com um país, uma marca ou um número de página." },
      { t: "Limpa", d: "Combustível, caixa, preço e quilómetros são lidos na língua local e convertidos em valores fixos." },
      { t: "Entregue", d: "Recebe JSON com uma foto, o preço em euros e o link da fonte." },
    ],
    normT: "Do anúncio ao JSON", normS: "Escolha um exemplo ou escreva o texto de um anúncio.", input: "Texto do anúncio", none: "Nenhum combustível ou caixa encontrado neste texto",
  },
  bento: [
    { t: "Um só formato para todos os países", d: "Escreva o código uma vez. Para um novo mercado, mude duas letras no URL." },
    { t: "Dois preços por carro", d: "O preço anunciado e o mesmo preço em euros, para comparar." },
    { t: "Sempre com a fonte", d: "Cada linha indica o site de origem e o respetivo link." },
    { t: "Combustível e caixa uniformes", d: "Quatro combustíveis, duas caixas. Nada para traduzir." },
    { t: "Funciona no navegador", d: "O CORS está aberto: uma página estática pode chamá-la sem servidor." },
    { t: "Ficheiro OpenAPI incluído", d: "Importe openapi.json no Postman ou gere um cliente." },
  ],
  pricing: {
    kicker: "Preços", a: "Um preço fixo.", b: "Todos os endpoints.", sub: "Comece grátis e suba de plano quando o tráfego crescer.",
    currency: "Moeda", popular: "Mais popular", forever: "/para sempre", mo: "/mês",
    billing: "Período de faturação", monthly: "Mensal", yearly: "Anual", yearlyBadge: "Anual · Pague 6 meses, receba 12 (-50%)", billed: "{p} faturados por ano — 6 meses GRÁTIS",
    plans: [
      { n: "Free", q: "100 pedidos por dia", d: "Construa e teste a integração antes de pagar.", f: ["Todos os endpoints e campos", "Um mercado ou todos", "Foto e link da fonte em cada linha"], c: "Obter chave grátis" },
      { n: "Pro", q: "5.000 pedidos por dia", d: "Para um site com stock sempre atualizado.", f: ["Tudo do plano Free", "Todos os mercados numa chave", "Preços em moeda local e em euros", "Apoio por WhatsApp"], c: "Obter acesso" },
      { n: "Business", q: "25.000 pedidos por dia", d: "Para vários sites ou um marketplace em crescimento.", f: ["Tudo do plano Pro", "Vários sites numa chave", "Detalhes completos do anúncio", "Novos mercados a pedido"], c: "Obter acesso" },
      { n: "Enterprise", q: "Pedidos ilimitados", d: "Para marketplaces que pesquisam o dia todo.", f: ["Tudo do plano Business", "Sem limite diário", "Os seus nomes de campos", "Trabalho à medida incluído"], c: "Obter acesso" },
    ],
  },
  services: {
    kicker: "Serviços", a: "Feito por nós.", b: "Sem tratar da integração.", sub: "Diga-me do que precisa e combinamos o preço antes de começar.",
    talk: "Fale connosco primeiro:", tag: "Mais pedido", fixed: "Preço fixo, combinado antes", from: "desde", start: "Começar o projeto", ask: "Pedir informações",
    main: { t: "Site completo, feito para si", d: "Um marketplace ou site de stand pronto, com dados em tempo real, a sua marca e o seu domínio.", f: ["Design, desenvolvimento e lançamento", "Pesquisa, filtros e páginas de carros", "Qualquer combinação de mercados", "Alojado por nós ou entregue"] },
    items: [
      { g: "Stands", t: "Página de stock para o seu stand", d: "Os seus carros online e atualizados, no site que já tem." },
      { g: "Importadores", t: "Calculadora de preço de importação", d: "Compare um carro entre países com transporte, impostos e IVA." },
      { g: "Automação", t: "Alertas WhatsApp e Telegram", d: "Uma mensagem assim que um carro corresponda à sua pesquisa e ao seu preço." },
      { g: "Cobertura", t: "Adaptador para um novo mercado", d: "Um país ou site em falta, adicionado no mesmo formato JSON." },
      { g: "Dados", t: "Feeds de dados à medida", d: "Exportações diárias em CSV, XML ou JSON no formato do seu sistema." },
    ],
  },
  docs: { kicker: "Para programadores", a: "Cinco endpoints.", b: "Teste-os aqui.", sub: "Copie o comando cURL ou envie o pedido a partir desta página.", full: "Abrir a documentação completa" },
  faq: {
    kicker: "FAQ", a: "Perguntas", b: "e respostas.",
    items: [
      { q: "Preciso de cartão para a chave grátis?", a: "Não. Escreva o email, copie a chave e comece. O plano grátis tem 100 pedidos por dia e não expira." },
      { q: "O formato é igual em todos os países?", a: "Sim. Cada linha tem os mesmos 13 campos com os mesmos nomes. Só muda o código do país no URL." },
      { q: "Em que moeda estão os preços?", a: "Nas duas. “p” e “cur” têm o preço anunciado e “eur” o mesmo preço em euros." },
      { q: "Posso colocar o link do anúncio original?", a: "Sim. O campo “u” tem o link da fonte e “src” indica o site." },
      { q: "O que acontece quando atinjo o limite diário?", a: "A API responde com o estado 429 até o limite ser reposto. Cada resposta indica os pedidos restantes." },
      { q: "O meu país não está na lista. Podem adicioná-lo?", a: "Normalmente, sim. Envie o país e o site por WhatsApp e recebe um preço e uma data." },
    ],
  },
  cta: { a: "O seu primeiro pedido está", b: "a um minuto.", sub: "Crie a chave, cole o comando, veja os carros." },
  footer: { tag: "Dados automóveis para importadores, stands, marketplaces e quem os programa.", talk: "Falar com uma pessoa", product: "Produto", dev: "Programadores", creator: "Criador", portfolio: "Portefólio", legal: "Informação legal", terms: "Termos de serviço", privacy: "Privacidade", refund: "Reembolsos", built: "Desenhado e desenvolvido por", rights: "Todos os direitos reservados." },
  fuel: { petrol: "Gasolina", diesel: "Diesel", hybrid: "Híbrido", electric: "Elétrico" },
  gear: { automatic: "Automática", manual: "Manual" },
};
export default pt;
