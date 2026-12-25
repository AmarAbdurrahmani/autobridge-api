import type { Metadata } from "next";
import { LegalPage, MailLink, TextLink } from "@/components/legal";
import { site } from "@/lib/site";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description: "Which personal data the AutoBridge API uses, why, and who receives it.",
  alternates: { canonical: "/privacy" },
};

export default function Page() {
  return (
    <LegalPage path="/privacy"
      intro={<p>This policy explains which personal data {site.brand} uses and why. {site.creator} operates the service and is responsible for the data (the “controller”). You can reach us at <MailLink />.</p>}
      sections={[
        ["Data we use", <ul key="b">
          <li><strong className="text-slate-900">Email address and market</strong>, when you create a free key or pay for a plan. We use them to provide the key, answer you and keep a record of the order.</li>
          <li><strong className="text-slate-900">Payment details</strong>: the plan, the order or transaction number and the payment status. We never see or store your full card number.</li>
          <li><strong className="text-slate-900">Crypto payment details</strong>, when you pay with crypto: the payment number, the coin and the amount. We put them on your invoice together with your email address.</li>
          <li><strong className="text-slate-900">IP address and request data</strong>, to apply request limits, keep the service secure and find errors.</li>
          <li><strong className="text-slate-900">Messages</strong> you send us by email or WhatsApp.</li>
        </ul>],
        ["Why we may use it", <p key="b">We use this data to provide the service you asked for (contract), to keep it secure and prevent abuse (legitimate interest), and to meet accounting and tax duties (legal obligation). We do not sell personal data and do not use it for advertising.</p>],
        ["Who receives it", <>
          <ul>
            <li><strong className="text-slate-900">Vercel</strong> hosts the website and the API and processes technical logs.</li>
            <li><strong className="text-slate-900">Upstash</strong> stores keys, crypto orders and invoices with their email address, and counts requests.</li>
            <li><strong className="text-slate-900">Resend</strong> delivers the email with your key.</li>
            <li><strong className="text-slate-900">Paddle.com</strong> handles card, PayPal and Apple Pay orders as Merchant of Record, under its own <TextLink href="https://www.paddle.com/legal/privacy">privacy policy</TextLink>.</li>
            <li><strong className="text-slate-900">NOWPayments</strong> handles crypto payments. It receives the plan, the price and an order number from us, and your payment from you. Blockchain transactions are public and permanent.</li>
            <li><strong className="text-slate-900">WhatsApp</strong>, if you choose to contact us there.</li>
          </ul>
          <p>Some of these companies process data outside your country. They use the safeguards that the law requires for this, such as standard contractual clauses.</p>
        </>],
        ["Cookies and browser storage", <p key="b">We set no advertising or analytics cookies. Your browser stores your language choice and, if you start a crypto payment, its order number, so that you can return to it. Paddle loads only when you start a card payment and may set the cookies it needs for payment and fraud prevention.</p>],
        ["How long we keep it", <p key="b">We keep order records for as long as tax and accounting law requires. We delete other emails and messages when they are no longer needed for the service or your request, or earlier if you ask. Request counters are temporary.</p>],
        ["Your rights", <p key="b">You can ask to see, correct, export or delete your data, and you can object to its use or ask us to limit it. Write to <MailLink /> and we will answer within one month. You can also complain to the data protection authority of your country.</p>],
        ["Security", <p key="b">Connections to the website and the API are encrypted. No system is completely secure, so please keep your API key private.</p>],
        ["Children", <p key="b">The service is meant for businesses and developers, not for anyone under 18.</p>],
        ["Changes and contact", <p key="b">If this policy changes, we update this page and the date at the top. {site.brand} is operated by {site.creator}. Email: <MailLink /></p>],
      ]} />
  );
}
