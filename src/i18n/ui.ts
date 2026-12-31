// All site text lives here: one block per language, same keys in each.
// The texts are a first draft based on the questionnaire answers; the owner
// still has to review them.
export const languages = {
  de: 'Deutsch',
  fr: 'Français',
  en: 'English',
} as const;

export type Lang = keyof typeof languages;

// Placeholder until the owner confirms the main language.
export const defaultLang: Lang = 'fr';

// Placeholders until confirmed (see the questionnaire's open points).
export const contact = {
  email: 'contact@mpconseil.ch',
  linkedin: 'https://www.linkedin.com/company/mpconseil',
};

// The tagline comes from the LinkedIn banner and stays in English everywhere.
export const tagline = ['Mindset shift.', 'Connecting dots.', 'Real transformation.'];

interface Item {
  title: string;
  text: string;
}

export interface Texts {
  metaTitle: string;
  nav: { services: string; approach: string; about: string; contact: string };
  hero: { intro: string; primary: string; secondary: string };
  services: { eyebrow: string; title: string; items: Item[] };
  // cycle: the short labels (themes 1, 2, 5). steps: the consulting process, shown on the cycle in theme 3.
  approach: { eyebrow: string; title: string; intro: string[]; items: Item[]; cycle: string[]; steps: Item[] };
  // Founder first, current owner second. Draft texts: names, roles and wording to be confirmed.
  people: { eyebrow: string; title: string; items: { name: string; role: string; text: string }[] };
  about: { eyebrow: string; title: string; text: string; linkedin: string };
  contactSection: { eyebrow: string; title: string; text: string; email: string; linkedin: string };
  footer: { legal: string; privacy: string };
}

export const ui: Record<Lang, Texts> = {
  en: {
    metaTitle: 'MpConseil — HR strategy, recruitment and coaching',
    nav: { services: 'Services', approach: 'Approach', about: 'About', contact: 'Contact' },
    hero: {
      intro:
        'Consulting in HR strategy, talent acquisition and business transformation, for Swiss SMEs and larger companies. We help you build resilient, future-ready teams.',
      primary: 'Get in contact',
      secondary: 'Our services',
    },
    services: {
      eyebrow: 'Services',
      title: 'What we do',
      items: [
        { title: 'HR Strategy & Talent Acquisition', text: 'Talent strategy, recruitment optimisation, employer branding and talent pipelines.' },
        { title: 'Personnel Recruitment', text: 'Executive search, specialised recruitment and international placement.' },
        { title: 'Workshops & Training', text: 'Leadership development, change management and communication skills.' },
        { title: 'Coaching & Development', text: 'Executive coaching, assessments and high-potential programmes.' },
        { title: 'Outplacement Support', text: 'Career transition support for individuals and organisations during restructuring.' },
      ],
    },
    approach: {
      eyebrow: 'Approach',
      title: 'Why choose MpConseil',
      intro: [
        'MpConseil is a trusted consulting partner specialising in organisational transformation and human capital excellence. With deep expertise across German, French and English-speaking markets, we bring a unique multicultural perspective to every engagement.',
        'Our approach combines strategic thinking with practical implementation, ensuring transformation initiatives deliver measurable, sustainable results.',
      ],
      items: [
        { title: 'Multilingual expertise', text: 'Seamless service delivery across European markets.' },
        { title: 'Holistic approach', text: 'We start from where you are today and work towards where you should be. Every situation is different, so every path is too.' },
        { title: 'Proven methodologies', text: 'Evidence-based frameworks with practical experience.' },
        { title: 'Long-term partnership', text: 'Ongoing support beyond the initial engagement.' },
      ],
      cycle: ['Definition', 'Test', 'Evidence', 'Adapt'],
      steps: [
        { title: 'Discovery & Diagnosis', text: 'Deep understanding through stakeholder interviews, data analysis and organisational assessment.' },
        { title: 'Strategy & Design', text: 'Co-created, tailored solutions with detailed roadmaps and success metrics.' },
        { title: 'Implementation', text: 'Hands-on support through training, coaching and change management.' },
        { title: 'Optimisation', text: 'Measuring outcomes, gathering feedback and ensuring sustained improvement.' },
      ],
    },
    people: {
      eyebrow: 'People',
      title: 'The people behind MpConseil',
      items: [
        { name: 'Pierre', role: 'Co-founder', text: 'Pierre founded MpConseil and gave it its way of working: close to the client, across languages, and guided by results.' },
        { name: 'Yvonne', role: 'Co-founder', text: 'Yvonne leads MpConseil today. She carries this approach forward and is your first contact for new projects.' },
      ],
    },
    about: {
      eyebrow: 'About',
      title: 'A partner for transformation',
      text: 'Let’s start a conversation about how MpConseil can support your success. Whether you’re facing a specific challenge or looking to strengthen your capabilities proactively.',
      linkedin: 'MpConseil on LinkedIn',
    },
    contactSection: {
      eyebrow: 'Contact',
      title: 'Let’s talk',
      text: 'Tell us about your situation. A short email is enough to start the conversation.',
      email: 'Get in contact',
      linkedin: 'LinkedIn',
    },
    footer: { legal: 'Legal notice', privacy: 'Privacy' },
  },
  de: {
    metaTitle: 'MpConseil — HR-Strategie, Rekrutierung und Coaching',
    nav: { services: 'Leistungen', approach: 'Ansatz', about: 'Über uns', contact: 'Kontakt' },
    hero: {
      intro:
        'Beratung in HR-Strategie, Talentgewinnung und Unternehmenstransformation, für Schweizer KMU und grössere Unternehmen. Wir helfen Ihnen, widerstandsfähige und zukunftsfähige Teams aufzubauen.',
      primary: 'Kontakt aufnehmen',
      secondary: 'Unsere Leistungen',
    },
    services: {
      eyebrow: 'Leistungen',
      title: 'Was wir tun',
      items: [
        { title: 'HR-Strategie & Talent Acquisition', text: 'Talentstrategie, Optimierung der Rekrutierung, Employer Branding und Talent-Pipelines.' },
        { title: 'Personalrekrutierung', text: 'Executive Search, spezialisierte Rekrutierung und internationale Vermittlung.' },
        { title: 'Workshops & Training', text: 'Führungsentwicklung, Change Management und Kommunikation.' },
        { title: 'Coaching & Entwicklung', text: 'Executive Coaching, Assessments und Programme für High Potentials.' },
        { title: 'Outplacement', text: 'Begleitung beruflicher Neuorientierung für Einzelpersonen und Unternehmen in Restrukturierungen.' },
      ],
    },
    approach: {
      eyebrow: 'Ansatz',
      title: 'Warum MpConseil',
      intro: [
        'MpConseil ist ein verlässlicher Beratungspartner für organisatorische Transformation und Exzellenz im Personalbereich. Mit fundierter Erfahrung in deutsch-, französisch- und englischsprachigen Märkten bringen wir in jedes Mandat eine multikulturelle Perspektive ein.',
        'Unser Ansatz verbindet strategisches Denken mit praktischer Umsetzung, damit Transformationsvorhaben messbare und nachhaltige Ergebnisse liefern.',
      ],
      items: [
        { title: 'Mehrsprachige Expertise', text: 'Nahtlose Leistungserbringung in den europäischen Märkten.' },
        { title: 'Ganzheitlicher Ansatz', text: 'Wir beginnen dort, wo Sie heute stehen, und arbeiten auf das Soll hin. Jede Situation ist anders, jeder Weg auch.' },
        { title: 'Bewährte Methoden', text: 'Evidenzbasierte Modelle, verbunden mit praktischer Erfahrung.' },
        { title: 'Langfristige Partnerschaft', text: 'Begleitung über das erste Mandat hinaus.' },
      ],
      cycle: ['Definition', 'Test', 'Evidenz', 'Anpassung'],
      steps: [
        { title: 'Analyse & Diagnose', text: 'Tiefes Verständnis durch Stakeholder-Interviews, Datenanalyse und Organisationsanalyse.' },
        { title: 'Strategie & Design', text: 'Gemeinsam entwickelte, massgeschneiderte Lösungen mit detaillierten Roadmaps und Erfolgskennzahlen.' },
        { title: 'Umsetzung', text: 'Praktische Begleitung durch Training, Coaching und Change Management.' },
        { title: 'Optimierung', text: 'Ergebnisse messen, Feedback einholen und nachhaltige Verbesserung sichern.' },
      ],
    },
    people: {
      eyebrow: 'Menschen',
      title: 'Die Menschen hinter MpConseil',
      items: [
        { name: 'Pierre', role: 'Mitgründer', text: 'Pierre hat MpConseil gegründet und die Arbeitsweise geprägt: nah am Kunden, mehrsprachig und an Ergebnissen orientiert.' },
        { name: 'Yvonne', role: 'Mitgründerin', text: 'Yvonne führt MpConseil heute. Sie setzt diesen Ansatz fort und ist Ihre erste Ansprechperson für neue Projekte.' },
      ],
    },
    about: {
      eyebrow: 'Über uns',
      title: 'Ein Partner für Transformation',
      text: 'Sprechen wir darüber, wie MpConseil Ihren Erfolg unterstützen kann, ob Sie vor einer konkreten Herausforderung stehen oder Ihre Fähigkeiten vorausschauend stärken möchten.',
      linkedin: 'MpConseil auf LinkedIn',
    },
    contactSection: {
      eyebrow: 'Kontakt',
      title: 'Sprechen wir darüber',
      text: 'Schildern Sie uns Ihre Situation. Eine kurze E-Mail genügt für den Anfang.',
      email: 'Kontakt aufnehmen',
      linkedin: 'LinkedIn',
    },
    footer: { legal: 'Impressum', privacy: 'Datenschutz' },
  },
  fr: {
    metaTitle: 'MpConseil — stratégie RH, recrutement et coaching',
    nav: { services: 'Services', approach: 'Approche', about: 'À propos', contact: 'Contact' },
    hero: {
      intro:
        'Conseil en stratégie RH, acquisition de talents et transformation d’entreprise, pour les PME suisses et les grandes entreprises. Nous vous aidons à bâtir des équipes solides et prêtes pour l’avenir.',
      primary: 'Prendre contact',
      secondary: 'Nos services',
    },
    services: {
      eyebrow: 'Services',
      title: 'Ce que nous faisons',
      items: [
        { title: 'Stratégie RH & acquisition de talents', text: 'Stratégie des talents, optimisation du recrutement, marque employeur et viviers de talents.' },
        { title: 'Recrutement', text: 'Recherche de cadres, recrutement spécialisé et placement international.' },
        { title: 'Ateliers & formation', text: 'Développement du leadership, conduite du changement et communication.' },
        { title: 'Coaching & développement', text: 'Coaching de dirigeants, assessments et programmes pour hauts potentiels.' },
        { title: 'Outplacement', text: 'Accompagnement des transitions de carrière, pour les personnes et les organisations en restructuration.' },
      ],
    },
    approach: {
      eyebrow: 'Approche',
      title: 'Pourquoi choisir MpConseil',
      intro: [
        'MpConseil est un partenaire de conseil de confiance, spécialisé dans la transformation des organisations et l’excellence du capital humain. Forts d’une solide expérience des marchés germanophones, francophones et anglophones, nous apportons un regard multiculturel à chaque mandat.',
        'Notre approche associe réflexion stratégique et mise en œuvre concrète, pour que les projets de transformation produisent des résultats mesurables et durables.',
      ],
      items: [
        { title: 'Expertise multilingue', text: 'Des prestations fluides sur l’ensemble des marchés européens.' },
        { title: 'Approche globale', text: 'Nous partons de votre situation actuelle pour aller vers celle que vous visez. Chaque situation est différente, chaque chemin aussi.' },
        { title: 'Méthodes éprouvées', text: 'Des cadres fondés sur les preuves, alliés à l’expérience du terrain.' },
        { title: 'Partenariat à long terme', text: 'Un accompagnement au-delà du premier mandat.' },
      ],
      cycle: ['Définition', 'Test', 'Preuve', 'Adaptation'],
      steps: [
        { title: 'Découverte & diagnostic', text: 'Une compréhension approfondie grâce aux entretiens avec les parties prenantes, à l’analyse des données et à l’évaluation de l’organisation.' },
        { title: 'Stratégie & conception', text: 'Des solutions sur mesure, élaborées ensemble, avec feuilles de route détaillées et indicateurs de réussite.' },
        { title: 'Mise en œuvre', text: 'Un accompagnement concret par la formation, le coaching et la conduite du changement.' },
        { title: 'Optimisation', text: 'Mesurer les résultats, recueillir les retours et assurer une amélioration durable.' },
      ],
    },
    people: {
      eyebrow: 'L’équipe',
      title: 'Les personnes derrière MpConseil',
      items: [
        { name: 'Pierre', role: 'Cofondateur', text: 'Pierre a fondé MpConseil et lui a donné sa manière de travailler : proche du client, multilingue et guidée par les résultats.' },
        { name: 'Yvonne', role: 'Cofondatrice', text: 'Yvonne dirige MpConseil aujourd’hui. Elle poursuit cette approche et reste votre première interlocutrice pour tout nouveau projet.' },
      ],
    },
    about: {
      eyebrow: 'À propos',
      title: 'Un partenaire pour la transformation',
      text: 'Parlons de la manière dont MpConseil peut soutenir votre réussite, que vous fassiez face à un défi précis ou que vous souhaitiez renforcer vos capacités de manière proactive.',
      linkedin: 'MpConseil sur LinkedIn',
    },
    contactSection: {
      eyebrow: 'Contact',
      title: 'Parlons-en',
      text: 'Décrivez-nous votre situation. Un court e-mail suffit pour commencer.',
      email: 'Prendre contact',
      linkedin: 'LinkedIn',
    },
    footer: { legal: 'Mentions légales', privacy: 'Confidentialité' },
  },
};
