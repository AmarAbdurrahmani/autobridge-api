import type { Dict } from "./en";
const de: Dict = {
  nav: { markets: "Märkte", how: "So geht’s", demo: "Live-Demo", docs: "Doku", pricing: "Preise", services: "Services", faq: "FAQ", cta: "Gratis-Key holen", menu: "Menü", skip: "Zum Inhalt springen", language: "Sprache" },
  hero: {
    badge: "API für Autodaten · 8 Länder live",
    a: "Die API für Autodaten.", b: "Echte Inserate aus 8 Ländern.",
    sub: "Für Händler, Importeure und Marktplätze. Ein Endpunkt pro Land liefert Preise, Kilometerstand, Fotos und den Link zum Originalinserat als sauberes JSON. Jetzt live: Deutschland, Italien, Frankreich, Spanien, Niederlande, Belgien, Österreich und Luxemburg.",
    figures: "Richtwerte pro Markt.",
    readDocs: "Zur Dokumentation", openDemo: "Live-Demo testen",
  },
  form: {
    email: "Deine E-Mail", market: "Markt", all: "Alle Märkte", submit: "GRATIS-Key holen", sending: "Key wird erstellt…",
    note: "Keine Karte. 100 Anfragen pro Tag, gratis.", done: "Dein Key ist fertig", doneSub: "Jetzt kopieren. Er wird nur einmal angezeigt.",
    copy: "Kopieren", copied: "Kopiert", again: "Weiteren Key erstellen", bad: "Gib eine vollständige E-Mail-Adresse ein, z. B. name@firma.de.", fail: "Der Key konnte nicht erstellt werden. Versuche es gleich noch einmal.",
    mailed: "Wir haben ihn auch an deine E-Mail geschickt.", resent: "Diese E-Mail hat schon einen Key", resentSub: "Wir haben ihn dir per E-Mail geschickt. Sieh auch im Spam-Ordner nach.",
  },
  play: {
    kicker: "Märkte", a: "Öffne ein Land.", b: "Sieh, was zurückkommt.",
    sub: "Wähle einen Markt, filtere nach Marke und lies die Antwort. Klicke auf ein Auto, um seine Zeile im JSON zu finden.",
    list: "Märkte", preview: "Vorschau", cars: "Autos", loading: "Lädt", error: "Die Anfrage ist fehlgeschlagen.", retry: "Erneut versuchen",
    off: "Dieser Markt ist noch nicht angebunden.", older: "Vorherige Seite", newer: "Nächste Seite",
  },
  stats: {
    kicker: "Autostatistik", a: "Wie viele Autos,", b: "Markt für Markt.", sub: "Klicke auf einen Balken, um den Markt in der Demo zu öffnen.",
    label: "Fahrzeuge im Angebot", note: "Richtwerte pro Markt, nicht die Zahl der Autos in der API. Inserate gibt es heute nur für Märkte mit dem Zeichen LIVE.", balkans: "Balkan", fresh: "Neue Märkte",
  },
  how: {
    kicker: "So geht’s", a: "So entsteht", b: "eine Zeile.", sub: "Jede Seite schreibt ihre Inserate anders. Du bekommst immer dieselben 13 Felder.",
    steps: [
      { t: "Angefragt", d: "Du rufst einen Endpunkt mit Land, Marke oder Seitenzahl auf." },
      { t: "Bereinigt", d: "Kraftstoff, Getriebe, Preis und Kilometer werden in der Landessprache gelesen und in feste Werte übersetzt." },
      { t: "Geliefert", d: "Du erhältst JSON mit Foto, Preis in Euro und Link zur Quelle." },
    ],
    normT: "Vom Inserat zum JSON", normS: "Wähle ein Beispiel oder tippe selbst Text aus einem Inserat ein.", input: "Text im Inserat", none: "Kein Kraftstoff oder Getriebe in diesem Text gefunden",
  },
  bento: [
    { t: "Ein Format für jedes Land", d: "Schreibe deinen Code einmal. Für einen neuen Markt änderst du zwei Buchstaben in der URL." },
    { t: "Zwei Preise pro Auto", d: "Der Preis aus dem Inserat und derselbe Preis in Euro zum Vergleichen." },
    { t: "Immer mit Quelle", d: "Jede Zeile nennt die Herkunftsseite und verlinkt sie." },
    { t: "Feste Werte für Kraftstoff und Getriebe", d: "Vier Kraftstoffe, zwei Getriebe. Nichts zu übersetzen." },
    { t: "Läuft im Browser", d: "CORS ist offen, auch eine statische Seite kann die API ohne Server aufrufen." },
    { t: "OpenAPI-Datei inklusive", d: "Importiere openapi.json in Postman oder generiere einen Client." },
  ],
  pricing: {
    kicker: "Preise", a: "Ein Festpreis.", b: "Alle Endpunkte.", sub: "Starte gratis und wechsle, wenn dein Traffic wächst.",
    currency: "Währung", popular: "Am beliebtesten", forever: "/für immer", mo: "/Monat",
    billing: "Abrechnungszeitraum", monthly: "Monatlich", yearly: "Jährlich", yearlyBadge: "Jährlich · 6 Monate zahlen, 12 bekommen (50 % RABATT)", billed: "{p} jährlich abgerechnet — 6 Monate GRATIS",
    plans: [
      { n: "Free", q: "100 Anfragen pro Tag", d: "Baue und teste deine Integration, bevor du zahlst.", f: ["Alle Endpunkte und Felder", "Ein Markt oder alle", "Foto und Quellenlink in jeder Zeile"], c: "Gratis-Key holen" },
      { n: "Pro", q: "5.000 Anfragen pro Tag", d: "Für eine Website mit stets aktuellem Bestand.", f: ["Alles aus Free", "Alle Märkte mit einem Key", "Preise in Landeswährung und Euro", "Support per WhatsApp"], c: "Zugang holen" },
      { n: "Business", q: "25.000 Anfragen pro Tag", d: "Für mehrere Websites oder einen wachsenden Marktplatz.", f: ["Alles aus Pro", "Mehrere Websites mit einem Key", "Vollständige Inseratdetails", "Neue Märkte auf Anfrage"], c: "Zugang holen" },
      { n: "Enterprise", q: "Unbegrenzte Anfragen", d: "Für Marktplätze, die den ganzen Tag suchen.", f: ["Alles aus Business", "Kein Tageslimit", "Eigene Feldnamen", "Individuelle Arbeit inklusive"], c: "Zugang holen" },
    ],
  },
  services: {
    kicker: "Services", a: "Für dich gebaut.", b: "Ohne Integrationsaufwand.", sub: "Sag mir, was du brauchst. Den Preis vereinbaren wir, bevor die Arbeit beginnt.",
    talk: "Erst besprechen:", tag: "Am häufigsten angefragt", fixed: "Festpreis, vorab vereinbart", from: "ab", start: "Projekt starten", ask: "Dazu anfragen",
    main: { t: "Komplette Website, für dich gebaut", d: "Ein fertiger Marktplatz oder eine Händlerseite mit Live-Daten, deiner Marke und deiner Domain.", f: ["Design, Entwicklung und Launch", "Suche, Filter und Fahrzeugseiten", "Beliebige Märkte kombinierbar", "Von uns gehostet oder übergeben"] },
    items: [
      { g: "Händler", t: "Bestandsseite für dein Autohaus", d: "Deine Autos online und aktuell, in der Website, die du schon hast." },
      { g: "Importeure", t: "Importpreis-Rechner", d: "Vergleiche ein Auto über Länder hinweg, inklusive Transport, Zoll und MwSt." },
      { g: "Automation", t: "WhatsApp- und Telegram-Alarme", d: "Eine Nachricht, sobald ein Auto zu deiner Suche und deinem Preis passt." },
      { g: "Abdeckung", t: "Adapter für neue Märkte", d: "Ein fehlendes Land oder Portal, ergänzt im selben JSON-Format." },
      { g: "Daten", t: "Individuelle Datenfeeds", d: "Tägliche Exporte als CSV, XML oder JSON, passend zu deinem System." },
    ],
  },
  docs: { kicker: "Für Entwickler", a: "Fünf Endpunkte.", b: "Hier ausführen.", sub: "Kopiere den cURL-Befehl oder sende die Anfrage direkt von dieser Seite.", full: "Vollständige Doku öffnen" },
  faq: {
    kicker: "FAQ", a: "Fragen", b: "und Antworten.",
    items: [
      { q: "Brauche ich eine Karte für den Gratis-Key?", a: "Nein. E-Mail eingeben, Key kopieren, loslegen. Der Gratis-Plan umfasst 100 Anfragen pro Tag und läuft nicht ab." },
      { q: "Ist das Format in jedem Land gleich?", a: "Ja. Jede Zeile hat dieselben 13 Felder mit denselben Namen. Nur der Ländercode in der URL ändert sich." },
      { q: "In welcher Währung sind die Preise?", a: "In beiden. „p“ und „cur“ enthalten den Preis aus dem Inserat, „eur“ denselben Preis in Euro." },
      { q: "Kann ich auf das Originalinserat verlinken?", a: "Ja. Das Feld „u“ enthält den Quellenlink, „src“ nennt die Seite." },
      { q: "Was passiert beim Erreichen des Tageslimits?", a: "Die API antwortet mit Status 429, bis das Limit zurückgesetzt wird. Jede Antwort zeigt, wie viele Anfragen übrig sind." },
      { q: "Mein Land fehlt. Könnt ihr es ergänzen?", a: "Meistens ja. Schick Land und gewünschte Seite per WhatsApp, dann bekommst du Preis und Termin." },
    ],
  },
  cta: { a: "Deine erste Anfrage ist", b: "eine Minute entfernt.", sub: "Key erstellen, Befehl einfügen, Autos sehen." },
  footer: { tag: "Autodaten für Importeure, Händler, Marktplätze und die Entwickler dahinter.", talk: "Mit einem Menschen sprechen", product: "Produkt", dev: "Entwickler", creator: "Entwickelt von", portfolio: "Portfolio", legal: "Rechtliches", terms: "Nutzungsbedingungen", privacy: "Datenschutz", refund: "Rückerstattung", built: "Entworfen und gebaut von", rights: "Alle Rechte vorbehalten." },
  fuel: { petrol: "Benzin", diesel: "Diesel", hybrid: "Hybrid", electric: "Elektro" },
  gear: { automatic: "Automatik", manual: "Schaltgetriebe" },
};
export default de;
