/**
 * All site content lives here so the organisation can edit copy, prices and contacts in one place.
 * Source for most text: ABDN-Kenya organisation profile.
 */

export const site = {
  name: "Afyatrial Blood Disorders Network – Kenya",
  short: "ABDN–Kenya",
  tagline: "Care that reaches every family living with a blood disorder.",
  description:
    "ABDN–Kenya supports people and families affected by sickle cell disease and haemophilia through education, advocacy, counselling and care navigation. Give securely with M-Pesa.",
  location: "Kapsoiya, Ainabkoi Sub-County, Uasin Gishu County",
  phones: [
    { label: "0724 436 348", href: "tel:+254724436348" },
    { label: "0722 601 095", href: "tel:+254722601095" },
  ],
  email: "afyatrialnetwork@gmail.com",
  // Verify these two links before launch; they were copied from the PDF profile.
  facebook: "https://www.facebook.com/profile.php?id=61558852951281",
  instagram: "https://www.instagram.com/afyatrialsbloodordersnetwork",
};

export const nav = [
  { href: "#work", label: "Our work" },
  { href: "#give", label: "Give" },
  { href: "#regions", label: "Where we work" },
  { href: "#team", label: "Team" },
  { href: "#faq", label: "FAQ" },
];

export const pillars = [
  {
    title: "Awareness and education",
    body: "Community outreach and media campaigns that explain blood disorders such as sickle cell disease and haemophilia.",
  },
  {
    title: "Support and counselling",
    body: "Psychosocial support for patients, caregivers and families.",
  },
  {
    title: "Advocacy",
    body: "Pushing for equitable access to healthcare and for blood disorders to be part of public health policy.",
  },
  {
    title: "Capacity building",
    body: "Training community health workers and volunteers in blood disorder management.",
  },
  {
    title: "Networking and collaboration",
    body: "Working with government, hospitals and NGOs to improve diagnosis, treatment and follow-up.",
  },
  {
    title: "Research and data",
    body: "Supporting community-level data collection so that programmes and policy are based on evidence.",
  },
  {
    title: "Support and navigation",
    body: "Helping patients and families find their way through the health system to the right care.",
  },
];

/**
 * The donation price list. Amounts and wording are placeholders: confirm them with the committee
 * before launch. Each tier points at one of the network's real programme areas.
 */
export const tiers = [
  { amount: 500, name: "Awareness", body: "Goes toward community outreach on sickle cell disease and haemophilia." },
  { amount: 1000, name: "Support", body: "Goes toward counselling and psychosocial support for patients and caregivers." },
  { amount: 2500, name: "Training", body: "Goes toward training community health workers and volunteers." },
  { amount: 5000, name: "Navigation", body: "Goes toward helping families get diagnosed, treated and followed up." },
  { amount: 10000, name: "Expansion", body: "Goes toward setting up care networks in new counties." },
];

export const primaryRegion = "Ainabkoi Sub-County, Uasin Gishu County";

export const expansionCounties = [
  "Bungoma",
  "West Pokot",
  "Turkana",
  "Busia",
  "Kisumu",
  "Vihiga",
  "Homa Bay",
  "Elgeyo Marakwet",
  "Kakamega",
];

export const partners = [
  "Ministry of Health",
  "Uasin Gishu County Health Department",
  "County health departments in Bungoma, West Pokot, Turkana, Busia, Kisumu, Vihiga and Homa Bay",
  "Kenya Haemophilia Association",
  "Sickle Cell Federation of Kenya",
  "Local health facilities, schools and community health volunteers",
];

export const committee = [
  { role: "Chairperson", name: "Liz Owino" },
  { role: "Secretary", name: "Janet Chebwogen" },
  { role: "Treasurer", name: "Vincent Ochanda" },
  { role: "Committee member", name: "Micah Odoyo" },
  { role: "Committee member", name: "Malachi Kiplagat" },
  { role: "Legal advisor", name: "Geoffry Owino" },
  { role: "Finance advisor", name: "Oliva Rutto" },
];

export const advisors = [
  { role: "Medical advisor", name: "Prof. Lameck Diero" },
  { role: "Medical advisor, sickle cell disease and MDS", name: "Dr Austin Akuku" },
  { role: "Medical advisor, sickle cell disease", name: "Dr Grace Cheruiyot" },
  { role: "Pharmacist", name: "Dr Collins Saina" },
];

export const faqs = [
  {
    q: "Is my donation safe?",
    a: "Payments go through Safaricom M-Pesa. You approve each gift with your own PIN on your phone. This site never sees or stores your PIN.",
  },
  {
    q: "Which number can I use?",
    a: "Any Safaricom number registered for M-Pesa. Type it as 0712 345 678 or 254712345678.",
  },
  {
    q: "The prompt didn't appear on my phone. What now?",
    a: "Check that your phone has network, then try again. If M-Pesa charged you but this page shows no confirmation, call us on 0724 436 348 with your M-Pesa message.",
  },
  {
    q: "Can I give from outside Kenya?",
    a: "M-Pesa prompts need a Kenyan Safaricom number. If you are abroad, ask a relative to give on your behalf or email us and we will share other ways to give.",
  },
  {
    q: "Will I get a receipt?",
    a: "M-Pesa sends you an SMS confirmation straight away. If you need an acknowledgement letter, email us with your M-Pesa message.",
  },
  {
    q: "How is my gift used?",
    a: "Gifts support the network's programmes: awareness, counselling, training, navigation and expansion to new counties. Email us if you would like more detail.",
  },
];
