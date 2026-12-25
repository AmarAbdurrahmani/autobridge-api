import type { Locale } from ".";

const en = {
  title: "Checkout", close: "Close", card: "Card / PayPal / Apple Pay", crypto: "Pay with Crypto", days: "31 days of access", year: "12 months of access",
  sampleNote: "{n} markets are live: {list}. The others have no listings yet.",
  cardNote: "You pay on a secure page and come back here for your API key.", cardGo: "Continue to Card Payment", cardWait: "Opening the payment page…",
  usd: "Crypto is charged at the US dollar price:",
  help: "Write on WhatsApp",
  thanks: "Payment confirmed", checking: "Confirming your payment…", slow: "The payment is not confirmed yet. This page keeps checking.", back: "Back to the home page",
  cryptoNote: "You pick USDT, USDC, BTC or another coin on the secure page of NOWPayments and come back here for your API key.", cryptoGo: "Continue to Crypto Payment", resume: "Open my last crypto payment",
  pdf: "Download Invoice (PDF)", invoices: "Invoices", invoicesIntro: "Enter the API key you paid for to see its invoices.",
  keyLabel: "API key", showInvoices: "Show invoices", noInvoices: "There are no invoices for this key. For card payments Paddle sends the invoice by email.",
  errors: {
    invalid_key: "This API key is not valid.",
    not_configured: "This payment method is not available yet. Write to me and I will set up your access.",
    invalid_email: "Enter a full email address, like name@company.com.",
    wrong_amount: "The amount does not match. Write to me with the TXID and I will check it.",
    rate_limited: "Too many tries. Wait a few minutes.",
    other: "Something went wrong. Try again, or write to me on WhatsApp.",
  },
};
type Checkout = typeof en;

const sq: Checkout = {
  title: "Pagesa", close: "Mbyll", card: "Kartelë / PayPal / Apple Pay", crypto: "Paguaj me kripto", days: "31 ditë qasje", year: "12 muaj qasje",
  sampleNote: "{n} tregje janë live: {list}. Të tjerat ende nuk kanë shpallje.",
  cardNote: "Paguan në një faqe të sigurt dhe kthehesh këtu për çelësin API.", cardGo: "Vazhdo te pagesa me kartelë", cardWait: "Po hapet faqja e pagesës…",
  usd: "Kripto paguhet sipas çmimit në dollarë:",
  help: "Shkruaj në WhatsApp",
  thanks: "Pagesa u konfirmua", checking: "Po konfirmohet pagesa…", slow: "Pagesa ende nuk është konfirmuar. Kjo faqe vazhdon ta kontrollojë.", back: "Kthehu në faqen kryesore",
  cryptoNote: "Zgjedh USDT, USDC, BTC ose një monedhë tjetër në faqen e sigurt të NOWPayments dhe kthehesh këtu për çelësin API.", cryptoGo: "Vazhdo te pagesa me kripto", resume: "Hap pagesën time të fundit me kripto",
  pdf: "Shkarko faturën (PDF)", invoices: "Faturat", invoicesIntro: "Shkruaj çelësin API për të cilin ke paguar dhe shfaqen faturat e tij.",
  keyLabel: "Çelësi API", showInvoices: "Shfaq faturat", noInvoices: "Nuk ka fatura për këtë çelës. Për pagesat me kartelë, faturën e dërgon Paddle me email.",
  errors: {
    invalid_key: "Ky çelës API nuk është i vlefshëm.",
    not_configured: "Kjo mënyrë pagese ende nuk është e disponueshme. Më shkruaj dhe ta hap qasjen.",
    invalid_email: "Shkruaj një email të plotë, p.sh. emri@kompania.com.",
    wrong_amount: "Shuma nuk përputhet. Ma dërgo TXID-në dhe e kontrolloj.",
    rate_limited: "Shumë përpjekje. Prit disa minuta.",
    other: "Diçka shkoi keq. Provo përsëri ose më shkruaj në WhatsApp.",
  },
};
const de: Checkout = {
  title: "Bezahlen", close: "Schließen", card: "Karte / PayPal / Apple Pay", crypto: "Mit Krypto zahlen", days: "31 Tage Zugang", year: "12 Monate Zugang",
  sampleNote: "{n} Märkte sind live: {list}. Die anderen haben noch keine Inserate.",
  cardNote: "Du bezahlst auf einer sicheren Seite und bekommst danach hier deinen API-Key.", cardGo: "Weiter zur Kartenzahlung", cardWait: "Zahlungsseite wird geöffnet…",
  usd: "Krypto wird zum US-Dollar-Preis berechnet:",
  help: "Per WhatsApp schreiben",
  thanks: "Zahlung bestätigt", checking: "Zahlung wird bestätigt…", slow: "Die Zahlung ist noch nicht bestätigt. Diese Seite prüft weiter.", back: "Zur Startseite",
  cryptoNote: "Du wählst USDT, USDC, BTC oder eine andere Währung auf der sicheren Seite von NOWPayments und bekommst danach hier deinen API-Key.", cryptoGo: "Weiter zur Krypto-Zahlung", resume: "Meine letzte Krypto-Zahlung öffnen",
  pdf: "Rechnung herunterladen (PDF)", invoices: "Rechnungen", invoicesIntro: "Gib den API-Key ein, für den du bezahlt hast, um seine Rechnungen zu sehen.",
  keyLabel: "API-Key", showInvoices: "Rechnungen anzeigen", noInvoices: "Für diesen Key gibt es keine Rechnungen. Bei Kartenzahlungen schickt Paddle die Rechnung per E-Mail.",
  errors: {
    invalid_key: "Dieser API-Key ist ungültig.",
    not_configured: "Diese Zahlungsart ist noch nicht verfügbar. Schreib mir, dann richte ich deinen Zugang ein.",
    invalid_email: "Gib eine vollständige E-Mail-Adresse ein, z. B. name@firma.de.",
    wrong_amount: "Der Betrag stimmt nicht. Schick mir die TXID, dann sehe ich nach.",
    rate_limited: "Zu viele Versuche. Warte ein paar Minuten.",
    other: "Etwas ist schiefgelaufen. Versuche es erneut oder schreib mir per WhatsApp.",
  },
};
const fr: Checkout = {
  title: "Paiement", close: "Fermer", card: "Carte / PayPal / Apple Pay", crypto: "Payer en crypto", days: "31 jours d’accès", year: "12 mois d’accès",
  sampleNote: "{n} marchés sont en direct : {list}. Les autres n’ont pas encore d’annonces.",
  cardNote: "Vous payez sur une page sécurisée, puis revenez ici pour votre clé API.", cardGo: "Continuer vers le paiement par carte", cardWait: "Ouverture de la page de paiement…",
  usd: "Le prix en crypto suit le tarif en dollars :",
  help: "Écrire sur WhatsApp",
  thanks: "Paiement confirmé", checking: "Confirmation du paiement…", slow: "Le paiement n’est pas encore confirmé. Cette page continue de vérifier.", back: "Retour à l’accueil",
  cryptoNote: "Vous choisissez USDT, USDC, BTC ou une autre monnaie sur la page sécurisée de NOWPayments, puis revenez ici pour votre clé API.", cryptoGo: "Continuer vers le paiement en crypto", resume: "Ouvrir mon dernier paiement en crypto",
  pdf: "Télécharger la facture (PDF)", invoices: "Factures", invoicesIntro: "Saisissez la clé API que vous avez payée pour voir ses factures.",
  keyLabel: "Clé API", showInvoices: "Afficher les factures", noInvoices: "Aucune facture pour cette clé. Pour les paiements par carte, Paddle envoie la facture par email.",
  errors: {
    invalid_key: "Cette clé API n’est pas valide.",
    not_configured: "Ce moyen de paiement n’est pas encore disponible. Écrivez-moi et j’ouvrirai votre accès.",
    invalid_email: "Saisissez une adresse complète, par exemple nom@societe.com.",
    wrong_amount: "Le montant ne correspond pas. Envoyez-moi le TXID et je vérifierai.",
    rate_limited: "Trop d’essais. Attendez quelques minutes.",
    other: "Une erreur est survenue. Réessayez ou écrivez-moi sur WhatsApp.",
  },
};
const it: Checkout = {
  title: "Pagamento", close: "Chiudi", card: "Carta / PayPal / Apple Pay", crypto: "Paga in cripto", days: "31 giorni di accesso", year: "12 mesi di accesso",
  sampleNote: "{n} mercati sono live: {list}. Gli altri non hanno ancora annunci.",
  cardNote: "Paghi su una pagina sicura e poi torni qui per la tua chiave API.", cardGo: "Continua al pagamento con carta", cardWait: "Apertura della pagina di pagamento…",
  usd: "In cripto si paga il prezzo in dollari:",
  help: "Scrivi su WhatsApp",
  thanks: "Pagamento confermato", checking: "Conferma del pagamento…", slow: "Il pagamento non è ancora confermato. Questa pagina continua a controllare.", back: "Torna alla home",
  cryptoNote: "Scegli USDT, USDC, BTC o un’altra moneta sulla pagina sicura di NOWPayments e poi torni qui per la tua chiave API.", cryptoGo: "Continua al pagamento in cripto", resume: "Apri il mio ultimo pagamento in cripto",
  pdf: "Scarica la fattura (PDF)", invoices: "Fatture", invoicesIntro: "Inserisci la chiave API che hai pagato per vedere le sue fatture.",
  keyLabel: "Chiave API", showInvoices: "Mostra le fatture", noInvoices: "Non ci sono fatture per questa chiave. Per i pagamenti con carta è Paddle a inviare la fattura via email.",
  errors: {
    invalid_key: "Questa chiave API non è valida.",
    not_configured: "Questo metodo di pagamento non è ancora disponibile. Scrivimi e attivo il tuo accesso.",
    invalid_email: "Inserisci un’email completa, ad esempio nome@azienda.com.",
    wrong_amount: "L’importo non corrisponde. Mandami il TXID e controllo.",
    rate_limited: "Troppi tentativi. Aspetta qualche minuto.",
    other: "Qualcosa è andato storto. Riprova o scrivimi su WhatsApp.",
  },
};
const pt: Checkout = {
  title: "Pagamento", close: "Fechar", card: "Cartão / PayPal / Apple Pay", crypto: "Pagar com cripto", days: "31 dias de acesso", year: "12 meses de acesso",
  sampleNote: "{n} mercados estão ao vivo: {list}. Os outros ainda não têm anúncios.",
  cardNote: "Paga numa página segura e volta aqui para receber a chave API.", cardGo: "Continuar para o pagamento com cartão", cardWait: "A abrir a página de pagamento…",
  usd: "Em cripto paga-se o preço em dólares:",
  help: "Escrever no WhatsApp",
  thanks: "Pagamento confirmado", checking: "A confirmar o pagamento…", slow: "O pagamento ainda não está confirmado. Esta página continua a verificar.", back: "Voltar à página inicial",
  cryptoNote: "Escolhe USDT, USDC, BTC ou outra moeda na página segura da NOWPayments e volta aqui para receber a chave API.", cryptoGo: "Continuar para o pagamento em cripto", resume: "Abrir o meu último pagamento em cripto",
  pdf: "Descarregar a fatura (PDF)", invoices: "Faturas", invoicesIntro: "Escreva a chave API que pagou para ver as respetivas faturas.",
  keyLabel: "Chave API", showInvoices: "Mostrar faturas", noInvoices: "Não há faturas para esta chave. Nos pagamentos com cartão, a Paddle envia a fatura por email.",
  errors: {
    invalid_key: "Esta chave API não é válida.",
    not_configured: "Este método de pagamento ainda não está disponível. Escreva-me e ativo o seu acesso.",
    invalid_email: "Escreva um email completo, por exemplo nome@empresa.com.",
    wrong_amount: "O valor não coincide. Envie-me o TXID e eu verifico.",
    rate_limited: "Demasiadas tentativas. Espere alguns minutos.",
    other: "Algo correu mal. Tente de novo ou escreva-me no WhatsApp.",
  },
};
export const checkoutText: Record<Locale, Checkout> = { en, sq, de, fr, it, pt };
export const errorText = (c: Checkout, code: string) => c.errors[code as keyof Checkout["errors"]] ?? c.errors.other;
