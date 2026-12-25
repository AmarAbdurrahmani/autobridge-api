import type { Metadata } from "next";
import { LegalPage, MailLink, TextLink } from "@/components/legal";
import { site } from "@/lib/site";

export const metadata: Metadata = {
  title: "Refund Policy",
  description: "Every paid AutoBridge API plan can be refunded in full within 14 days of payment.",
  alternates: { canonical: "/refund-policy" },
};

export default function Page() {
  return (
    <LegalPage path="/refund-policy"
      intro={<p>You can get a full refund of any {site.brand} payment within 14 days of the day you paid. You do not have to give a reason.</p>}
      sections={[
        ["How to ask for a refund", <>
          <p>Write to <MailLink /> within 14 days of the payment. Include the email address you paid with and the order number from your receipt, or the transaction hash (TXID) if you paid with crypto.</p>
          <p>If you paid by card, PayPal or Apple Pay, you can also ask Paddle directly at <TextLink href="https://paddle.net">paddle.net</TextLink>.</p>
        </>],
        ["Card, PayPal and Apple Pay", <p key="b">These payments are processed by Paddle.com, the Merchant of Record for the order. The refund goes back to the payment method you used. How long it takes to appear depends on your bank or payment provider.</p>],
        ["Crypto", <p key="b">Crypto payments are made directly to {site.creator} and are refunded by {site.creator}. The refund is sent in the same coin, for the US dollar value of your payment, to a wallet address that you confirm by email. Check that address carefully, because a crypto transfer cannot be reversed.</p>],
        ["Subscriptions and renewals", <p key="b">If your plan renews automatically, the same 14 days apply to each renewal payment. You can cancel at any time to stop future payments, through the link in your Paddle receipt or by writing to <MailLink />.</p>],
        ["After a refund", <p key="b">Access to the paid plan ends when the refund is made, and the API key may no longer be used. The free plan stays open to you.</p>],
        ["After 14 days", <p key="b">After 14 days payments are normally not refunded. If the service did not work as described, write anyway and we will look for a fair solution. Your rights under consumer law are not affected by this policy.</p>],
        ["Contact", <p key="b">{site.brand} is operated by {site.creator}. Email: <MailLink /></p>],
      ]} />
  );
}
