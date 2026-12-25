import type { Dict } from "./en";
const it: Dict = {
  nav: { markets: "Mercati", how: "Come funziona", demo: "Demo live", docs: "Docs", pricing: "Prezzi", services: "Servizi", faq: "FAQ", cta: "Chiave gratuita", menu: "Menu", skip: "Vai al contenuto", language: "Lingua" },
  hero: {
    badge: "API per dati auto · 8 paesi live",
    a: "L’API per i dati auto.", b: "Annunci reali da 8 paesi.",
    sub: "Per concessionari, importatori e marketplace. Un endpoint per ogni paese restituisce prezzi, chilometri, foto e link all’annuncio originale in JSON pulito. Live ora: Germania, Italia, Francia, Spagna, Paesi Bassi, Belgio, Austria e Lussemburgo.",
    figures: "Cifre indicative per mercato.",
    readDocs: "Leggi la documentazione", openDemo: "Prova la demo live",
  },
  form: {
    email: "La tua email", market: "Mercato", all: "Tutti i mercati", submit: "Ottieni la chiave GRATIS", sending: "Creazione della chiave…",
    note: "Senza carta. 100 richieste al giorno, gratis.", done: "La tua chiave è pronta", doneSub: "Copiala ora. Viene mostrata una sola volta.",
    copy: "Copia", copied: "Copiato", again: "Crea un’altra chiave", bad: "Inserisci un’email completa, ad esempio nome@azienda.com.", fail: "Non è stato possibile creare la chiave. Riprova tra poco.",
    mailed: "L’abbiamo inviata anche alla tua email.", resent: "Questa email ha già una chiave", resentSub: "Te l’abbiamo inviata per email. Controlla anche lo spam.",
  },
  play: {
    kicker: "Mercati", a: "Apri un paese.", b: "Guarda la risposta.",
    sub: "Scegli un mercato, filtra per marca e leggi la risposta. Seleziona un’auto per trovare la sua riga nel JSON.",
    list: "Mercati", preview: "Anteprima", cars: "auto", loading: "Caricamento", error: "La richiesta non è riuscita.", retry: "Riprova",
    off: "Questo mercato non è ancora collegato.", older: "Pagina precedente", newer: "Pagina successiva",
  },
  stats: {
    kicker: "Statistiche", a: "Quante auto,", b: "mercato per mercato.", sub: "Seleziona una barra per aprire quel mercato nella demo.",
    label: "Veicoli in vendita", note: "Cifre indicative per mercato, non il numero di auto nell’API. Oggi hanno annunci solo i mercati con il segno LIVE.", balkans: "Balcani", fresh: "Nuovi mercati",
  },
  how: {
    kicker: "Come funziona", a: "Come nasce", b: "una riga.", sub: "Ogni sito scrive gli annunci a modo suo. Tu ricevi sempre gli stessi 13 campi.",
    steps: [
      { t: "Richiesta", d: "Chiami un endpoint con un paese, una marca o un numero di pagina." },
      { t: "Pulita", d: "Carburante, cambio, prezzo e chilometri vengono letti nella lingua locale e convertiti in valori fissi." },
      { t: "Consegnata", d: "Ricevi JSON con una foto, il prezzo in euro e il link alla fonte." },
    ],
    normT: "Dall’annuncio al JSON", normS: "Scegli un esempio o scrivi tu il testo di un annuncio.", input: "Testo dell’annuncio", none: "Nessun carburante o cambio trovato in questo testo",
  },
  bento: [
    { t: "Un solo formato per ogni paese", d: "Scrivi il codice una volta. Per un nuovo mercato cambi due lettere nell’URL." },
    { t: "Due prezzi per auto", d: "Il prezzo dell’annuncio e lo stesso prezzo in euro per confrontare." },
    { t: "Sempre la fonte", d: "Ogni riga indica il sito di provenienza e il suo link." },
    { t: "Carburante e cambio uniformi", d: "Quattro carburanti, due cambi. Niente da tradurre." },
    { t: "Funziona dal browser", d: "CORS è aperto: anche una pagina statica può chiamarla senza server." },
    { t: "File OpenAPI incluso", d: "Importa openapi.json in Postman o genera un client." },
  ],
  pricing: {
    kicker: "Prezzi", a: "Un prezzo fisso.", b: "Tutti gli endpoint.", sub: "Inizia gratis e cresci insieme al tuo traffico.",
    currency: "Valuta", popular: "Il più scelto", forever: "/per sempre", mo: "/mese",
    billing: "Periodo di fatturazione", monthly: "Mensile", yearly: "Annuale", yearlyBadge: "Annuale · Paghi 6 mesi, ne ricevi 12 (-50%)", billed: "{p} fatturati all’anno — 6 mesi GRATIS",
    plans: [
      { n: "Free", q: "100 richieste al giorno", d: "Crea e prova la tua integrazione prima di pagare.", f: ["Tutti gli endpoint e i campi", "Un mercato oppure tutti", "Foto e link alla fonte in ogni riga"], c: "Ottieni la chiave gratis" },
      { n: "Pro", q: "5.000 richieste al giorno", d: "Per un sito con auto sempre aggiornate.", f: ["Tutto il piano Free", "Tutti i mercati con una chiave", "Prezzi in valuta locale e in euro", "Assistenza su WhatsApp"], c: "Ottieni l’accesso" },
      { n: "Business", q: "25.000 richieste al giorno", d: "Per più siti o un marketplace in crescita.", f: ["Tutto il piano Pro", "Più siti con una chiave", "Dettagli completi degli annunci", "Nuovi mercati su richiesta"], c: "Ottieni l’accesso" },
      { n: "Enterprise", q: "Richieste illimitate", d: "Per i marketplace che cercano tutto il giorno.", f: ["Tutto il piano Business", "Nessun limite giornaliero", "I tuoi nomi dei campi", "Sviluppo su misura incluso"], c: "Ottieni l’accesso" },
    ],
  },
  services: {
    kicker: "Servizi", a: "Fatto per te.", b: "Senza pensare all’integrazione.", sub: "Dimmi cosa ti serve e concordiamo il prezzo prima di iniziare.",
    talk: "Parliamone prima:", tag: "Il più richiesto", fixed: "Prezzo fisso, concordato prima", from: "da", start: "Avvia il progetto", ask: "Chiedi informazioni",
    main: { t: "Sito completo, creato per te", d: "Un marketplace o un sito per concessionari finito, con dati in tempo reale, il tuo marchio e il tuo dominio.", f: ["Design, sviluppo e lancio", "Ricerca, filtri e schede auto", "Qualsiasi combinazione di mercati", "Ospitato per te o consegnato"] },
    items: [
      { g: "Concessionari", t: "Pagina stock per la tua concessionaria", d: "Le tue auto online e aggiornate, nel sito che hai già." },
      { g: "Importatori", t: "Calcolatore del prezzo di importazione", d: "Confronta un’auto tra paesi con trasporto, dazi e IVA inclusi." },
      { g: "Automazione", t: "Avvisi WhatsApp e Telegram", d: "Un messaggio appena un’auto corrisponde alla tua ricerca e al tuo prezzo." },
      { g: "Copertura", t: "Adattatore per un nuovo mercato", d: "Un paese o un sito mancante, aggiunto nello stesso formato JSON." },
      { g: "Dati", t: "Feed di dati su misura", d: "Esportazioni giornaliere CSV, XML o JSON nel formato del tuo sistema." },
    ],
  },
  docs: { kicker: "Per sviluppatori", a: "Cinque endpoint.", b: "Provali qui.", sub: "Copia il comando cURL o invia la richiesta da questa pagina.", full: "Apri la documentazione completa" },
  faq: {
    kicker: "FAQ", a: "Domande", b: "e risposte.",
    items: [
      { q: "Serve una carta per la chiave gratuita?", a: "No. Inserisci l’email, copia la chiave e inizia. Il piano gratuito include 100 richieste al giorno e non scade." },
      { q: "Il formato è uguale in ogni paese?", a: "Sì. Ogni riga ha gli stessi 13 campi con gli stessi nomi. Cambia solo il codice del paese nell’URL." },
      { q: "In quale valuta sono i prezzi?", a: "Entrambe. “p” e “cur” contengono il prezzo dell’annuncio, “eur” lo stesso prezzo in euro." },
      { q: "Posso inserire il link all’annuncio originale?", a: "Sì. Il campo “u” contiene il link alla fonte e “src” indica il sito." },
      { q: "Cosa succede quando raggiungo il limite giornaliero?", a: "L’API risponde con lo stato 429 finché il limite non si azzera. Ogni risposta indica le richieste rimaste." },
      { q: "Il mio paese non c’è. Potete aggiungerlo?", a: "Di solito sì. Scrivi su WhatsApp il paese e il sito che ti servono e ricevi un prezzo e una data." },
    ],
  },
  cta: { a: "La tua prima richiesta è", b: "a un minuto da qui.", sub: "Crea la chiave, incolla il comando, guarda le auto." },
  footer: { tag: "Dati auto per importatori, concessionari, marketplace e per chi li sviluppa.", talk: "Parla con una persona", product: "Prodotto", dev: "Sviluppatori", creator: "Creatore", portfolio: "Portfolio", legal: "Note legali", terms: "Termini di servizio", privacy: "Privacy", refund: "Rimborsi", built: "Progettato e realizzato da", rights: "Tutti i diritti riservati." },
  fuel: { petrol: "Benzina", diesel: "Diesel", hybrid: "Ibrida", electric: "Elettrica" },
  gear: { automatic: "Automatico", manual: "Manuale" },
};
export default it;
