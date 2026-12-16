import type { LeadType } from "@/generated/prisma/enums";

export type ReplyTemplate = { label: string; body: string };

/**
 * Starting points for staff replies. Anything in [BRACKETS] must be filled in before sending.
 * Wording never promises a transfer: every reply keeps it subject to in-person verification.
 */
export function replyTemplates(o: { type: LeadType; firstName: string; item: string | null; phone: string }): ReplyTemplate[] {
  const hi = `Hi ${o.firstName},`;
  const item = o.item ?? "the item you asked about";
  const bring = "Please bring your valid Massachusetts license. The transfer is completed in person at our counter and is subject to license verification and the required background check.";
  const sign = `\n\nOST Defense\n${o.phone}`;
  const t: ReplyTemplate[] = [];

  if (o.type === "HOLD") {
    t.push(
      { label: "Hold confirmed", body: `${hi}\n\nGood news: ${item} is available and we have set it aside for you until [DATE].\n\n${bring}\n\nLet us know what day works for you to come in.${sign}` },
      { label: "Need a quick call", body: `${hi}\n\nThanks for your hold request on ${item}. Before we set it aside we need to confirm a couple of details with you. What is a good time to call, or you can reach us at ${o.phone}.${sign}` },
      { label: "No longer available", body: `${hi}\n\nThank you for your request. Unfortunately ${item} is no longer available. If you would like, we can look for another one or suggest something similar. Just reply and tell us what matters most to you.${sign}` },
      { label: "Cannot transfer", body: `${hi}\n\nThank you for your request. Based on what you told us, we are not able to transfer ${item} to you under Massachusetts law. We are glad to go over options that we can transfer. Reply here or call ${o.phone}.${sign}` },
    );
  } else if (o.type === "APPOINTMENT") {
    t.push(
      { label: "Confirm the time", body: `${hi}\n\nYour appointment is confirmed for [DAY] at [TIME].${o.item ? ` We will have ${item} out for you.` : ""}\n\nIf you plan to take anything home that day: ${bring.charAt(0).toLowerCase()}${bring.slice(1)}${sign}` },
      { label: "Offer another time", body: `${hi}\n\nThanks for asking to come in. We cannot do the time you picked, but we can offer [DAY] at [TIME] or [DAY] at [TIME]. Does either work?${sign}` },
    );
  } else if (o.type === "SPECIAL_ORDER") {
    t.push(
      { label: "Looking into it", body: `${hi}\n\nThanks for the details. We are checking availability and that it can lawfully be transferred to you in Massachusetts. We will come back to you by [DATE] with what we find. Nothing is ordered until you approve.${sign}` },
      { label: "Send a quote", body: `${hi}\n\nWe can source ${item}.\n\nPrice: [PRICE]\nEstimated arrival: [TIMING]\n\nNothing is ordered until you tell us to go ahead. ${bring}${sign}` },
      { label: "Cannot source", body: `${hi}\n\nWe looked into your request and cannot source this one, or cannot transfer it in Massachusetts. [REASON]. If a close alternative would work, tell us and we will look again.${sign}` },
    );
  } else if (o.type === "TRADE_IN") {
    t.push(
      { label: "Arrange a look", body: `${hi}\n\nThanks for telling us what you have. We would like to see it in person. Could you bring it in on [DAY] at [TIME]? Please transport it unloaded and cased, and bring your valid Massachusetts license.\n\nAny figure before we see it is only an estimate. We make an offer after inspection.${sign}` },
      { label: "Ask for photos", body: `${hi}\n\nThanks for reaching out. To give you a useful estimate before you make the trip, could you reply with a few clear photos: both sides, any markings, and anything that came with it (box, papers, magazines)?${sign}` },
      { label: "Not for us", body: `${hi}\n\nThank you for offering this to us. It is not something we can take in right now. [REASON]. We appreciate you thinking of us.${sign}` },
    );
  }
  t.push({ label: "Got your message", body: `${hi}\n\nThanks for getting in touch. We have your message and will get back to you with an answer by [DATE]. If it is urgent, call us at ${o.phone}.${sign}` });
  return t;
}
