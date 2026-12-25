import type { Metadata } from "next";
import { LegalPage, MailLink, TextLink } from "@/components/legal";
import { amountDue, currencies, dailyLimit, paidDays } from "@/lib/plans";
import { site } from "@/lib/site";

export const metadata: Metadata = {
  title: "Terms of Service",
  description: "The terms for using the AutoBridge API website, API keys and paid plans.",
  alternates: { canonical: "/terms" },
};

const n = (v: number) => v.toLocaleString("en-US");
const { EUR } = currencies;

export default function Page() {
  return (
    <LegalPage path="/terms"
      intro={<p>These terms are an agreement between you and {site.creator}, who operates {site.brand} (“we”, “us”). By using this website, creating an API key or buying a plan, you accept them.</p>}
      sections={[
        ["The service", <>
          <p>{site.brand} is a web API that returns vehicle listing data as JSON: for example make, model, price, mileage, a picture and a source link.</p>
          <p>Not every market is connected. The website and the field “live” in each answer show which ones are. A market that is not connected returns no listings.</p>
        </>],
        ["API keys", <ul key="b">
          <li>You must give a valid email address and be at least 18 years old, or act for a company.</li>
          <li>Keep your key private. You are responsible for the requests made with it.</li>
          <li>Tell us straight away if you think someone else is using your key.</li>
        </ul>],
        ["Plans and limits", <>
          <ul>
            <li>Free: {n(dailyLimit.free!)} requests a day, no payment.</li>
            <li>Pro: €{n(EUR.prices.pro)} a month or €{n(amountDue("EUR", "pro", "yearly"))} a year, {n(dailyLimit.pro!)} requests a day.</li>
            <li>Business: €{n(EUR.prices.business)} a month or €{n(amountDue("EUR", "business", "yearly"))} a year, {n(dailyLimit.business!)} requests a day.</li>
            <li>Enterprise: €{n(EUR.prices.enterprise)} a month or €{n(amountDue("EUR", "enterprise", "yearly"))} a year, no daily limit, up to 600 requests a minute.</li>
          </ul>
          <p>A monthly key works for {paidDays.monthly} days from the payment and a yearly key for {paidDays.yearly} days. A yearly plan is paid for the whole year in advance. When a plan renews, the same key keeps working for the new period. The checkout shows the final price, any tax and whether the plan renews automatically before you pay.</p>
        </>],
        ["Payment", <>
          <p>Card, PayPal and Apple Pay orders are sold through our reseller Paddle.com. Paddle is the Merchant of Record for these orders: it takes the payment, handles tax, sends the invoice and helps with payment questions and returns. <TextLink href="https://www.paddle.com/legal/checkout-buyer-terms">Paddle’s buyer terms</TextLink> also apply to them.</p>
          <p>Crypto payments are made directly to {site.creator} at the US dollar price of the plan. NOWPayments processes them. Send the exact amount on the network shown. We cannot recover funds sent on another network or to another address.</p>
        </>],
        ["Cancellation and refunds", <p key="b">You can cancel a plan that renews at any time, and it then ends with the period you paid for. You can get a full refund within 14 days of a payment. See the <TextLink href="/refund-policy">Refund Policy</TextLink>.</p>],
        ["Acceptable use", <>
          <p>You may use the data in your own websites, apps and internal tools. You may not:</p>
          <ul>
            <li>break the law or infringe the rights of others with the service,</li>
            <li>go around the request limits, or attack or overload the service,</li>
            <li>resell or share API keys, or offer the raw API as your own competing service,</li>
            <li>use the data to send spam or to mislead buyers.</li>
          </ul>
          <p>We may suspend a key that breaks these rules. Where possible we write to you first.</p>
        </>],
        ["Listing data", <p key="b">Listings, pictures and trademarks belong to their owners. Prices and availability can be wrong or out of date, so check the original source before you rely on them. We do not sell vehicles and are not part of any deal between a buyer and a seller.</p>],
        ["Availability and changes", <p key="b">We work to keep the service running, but we do not promise that it is always available or free of errors. We may change features and prices. A price change never affects a period you have already paid for.</p>],
        ["Liability", <p key="b">The service is provided as it is. As far as the law allows, we are not liable for indirect losses or lost profit, and our total liability is limited to what you paid us in the 12 months before the claim. Nothing here limits liability that cannot be limited by law, or your rights as a consumer.</p>],
        ["Governing law", <p key="b">These terms are governed by the law of the country where {site.creator} is established. If you are a consumer, you keep the protection of the mandatory laws of the country where you live.</p>],
        ["Changes to these terms", <p key="b">We may update these terms. The date at the top shows the latest version. The version in force when you paid applies to that paid period.</p>],
        ["Contact", <p key="b">{site.brand} is operated by {site.creator}. Email: <MailLink /></p>],
      ]} />
  );
}
