import type { Dict } from "./en";
const fr: Dict = {
  nav: { markets: "Marchés", how: "Fonctionnement", demo: "Démo live", docs: "Docs", pricing: "Tarifs", services: "Services", faq: "FAQ", cta: "Clé gratuite", menu: "Menu", skip: "Aller au contenu", language: "Langue" },
  hero: {
    badge: "API de données auto · 8 pays en direct",
    a: "L’API des données auto.", b: "De vraies annonces de 8 pays.",
    sub: "Pour les concessionnaires, importateurs et places de marché. Un endpoint par pays renvoie prix, kilométrage, photos et lien vers l’annonce d’origine, en JSON propre. En direct : Allemagne, Italie, France, Espagne, Pays-Bas, Belgique, Autriche et Luxembourg.",
    figures: "Chiffres indicatifs par marché.",
    readDocs: "Lire la doc", openDemo: "Essayer la démo",
  },
  form: {
    email: "Votre e-mail", market: "Marché", all: "Tous les marchés", submit: "Obtenir ma clé GRATUITE", sending: "Création de la clé…",
    note: "Sans carte. 100 requêtes par jour, gratuites.", done: "Votre clé est prête", doneSub: "Copiez-la maintenant. Elle ne s’affiche qu’une fois.",
    copy: "Copier", copied: "Copié", again: "Créer une autre clé", bad: "Saisissez une adresse complète, par exemple nom@societe.com.", fail: "La clé n’a pas pu être créée. Réessayez dans un instant.",
    mailed: "Nous l’avons aussi envoyée par e-mail.", resent: "Cette adresse a déjà une clé", resentSub: "Nous l’avons envoyée par e-mail. Vérifiez aussi les spams.",
  },
  play: {
    kicker: "Marchés", a: "Ouvrez un pays.", b: "Voyez la réponse.",
    sub: "Choisissez un marché, filtrez par marque et lisez la réponse. Cliquez sur une voiture pour retrouver sa ligne dans le JSON.",
    list: "Marchés", preview: "Aperçu", cars: "voitures", loading: "Chargement", error: "La requête a échoué.", retry: "Réessayer",
    off: "Ce marché n’est pas encore connecté.", older: "Page précédente", newer: "Page suivante",
  },
  stats: {
    kicker: "Statistiques", a: "Combien de voitures,", b: "marché par marché.", sub: "Cliquez sur une barre pour ouvrir ce marché dans la démo.",
    label: "Véhicules en vente", note: "Chiffres indicatifs par marché, pas le nombre de voitures dans l’API. Seuls les marchés marqués LIVE ont des annonces aujourd’hui.", balkans: "Balkans", fresh: "Nouveaux marchés",
  },
  how: {
    kicker: "Fonctionnement", a: "Comment une ligne", b: "est créée.", sub: "Chaque site rédige ses annonces à sa façon. Vous recevez toujours les mêmes 13 champs.",
    steps: [
      { t: "Demandée", d: "Vous appelez un endpoint avec un pays, une marque ou un numéro de page." },
      { t: "Nettoyée", d: "Carburant, boîte, prix et kilométrage sont lus dans la langue locale puis convertis en valeurs fixes." },
      { t: "Livrée", d: "Vous recevez du JSON avec une photo, un prix en euros et le lien vers la source." },
    ],
    normT: "De l’annonce au JSON", normS: "Choisissez un exemple ou tapez vous-même le texte d’une annonce.", input: "Texte de l’annonce", none: "Aucun carburant ni boîte trouvé dans ce texte",
  },
  bento: [
    { t: "Un seul format pour tous les pays", d: "Écrivez votre code une fois. Un nouveau marché, c’est deux lettres à changer dans l’URL." },
    { t: "Deux prix par voiture", d: "Le prix annoncé et le même prix en euros pour comparer." },
    { t: "Toujours la source", d: "Chaque ligne indique son site d’origine et y renvoie." },
    { t: "Carburant et boîte normalisés", d: "Quatre carburants, deux boîtes. Rien à traduire." },
    { t: "Fonctionne dans le navigateur", d: "CORS est ouvert : une page statique peut l’appeler sans serveur." },
    { t: "Fichier OpenAPI inclus", d: "Importez openapi.json dans Postman ou générez un client." },
  ],
  pricing: {
    kicker: "Tarifs", a: "Un prix fixe.", b: "Tous les endpoints.", sub: "Commencez gratuitement et évoluez avec votre trafic.",
    currency: "Devise", popular: "Le plus choisi", forever: "/pour toujours", mo: "/mois",
    billing: "Période de facturation", monthly: "Mensuel", yearly: "Annuel", yearlyBadge: "Annuel · Payez 6 mois, profitez de 12 (-50 %)", billed: "Facturé {p} par an — 6 mois OFFERTS",
    plans: [
      { n: "Free", q: "100 requêtes par jour", d: "Construisez et testez votre intégration avant de payer.", f: ["Tous les endpoints et champs", "Un marché ou tous", "Photo et lien source sur chaque ligne"], c: "Obtenir une clé gratuite" },
      { n: "Pro", q: "5 000 requêtes par jour", d: "Pour un site avec un stock toujours à jour.", f: ["Tout le plan Free", "Tous les marchés avec une clé", "Prix en devise locale et en euros", "Assistance sur WhatsApp"], c: "Obtenir l’accès" },
      { n: "Business", q: "25 000 requêtes par jour", d: "Pour plusieurs sites ou une place de marché en croissance.", f: ["Tout le plan Pro", "Plusieurs sites avec une clé", "Détail complet des annonces", "Nouveaux marchés sur demande"], c: "Obtenir l’accès" },
      { n: "Enterprise", q: "Requêtes illimitées", d: "Pour les places de marché qui cherchent toute la journée.", f: ["Tout le plan Business", "Aucune limite quotidienne", "Vos propres noms de champs", "Développements sur mesure inclus"], c: "Obtenir l’accès" },
    ],
  },
  services: {
    kicker: "Services", a: "Fait pour vous.", b: "Sans intégration à gérer.", sub: "Dites-moi ce qu’il vous faut et nous fixons le prix avant de commencer.",
    talk: "Parlons-en d’abord :", tag: "Le plus demandé", fixed: "Prix fixe, convenu d’avance", from: "dès", start: "Lancer mon projet", ask: "Se renseigner",
    main: { t: "Site complet, construit pour vous", d: "Une place de marché ou un site de concession terminé, sur données en direct, avec votre marque et votre domaine.", f: ["Design, développement et lancement", "Recherche, filtres et fiches auto", "Tous les marchés au choix", "Hébergé pour vous ou remis clé en main"] },
    items: [
      { g: "Concessions", t: "Page de stock pour votre concession", d: "Vos voitures en ligne et à jour, dans le site que vous avez déjà." },
      { g: "Importateurs", t: "Calculateur de prix d’import", d: "Comparez une voiture entre pays avec transport, douane et TVA." },
      { g: "Automatisation", t: "Alertes WhatsApp et Telegram", d: "Un message dès qu’une voiture correspond à votre recherche et à votre prix." },
      { g: "Couverture", t: "Adaptateur pour un nouveau marché", d: "Un pays ou un site manquant, ajouté dans le même format JSON." },
      { g: "Données", t: "Flux de données sur mesure", d: "Exports CSV, XML ou JSON quotidiens au format attendu par votre système." },
    ],
  },
  docs: { kicker: "Développeurs", a: "Cinq endpoints.", b: "À tester ici.", sub: "Copiez la commande cURL ou envoyez la requête depuis cette page.", full: "Ouvrir la doc complète" },
  faq: {
    kicker: "FAQ", a: "Vos questions,", b: "nos réponses.",
    items: [
      { q: "Faut-il une carte pour la clé gratuite ?", a: "Non. Saisissez votre e-mail, copiez la clé et commencez. Le plan gratuit offre 100 requêtes par jour et n’expire pas." },
      { q: "Le format est-il le même dans chaque pays ?", a: "Oui. Chaque ligne a les mêmes 13 champs avec les mêmes noms. Seul le code pays change dans l’URL." },
      { q: "Dans quelle devise sont les prix ?", a: "Les deux. « p » et « cur » donnent le prix annoncé, « eur » le même prix en euros." },
      { q: "Puis-je renvoyer vers l’annonce d’origine ?", a: "Oui. Le champ « u » contient le lien source et « src » nomme le site." },
      { q: "Que se passe-t-il à la limite quotidienne ?", a: "L’API répond avec le statut 429 jusqu’à la remise à zéro. Chaque réponse indique les requêtes restantes." },
      { q: "Mon pays manque. Pouvez-vous l’ajouter ?", a: "En général, oui. Envoyez le pays et le site voulu sur WhatsApp : vous recevez un prix et une date." },
    ],
  },
  cta: { a: "Votre première requête est", b: "à une minute d’ici.", sub: "Créez une clé, collez la commande, voyez les voitures." },
  footer: { tag: "Des données auto pour les importateurs, concessionnaires, places de marché et leurs développeurs.", talk: "Parler à quelqu’un", product: "Produit", dev: "Développeurs", creator: "Créateur", portfolio: "Portfolio", legal: "Mentions légales", terms: "Conditions d’utilisation", privacy: "Confidentialité", refund: "Remboursements", built: "Conçu et développé par", rights: "Tous droits réservés." },
  fuel: { petrol: "Essence", diesel: "Diesel", hybrid: "Hybride", electric: "Électrique" },
  gear: { automatic: "Automatique", manual: "Manuelle" },
};
export default fr;
