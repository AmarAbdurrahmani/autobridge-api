import type { Dict } from "./en";
const sq: Dict = {
  nav: { markets: "Tregjet", how: "Si funksionon", demo: "Demo live", docs: "Dokumentimi", pricing: "Çmimet", services: "Shërbimet", faq: "Pyetjet", cta: "Merr çelës falas", menu: "Menyja", skip: "Kalo te përmbajtja", language: "Gjuha" },
  hero: {
    badge: "API për të dhëna veturash · 8 shtete live",
    a: "API-ja për të dhëna veturash.", b: "Shpallje reale nga 8 shtete.",
    sub: "E ndërtuar për autosallone, importues dhe platforma shitjeje. Pyet një endpoint për cilindo shtet dhe merr çmimin, kilometrat, fotot dhe linkun e shpalljes origjinale si JSON i pastër. Live tani: Gjermania, Italia, Franca, Spanja, Holanda, Belgjika, Austria dhe Luksemburgu.",
    figures: "Shifra orientuese për çdo treg.",
    readDocs: "Lexo dokumentimin", openDemo: "Provo demon live",
  },
  form: {
    email: "Email-i yt", market: "Tregu", all: "Të gjitha tregjet", submit: "Merr çelësin FALAS", sending: "Po krijohet çelësi…",
    note: "Pa kartelë. 100 kërkesa në ditë, falas.", done: "Çelësi yt është gati", doneSub: "Kopjoje tani. Shfaqet vetëm një herë.",
    copy: "Kopjo", copied: "U kopjua", again: "Krijo një çelës tjetër", bad: "Shkruaj një email të plotë, p.sh. emri@kompania.com.", fail: "Çelësi nuk u krijua. Provo përsëri pas pak.",
    mailed: "E dërguam edhe në email-in tënd.", resent: "Ky email e ka tashmë një çelës", resentSub: "Ta dërguam në email. Shiko edhe te spam.",
  },
  play: {
    kicker: "Tregjet", a: "Hap një shtet.", b: "Shiko çfarë përgjigjet.",
    sub: "Zgjidh një treg, filtro sipas markës dhe lexo përgjigjen. Kliko një veturë për ta gjetur rreshtin e saj në JSON.",
    list: "Tregjet", preview: "Pamja", cars: "vetura", loading: "Duke u ngarkuar", error: "Kërkesa dështoi.", retry: "Provo përsëri",
    off: "Ky treg ende nuk është i lidhur.", older: "Faqja e mëparshme", newer: "Faqja tjetër",
  },
  stats: {
    kicker: "Statistika", a: "Sa vetura,", b: "treg pas tregu.", sub: "Kliko një shirit për ta hapur atë treg në demo.",
    label: "Vetura në shitje", note: "Shifra orientuese për çdo treg, jo numri i veturave në API. Sot kanë shpallje vetëm tregjet me shenjën LIVE.", balkans: "Ballkani", fresh: "Tregje të reja",
  },
  how: {
    kicker: "Si funksionon", a: "Si krijohet", b: "një rresht.", sub: "Çdo faqe i shkruan shpalljet ndryshe. Ti merr gjithmonë të njëjtat 13 fusha.",
    steps: [
      { t: "Kërkohet", d: "Thërret një endpoint me shtetin, markën ose numrin e faqes." },
      { t: "Pastrohet", d: "Karburanti, ndërruesi, çmimi dhe kilometrat lexohen në gjuhën vendore dhe kthehen në vlera të njëjta." },
      { t: "Dorëzohet", d: "Merr JSON me foto, çmim në euro dhe linkun e burimit." },
    ],
    normT: "Nga shpallja në JSON", normS: "Zgjidh një shembull ose shkruaj vetë fjalët e një shpalljeje.", input: "Teksti në shpallje", none: "Në këtë tekst nuk u gjet karburant apo ndërrues",
  },
  bento: [
    { t: "Një format për çdo shtet", d: "Kodin e shkruan një herë. Për një treg të ri ndryshon dy shkronja në URL." },
    { t: "Dy çmime për veturë", d: "Çmimi si në shpallje dhe i njëjti çmim në euro, për krahasim." },
    { t: "Gjithmonë me burim", d: "Çdo rresht tregon faqen nga ka ardhur dhe linkun e saj." },
    { t: "Vlera fikse për karburant dhe ndërrues", d: "Katër karburante, dy ndërrues. Asgjë për të përkthyer." },
    { t: "Punon nga shfletuesi", d: "CORS është i hapur, prandaj e thërret edhe nga një faqe statike." },
    { t: "Me skedar OpenAPI", d: "Importo openapi.json në Postman ose gjenero klientin tënd." },
  ],
  pricing: {
    kicker: "Çmimet", a: "Një çmim fiks.", b: "Çdo endpoint.", sub: "Fillo falas dhe rritu kur të rritet trafiku.",
    currency: "Valuta", popular: "Më i zgjedhuri", forever: "/përgjithmonë", mo: "/muaj",
    billing: "Periudha e pagesës", monthly: "Mujore", yearly: "Vjetore", yearlyBadge: "Vjetore · Paguaj 6 muaj, merr 12 (50% ZBRITJE)", billed: "Faturohet {p} në vit — 6 muaj FALAS",
    plans: [
      { n: "Free", q: "100 kërkesa në ditë", d: "Ndërto dhe testo integrimin para se të paguash.", f: ["Të gjitha endpoint-et dhe fushat", "Një treg ose të gjitha", "Foto dhe link burimi në çdo rresht"], c: "Merr çelës falas" },
      { n: "Pro", q: "5,000 kërkesa në ditë", d: "Për një faqe me vetura gjithmonë të përditësuara.", f: ["Gjithçka nga Free", "Të gjitha tregjet me një çelës", "Çmime në valutën vendore dhe euro", "Ndihmë në WhatsApp"], c: "Merr qasje" },
      { n: "Business", q: "25,000 kërkesa në ditë", d: "Për disa faqe ose një platformë në rritje.", f: ["Gjithçka nga Pro", "Disa faqe me një çelës", "Detajet e plota të shpalljes", "Tregje të reja sipas kërkesës"], c: "Merr qasje" },
      { n: "Enterprise", q: "Kërkesa pa limit", d: "Për platforma që kërkojnë gjatë gjithë ditës.", f: ["Gjithçka nga Business", "Pa limit ditor", "Emrat e fushave si i do ti", "Punë e personalizuar e përfshirë"], c: "Merr qasje" },
    ],
  },
  services: {
    kicker: "Shërbimet", a: "E bëjmë për ty.", b: "Pa u marrë me integrim.", sub: "Më trego çfarë të duhet dhe merremi vesh për çmimin para se të fillojë puna.",
    talk: "Fillimisht bisedojmë:", tag: "Më i kërkuari", fixed: "Çmim fiks, i dakorduar më parë", from: "nga", start: "Fillo projektin", ask: "Pyet për këtë",
    main: { t: "Faqe e plotë, e ndërtuar për ty", d: "Një platformë ose faqe autosalloni e gatshme me të dhëna live, me brendin dhe domenin tënd.", f: ["Dizajn, zhvillim dhe lansim", "Kërkim, filtra dhe faqe veturash", "Çfarëdo kombinimi tregjesh", "E hostuar për ty ose e dorëzuar"] },
    items: [
      { g: "Autosallone", t: "Faqe stoku për autosallonin tënd", d: "Veturat e tua online dhe të përditësuara, brenda faqes që e ke tashmë." },
      { g: "Importues", t: "Kalkulator i çmimit të importit", d: "Krahaso një veturë mes shteteve, me transport, doganë dhe TVSH." },
      { g: "Automatizim", t: "Njoftime në WhatsApp dhe Telegram", d: "Një mesazh sapo një veturë përputhet me kërkimin dhe çmimin tënd." },
      { g: "Mbulim", t: "Adapter për treg të ri", d: "Një shtet ose faqe që mungon, e shtuar në të njëjtin format JSON." },
      { g: "Të dhëna", t: "Eksporte të personalizuara", d: "Eksporte ditore CSV, XML ose JSON në formatin që pret sistemi yt." },
    ],
  },
  docs: { kicker: "Për zhvillues", a: "Pesë endpoint-e.", b: "Provoji këtu.", sub: "Kopjo komandën cURL ose dërgo kërkesën direkt nga kjo faqe.", full: "Hap dokumentimin e plotë" },
  faq: {
    kicker: "Pyetjet", a: "Pyetje", b: "dhe përgjigje.",
    items: [
      { q: "A më duhet kartelë për çelësin falas?", a: "Jo. Shkruaj email-in, kopjo çelësin dhe fillo. Plani falas ka 100 kërkesa në ditë dhe nuk skadon." },
      { q: "A është formati i njëjtë në çdo shtet?", a: "Po. Çdo rresht ka të njëjtat 13 fusha me të njëjtët emra. Ndryshon vetëm kodi i shtetit në URL." },
      { q: "Në cilën valutë janë çmimet?", a: "Në të dyja. “p” dhe “cur” mbajnë çmimin si në shpallje, ndërsa “eur” të njëjtin çmim në euro." },
      { q: "A mund të vendos linkun e shpalljes origjinale?", a: "Po. Fusha “u” mban linkun e burimit dhe “src” tregon faqen." },
      { q: "Çfarë ndodh kur e arrij limitin ditor?", a: "API-ja përgjigjet me statusin 429 derisa limiti të rifillojë. Çdo përgjigje tregon sa kërkesa të kanë mbetur." },
      { q: "Shteti im nuk është në listë. A mund ta shtoni?", a: "Zakonisht po. Shkruaj në WhatsApp shtetin dhe faqen që të duhet dhe merr një çmim dhe një datë." },
    ],
  },
  cta: { a: "Kërkesa jote e parë është", b: "një minutë larg.", sub: "Krijo çelësin, ngjit komandën, shiko veturat." },
  footer: { tag: "Të dhëna veturash për importues, autosallone, platforma dhe zhvilluesit që i ndërtojnë.", talk: "Fol me një person", product: "Produkti", dev: "Zhvilluesit", creator: "Krijuesi", portfolio: "Portofoli", legal: "Ligjore", terms: "Kushtet e shërbimit", privacy: "Politika e privatësisë", refund: "Politika e rimbursimit", built: "Dizajnuar dhe ndërtuar nga", rights: "Të gjitha të drejtat e rezervuara." },
  fuel: { petrol: "Benzinë", diesel: "Naftë", hybrid: "Hibrid", electric: "Elektrik" },
  gear: { automatic: "Automatik", manual: "Manual" },
};
export default sq;
