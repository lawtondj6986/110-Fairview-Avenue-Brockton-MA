export const SERVICES = [
  {
    slug: "appointment",
    href: "/services/appointment",
    eyebrow: "By appointment",
    title: "Private appointment",
    blurb: "Time at the counter set aside for you. See an item in hand, compare options and ask every question without a line behind you.",
    points: ["One-on-one with staff", "Items pulled and ready when you arrive", "Transfers and pickups scheduled around you"],
    cta: "Request an appointment",
  },
  {
    slug: "special-order",
    href: "/services/special-order",
    eyebrow: "Sourcing",
    title: "Special order & locate",
    blurb: "After a specific make, model or configuration that is not in the case? Tell us exactly what you want and we will go and look for it.",
    points: ["Hard-to-find and premium pieces", "Straight answer on Massachusetts legality first", "Nothing ordered until you approve the quote"],
    cta: "Start a request",
  },
  {
    slug: "custom",
    href: "/services/special-order?kind=custom",
    eyebrow: "Type 07 manufacturer",
    title: "Custom work",
    blurb: "As a licensed manufacturer we can discuss work built to your specification, within what federal and Massachusetts law allow for you.",
    points: ["Specified with you, not picked off a shelf", "Compliance reviewed before any work starts", "Transferred in person like every firearm"],
    cta: "Discuss a build",
  },
] as const;
