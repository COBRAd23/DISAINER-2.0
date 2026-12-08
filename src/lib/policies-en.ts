import type { Policy } from "@/lib/policies-data";

// Políticas en INGLÉS (las de español están en policies-data.ts, en el mismo orden).
// BORRADOR de traducción: como las de español, conviene que las revise un/a abogado/a. Las condiciones
// legales siguen siendo las de Argentina.

const months = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];

/** "2026-12-05" → "December 5, 2026". */
export function formatPolicyDateEn(iso: string) {
  const [year, month, day] = iso.split("-").map(Number);
  return `${months[(month ?? 1) - 1] ?? ""} ${day}, ${year}`;
}

export const policiesEn: Policy[] = [
  {
    slug: "work-philosophy",
    title: "Work Philosophy",
    summary: "How I work: design with intent, direct contact and a clear process.",
    description:
      "How I work at DISAINER: design with intent, direct contact, a clear process, revisions included and honesty above all.",
    intro: "Design is about deciding. Everything else is noise. That's how I work, from start to finish.",
    updated: "2026-12-05",
    sections: [
      {
        heading: "Design with intent",
        paragraphs: [
          "Every decision has a reason. I don't add elements to fill space or follow trends for their own sake: I want what you see to say what your brand is and help you get what you need.",
        ],
      },
      {
        heading: "Side by side",
        paragraphs: [
          "You talk to me, not to a middleman. I listen, ask and propose. If something doesn't convince me, or I think there's a better way, I'll tell you, respectfully and with reasons.",
        ],
      },
      {
        heading: "A clear process",
        paragraphs: ["Almost every project follows the same steps, so you always know where we are:"],
        list: [
          "First conversation and briefing: I understand what you need and why.",
          "Written proposal and quote, with scope, timeline and fees.",
          "Development and first presentation.",
          "Adjustments and revisions on what was presented.",
          "Final delivery with organized, ready-to-use files.",
        ],
      },
      {
        heading: "Revisions included",
        paragraphs: [
          "Every project includes up to three rounds of revisions on the approved proposal. If the request changes completely or there are big changes of direction, we talk about it and it's quoted separately, always before moving forward.",
        ],
      },
      {
        heading: "Timelines and communication",
        paragraphs: [
          "I give you an estimated timeline from the start and let you know if anything changes it. I reply on WhatsApp during business hours. Timelines also depend on how quickly I get the materials and your feedback.",
        ],
      },
      {
        heading: "Honesty above all",
        paragraphs: [
          "If a project isn't for me, I'll tell you and, if I can, recommend someone who's a better fit. I'd rather do a job well than take one on out of obligation.",
        ],
      },
      {
        heading: "Care for detail",
        paragraphs: [
          "I deliver files in the agreed formats, properly named and ready to use, both on screen and in print. My years in large-format print taught me that a badly solved detail costs a lot on paper.",
        ],
      },
    ],
  },
  {
    slug: "privacy-policy",
    title: "Privacy Policy",
    summary: "What data is collected, what it's used for and what your rights are.",
    description:
      "Privacy policy of iamdisainer.com: what data is collected, what it's used for, who it's shared with and how to exercise your rights under Argentine Law 25,326.",
    intro:
      "I want you to know what data of yours is used when you browse this site or write to me, and what for. It's written plainly and directly.",
    updated: "2026-12-05",
    sections: [
      {
        heading: "Who is responsible",
        paragraphs: [
          "The person responsible for processing your data is Agustín González Lartigue (DISAINER), an independent graphic designer and web developer based in Zárate, province of Buenos Aires, Argentina. The site is iamdisainer.com.",
        ],
      },
      {
        heading: "What data is collected",
        list: [
          "What you give me: when you write to me on WhatsApp or through the contact form, I receive your name, your number or email, the type of inquiry and the content of your message (for example, your project brief).",
          "Browsing data: as on any website, the server may log your IP address, device and browser type, the pages you visit and the date and time. This keeps the site working and secure, and helps understand how it's used.",
          "Browser storage: the site uses your browser's session storage only to remember whether you turned on the background music while browsing. It doesn't store personal data or identify you.",
        ],
      },
      {
        heading: "What I use it for",
        list: [
          "Answering your inquiries and preparing quotes.",
          "Doing the work we agree on and keeping in touch during the project.",
          "Invoicing and meeting legal, accounting and tax obligations.",
          "Keeping the site secure and improving it.",
        ],
        paragraphs: ["I don't sell or rent your data to anyone."],
      },
      {
        heading: "Who it's shared with",
        paragraphs: [
          "Only with the providers needed for everything to work, each under its own privacy policy:",
        ],
        list: [
          "Hosting and content delivery services for the site.",
          "Google Fonts, which serves the site's typefaces: when they load, Google receives your IP address.",
          "WhatsApp (Meta), when you write to me there.",
          "Web3Forms, the service that receives what you send through the contact form and delivers it to my inbox.",
          "Authorities, only when required by law or by an order from a competent authority.",
        ],
      },
      {
        heading: "Cookies and similar technologies",
        paragraphs: [
          "The site doesn't currently use advertising or tracking cookies. If analytics tools are added, this policy will be updated and the change announced on this page.",
        ],
      },
      {
        heading: "How long I keep your data",
        paragraphs: [
          "I keep your contact and project data while we work together and for as long as needed to meet legal and accounting obligations. After that, I delete or anonymize it.",
        ],
      },
      {
        heading: "Your rights",
        paragraphs: [
          "Under Argentina's Personal Data Protection Law 25,326, you can request access to your data, ask me to correct or update it, and ask me to delete it where applicable. Access is free of charge at intervals of no less than six months, unless you show a legitimate interest.",
          "To exercise any of these rights, write to me on WhatsApp or from the contact page, telling me what you need.",
          "The Agency for Access to Public Information, as the Control Body of Law 25,326, has the power to handle complaints and claims from anyone whose rights are affected by non-compliance with personal data protection rules.",
        ],
      },
      {
        heading: "Security",
        paragraphs: [
          "The site is served over a secure connection (HTTPS) and I limit access to your data to what is strictly necessary. No system is infallible, but I work to reduce the risks.",
        ],
      },
      {
        heading: "Minors",
        paragraphs: [
          "The site is not aimed at minors and I don't knowingly collect their data.",
        ],
      },
      {
        heading: "Changes to this policy",
        paragraphs: [
          "I may update this policy when something changes on the site or in the law. You'll always see the date of the last update at the top of the page.",
        ],
      },
    ],
  },
  {
    slug: "terms-and-conditions",
    title: "Terms and Conditions",
    summary: "The ground rules: scope, payments, revisions, usage rights and responsibilities.",
    description:
      "Terms and conditions for DISAINER's services: scope, quotes, payments, revisions, intellectual property, responsibilities and jurisdiction.",
    intro:
      "Clear rules from the start so the work flows. These terms apply to DISAINER's graphic design, branding and web design services, and are complemented by the proposal you accept for each project.",
    updated: "2026-12-05",
    sections: [
      {
        heading: "Scope of services",
        paragraphs: [
          "DISAINER offers graphic design, branding, and web design and development. The exact scope of each project (deliverables, timeline and fees) is defined in the proposal or quote you accept. Anything not listed in the proposal is not included and is quoted separately.",
        ],
      },
      {
        heading: "Quotes and acceptance",
        paragraphs: [
          "Quotes are sent in writing and are valid for the period stated in each one. The project starts once you accept the proposal and, where applicable, the first payment is received.",
        ],
      },
      {
        heading: "Payments",
        paragraphs: [
          "Fees, currency and payment method are agreed in writing in the proposal. Payment is usually split into stages: a deposit to book the spot and get started, and the balance on final delivery. Final files are delivered once full payment has been received.",
        ],
      },
      {
        heading: "Revisions",
        paragraphs: [
          "Every project includes up to three rounds of revisions on the approved proposal. Changes that alter the scope, or additional rounds, are quoted separately before they're made.",
        ],
      },
      {
        heading: "Timelines",
        paragraphs: [
          "Timelines are estimates and depend on materials, decisions and feedback arriving on time. If there are delays on your side, the timelines move accordingly.",
        ],
      },
      {
        heading: "Materials you provide",
        paragraphs: [
          "If you give me texts, images, logos, typefaces or other materials, you declare that you have the right to use them and to let me use them in the project. Licenses for third-party typefaces, photos or other resources the project requires are the client's responsibility, unless agreed otherwise.",
        ],
      },
      {
        heading: "Intellectual property and usage rights",
        paragraphs: [
          "Once the project is paid in full, I grant you the usage rights to the delivered final work for the agreed purpose. Working files, sketches, discarded ideas and the tools I used to create it remain mine.",
          "Unless you ask for confidentiality in writing, I may show the finished work in my portfolio and on my social media as part of my professional work.",
        ],
      },
      {
        heading: "Cancellation",
        paragraphs: [
          "If you want to cancel a project in progress, the work done up to that point is paid. The deposit is non-refundable once work has started, as it covers the reserved schedule and the hours already spent.",
        ],
      },
      {
        heading: "Limits of my responsibility",
        paragraphs: [
          "I bring craft and judgment to every job, but I can't guarantee specific commercial results (sales, rankings, audience response), which depend on many factors beyond design. I'm not responsible for third-party services such as hosting, domains, platforms or payment gateways, nor for any use of the delivered work outside what was agreed.",
        ],
      },
      {
        heading: "Confidentiality",
        paragraphs: [
          "Information about your business that you share with me is used only for the project and is not disclosed to third parties, unless required by law.",
        ],
      },
      {
        heading: "Use of the site",
        paragraphs: [
          "The contents of this site (texts, images, designs and code) belong to DISAINER or are used with permission. They may not be copied or reused without written permission.",
        ],
      },
      {
        heading: "Governing law and jurisdiction",
        paragraphs: [
          "These terms are governed by the laws of the Argentine Republic. In case of any dispute, the parties will first seek an agreed solution and, if none is reached, submit to the ordinary courts of Zárate, province of Buenos Aires.",
        ],
      },
      {
        heading: "Changes",
        paragraphs: [
          "I may update these terms. Projects in progress are governed by the version in force when the proposal was accepted.",
        ],
      },
    ],
  },
  {
    slug: "social-responsibility",
    title: "Social Responsibility",
    summary: "My commitments to people, to other people's work and to the environment.",
    description:
      "DISAINER's commitments to the community, accessibility, responsible use of technology and respect for other people's work.",
    intro:
      "Designing also means taking responsibility for what you put into the world. These are the commitments I work by.",
    updated: "2026-12-05",
    sections: [
      {
        heading: "Working with the community",
        paragraphs: [
          "I'm from Zárate and I work with entrepreneurs, shops and professionals in the area. I believe a well-designed brand can help a local project grow, so I try to make good design available to projects of different sizes.",
        ],
      },
      {
        heading: "Accessibility",
        paragraphs: [
          "I design so that everyone can read, understand and use what I make: enough contrast, legible typefaces, alt text on images and keyboard-friendly navigation.",
        ],
      },
      {
        heading: "Lightweight sites, responsible technology",
        paragraphs: [
          "A lightweight site uses less energy and works better on slow connections. I optimize images and code so pages weigh only what they need to.",
        ],
      },
      {
        heading: "Responsible use of artificial intelligence",
        paragraphs: [
          "I use artificial intelligence tools to support creative and production processes, never to replace judgment or design decisions. I'm committed to being transparent with my clients about when and how they're used, and to protecting copyright and privacy in every case.",
        ],
      },
      {
        heading: "Respect for other people's work",
        paragraphs: [
          "I don't copy or plagiarize other people's work. I use typefaces, images and resources with the proper license and credit authorship when needed.",
        ],
      },
      {
        heading: "Language and representation",
        paragraphs: [
          "I make sure what I design and write is respectful, inclusive and honest, without stereotypes or misleading promises.",
        ],
      },
      {
        heading: "Hearing your ideas to improve",
        paragraphs: [
          "If you think I could do better on any of these points, write to me. Every commitment improves by listening.",
        ],
      },
    ],
  },
];
