// PLACEHOLDER texts for the legal notice and the privacy page. Nothing here is
// final or legally checked: every value in [brackets] must be supplied by the
// owner, and the wording must be reviewed before the site goes live.
import type { Lang } from '../../i18n/ui';

export type LegalKind = 'legal' | 'privacy';

interface Page {
  title: string;
  sections: { heading: string; lines: string[] }[];
}

interface LegalTexts {
  back: string;
  draft: string;
  legal: Page;
  privacy: Page;
}

export const legalTexts: Record<Lang, LegalTexts> = {
  en: {
    back: 'Back to the home page',
    draft: 'Placeholder. This text is not final and has not been legally reviewed.',
    legal: {
      title: 'Legal notice',
      sections: [
        { heading: 'Company', lines: ['MpConseil', '[Legal form]', '[Street and number]', '[Postcode and town], Switzerland'] },
        { heading: 'Contact', lines: ['[Email address]', '[Telephone, if wanted]'] },
        { heading: 'Responsible person', lines: ['[First name and surname]'] },
        { heading: 'Commercial register', lines: ['[Company identification number (UID), if registered]'] },
        { heading: 'Liability', lines: ['[Short disclaimer for content and links]'] },
      ],
    },
    privacy: {
      title: 'Privacy',
      sections: [
        { heading: 'Who is responsible', lines: ['MpConseil, [address], [email address]'] },
        { heading: 'What data this site collects', lines: ['[Server logs of the hosting provider]', '[Anonymous visit statistics without cookies, if used]'] },
        { heading: 'When you contact us', lines: ['[What happens with email and LinkedIn messages, and how long they are kept]'] },
        { heading: 'Service providers', lines: ['[Hosting provider and country]', '[Statistics provider and country, if used]'] },
        { heading: 'Your rights', lines: ['[Information, correction and deletion under the Swiss Data Protection Act, and whom to contact]'] },
      ],
    },
  },
  de: {
    back: 'Zurück zur Startseite',
    draft: 'Platzhalter. Dieser Text ist nicht endgültig und nicht rechtlich geprüft.',
    legal: {
      title: 'Impressum',
      sections: [
        { heading: 'Unternehmen', lines: ['MpConseil', '[Rechtsform]', '[Strasse und Nummer]', '[PLZ und Ort], Schweiz'] },
        { heading: 'Kontakt', lines: ['[E-Mail-Adresse]', '[Telefon, falls gewünscht]'] },
        { heading: 'Verantwortliche Person', lines: ['[Vorname und Name]'] },
        { heading: 'Handelsregister', lines: ['[Unternehmens-Identifikationsnummer (UID), falls eingetragen]'] },
        { heading: 'Haftung', lines: ['[Kurzer Haftungsausschluss für Inhalte und Links]'] },
      ],
    },
    privacy: {
      title: 'Datenschutz',
      sections: [
        { heading: 'Verantwortliche Stelle', lines: ['MpConseil, [Adresse], [E-Mail-Adresse]'] },
        { heading: 'Welche Daten diese Website erhebt', lines: ['[Server-Protokolle des Hosting-Anbieters]', '[Anonyme Besuchsstatistik ohne Cookies, falls eingesetzt]'] },
        { heading: 'Wenn Sie uns kontaktieren', lines: ['[Was mit E-Mails und LinkedIn-Nachrichten geschieht und wie lange sie aufbewahrt werden]'] },
        { heading: 'Dienstleister', lines: ['[Hosting-Anbieter und Land]', '[Statistik-Anbieter und Land, falls eingesetzt]'] },
        { heading: 'Ihre Rechte', lines: ['[Auskunft, Berichtigung und Löschung nach dem Schweizer Datenschutzgesetz, mit Kontaktstelle]'] },
      ],
    },
  },
  fr: {
    back: 'Retour à la page d’accueil',
    draft: 'Texte provisoire. Il n’est pas définitif et n’a pas été vérifié juridiquement.',
    legal: {
      title: 'Mentions légales',
      sections: [
        { heading: 'Entreprise', lines: ['MpConseil', '[Forme juridique]', '[Rue et numéro]', '[NPA et localité], Suisse'] },
        { heading: 'Contact', lines: ['[Adresse e-mail]', '[Téléphone, si souhaité]'] },
        { heading: 'Personne responsable', lines: ['[Prénom et nom]'] },
        { heading: 'Registre du commerce', lines: ['[Numéro d’identification des entreprises (IDE), si inscrite]'] },
        { heading: 'Responsabilité', lines: ['[Brève clause de non-responsabilité pour les contenus et les liens]'] },
      ],
    },
    privacy: {
      title: 'Confidentialité',
      sections: [
        { heading: 'Responsable du traitement', lines: ['MpConseil, [adresse], [adresse e-mail]'] },
        { heading: 'Données collectées par ce site', lines: ['[Journaux du serveur de l’hébergeur]', '[Statistiques de visite anonymes sans cookies, si utilisées]'] },
        { heading: 'Lorsque vous nous contactez', lines: ['[Ce qu’il advient des e-mails et des messages LinkedIn, et leur durée de conservation]'] },
        { heading: 'Prestataires', lines: ['[Hébergeur et pays]', '[Prestataire de statistiques et pays, si utilisé]'] },
        { heading: 'Vos droits', lines: ['[Accès, rectification et suppression selon la loi suisse sur la protection des données, avec le contact]'] },
      ],
    },
  },
};
