export type Market = {
  cc: string;
  name: string;
  src: string;
  domain: string;
  cur: string;
  /** Reference figure. 0 when we have none, and then it is not shown. */
  total: number;
  /** New markets are listed but not yet added to the vehicle counter. */
  isNew?: boolean;
  cities: string[];
};

const m = (
  cc: string, name: string, src: string, domain: string, cur: string,
  total: number, cities: string, isNew = false,
): Market => ({ cc, name, src, domain, cur, total, cities: cities.split("|"), ...(isNew && { isNew }) });

export const markets: Market[] = [
  m("de", "Germany", "as24", "autoscout24.de", "EUR", 519599, "Berlin|München|Hamburg|Köln|Stuttgart|Leipzig"),
  m("ch", "Switzerland", "as24", "autoscout24.ch", "CHF", 77232, "Zürich|Bern|Basel|Luzern|Winterthur|Genève"),
  m("kr", "South Korea", "encar", "encar.com", "KRW", 210480, "서울|부산|인천|대구|수원|대전"),
  m("at", "Austria", "as24", "autoscout24.at", "EUR", 69092, "Wien|Graz|Linz|Salzburg|Innsbruck"),
  m("it", "Italy", "as24", "autoscout24.it", "EUR", 158953, "Milano|Roma|Torino|Bologna|Verona"),
  m("fr", "France", "as24", "autoscout24.fr", "EUR", 42030, "Paris|Lyon|Marseille|Lille|Bordeaux"),
  m("gb", "United Kingdom", "ph", "pistonheads.com", "GBP", 38214, "London|Manchester|Leeds|Bristol|Glasgow", true),
  m("ca", "Canada", "at", "autotrader.ca", "CAD", 274255, "Toronto|Montréal|Vancouver|Calgary|Ottawa"),
  m("xk", "Kosovo", "mj", "merrjep.com", "EUR", 11240, "Prishtinë|Prizren|Pejë|Gjakovë|Ferizaj|Gjilan"),
  m("al", "Albania", "mja", "merrjep.al", "EUR", 9315, "Tiranë|Durrës|Vlorë|Shkodër|Elbasan"),
  m("mk", "North Macedonia", "p5", "pazar3.mk", "EUR", 7120, "Skopje|Tetovë|Ohrid|Bitola|Kumanovo"),
  m("ba", "Bosnia & Herzegovina", "olx", "olx.ba", "BAM", 8045, "Sarajevo|Mostar|Tuzla|Zenica|Banja Luka"),
  m("hr", "Croatia", "njus", "njuskalo.hr", "EUR", 9280, "Zagreb|Split|Rijeka|Osijek|Zadar"),
  m("nl", "Netherlands", "as24", "autoscout24.nl", "EUR", 93225, "Amsterdam|Rotterdam|Utrecht|Eindhoven"),
  m("es", "Spain", "as24", "autoscout24.es", "EUR", 84284, "Madrid|Barcelona|Valencia|Sevilla"),
  m("be", "Belgium", "as24", "autoscout24.be", "EUR", 42099, "Brussel|Antwerpen|Gent|Liège"),
  m("pl", "Poland", "oto", "otomoto.pl", "PLN", 30475, "Warszawa|Kraków|Wrocław|Poznań|Gdańsk"),
  m("pt", "Portugal", "sv", "standvirtual.com", "EUR", 13433, "Lisboa|Porto|Braga|Coimbra"),
  m("ro", "Romania", "av", "autovit.ro", "EUR", 8122, "București|Cluj-Napoca|Timișoara|Iași"),
  m("lu", "Luxembourg", "as24", "autoscout24.lu", "EUR", 5155, "Luxembourg|Esch-sur-Alzette|Differdange"),
  m("lt", "Lithuania", "ap", "autoplius.lt", "EUR", 3532, "Vilnius|Kaunas|Klaipėda"),
  m("si", "Slovenia", "avn", "avto.net", "EUR", 4160, "Ljubljana|Maribor|Celje", true),
  m("bg", "Bulgaria", "mbg", "mobile.bg", "EUR", 3980, "София|Пловдив|Варна|Бургас", true),
  m("cz", "Czechia", "sa", "sauto.cz", "CZK", 6120, "Praha|Brno|Ostrava|Plzeň", true),
  m("dk", "Denmark", "bb", "bilbasen.dk", "DKK", 5870, "København|Aarhus|Odense|Aalborg", true),
  m("se", "Sweden", "by", "bytbil.com", "SEK", 7340, "Stockholm|Göteborg|Malmö|Uppsala", true),
  m("gr", "Greece", "cgr", "car.gr", "EUR", 4415, "Αθήνα|Θεσσαλονίκη|Πάτρα|Λάρισα", true),
  m("us", "United States", "cg", "cargurus.com", "USD", 9850, "Austin, TX|Miami, FL|Denver, CO|Phoenix, AZ", true),
  m("no", "Norway", "feed", "partner feed", "NOK", 0, "Oslo|Bergen|Trondheim|Stavanger", true),
  m("hu", "Hungary", "feed", "partner feed", "HUF", 0, "Budapest|Debrecen|Szeged|Pécs", true),
  m("tr", "Türkiye", "feed", "partner feed", "TRY", 0, "İstanbul|Ankara|İzmir|Bursa", true),
  m("ua", "Ukraine", "feed", "partner feed", "UAH", 0, "Київ|Львів|Одеса|Дніпро", true),
  m("ma", "Morocco", "feed", "partner feed", "MAD", 0, "Casablanca|Rabat|Marrakech|Tanger", true),
  m("cn", "China", "feed", "partner feed", "CNY", 0, "北京|上海|广州|深圳", true),
];

export const byCc = new Map(markets.map((x) => [x.cc, x]));
export const defaultMarket = markets[0];

export const BALKANS = ["xk", "al", "mk", "ba", "hr"];

const counted = markets.filter((x) => !x.isNew);
export const totalVehicles = counted.reduce((sum, x) => sum + x.total, 0);
/** 1,676,966 is shown as "1,650,000+": rounded down to the nearest 50,000. */
export const totalRounded = Math.floor(totalVehicles / 50_000) * 50_000;

export type StatRow = { id: string; cc: string; flags: string[]; name?: string; total: number };
export const statRows: StatRow[] = [
  ...counted
    .filter((x) => !BALKANS.includes(x.cc))
    .map((x) => ({ id: x.cc, cc: x.cc, flags: [x.cc], total: x.total })),
  {
    id: "balkans", cc: "xk", flags: ["xk", "al"], name: "Balkans",
    total: counted.filter((x) => BALKANS.includes(x.cc)).reduce((s, x) => s + x.total, 0),
  },
].sort((a, b) => b.total - a.total);
