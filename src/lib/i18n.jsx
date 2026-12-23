import { createContext, useContext, useEffect, useState } from "react";

const fr = {
  "nav.home": "Accueil",
  "nav.explore": "Explorer",
  "nav.missions": "Missions",
  "nav.pro": "Visibilité pro",
  "nav.community": "Communauté",
  "nav.faq": "FAQ",
  "nav.messages": "Messages",
  "nav.profile": "Mon profil",
  "nav.dashboard": "Tableau de bord",
  "nav.admin": "Administration",
  "nav.login": "Se connecter",
  "nav.join": "Rejoindre",
  "nav.logout": "Se déconnecter",
  "nav.menu": "Menu",
  "common.seeAll": "Tout voir",
  "common.free": "Soutien gratuit",
  "common.reciprocal": "Soutien réciproque",
  "common.counterpart": "Contrepartie",
  "common.example": "Exemple",
  "common.participants": "participants",
  "common.members": "membres",
  "common.discover": "Découvrir",
  "common.loading": "Chargement…",
  "home.eyebrow": "Communauté internationale d'entraide numérique",
  "home.titleLead": "Votre visibilité mérite une",
  "home.titleAccent": "communauté.",
  "home.text":
    "Présentez vos projets, découvrez de nouvelles opportunités et développez votre présence numérique grâce à l'entraide communautaire.",
  "home.ctaJoin": "Rejoindre la communauté",
  "home.ctaExplore": "Explorer les demandes",
  "home.ctaMissions": "Découvrir les missions",
  "home.trust": "Gratuit · Participation libre · Sans engagement",
  "home.categories.title": "Explorer par catégorie et plateforme",
  "home.categories.subtitle": "Choisissez l'espace qui correspond à votre projet numérique.",
  "home.requests.title": "Les dernières demandes",
  "home.requests.subtitle": "Des membres qui cherchent un regard, un test ou un partage.",
  "home.missions.title": "Missions disponibles",
  "home.missions.subtitle": "Des actions simples et concrètes pour faire connaître un projet.",
  "home.how.title": "Comment ça marche",
  "home.how.subtitle": "Trois temps, aucun engagement.",
  "home.faq.title": "Questions fréquentes",
  "home.faq.subtitle": "L'essentiel avant de rejoindre.",
  "home.cta.title": "Votre prochain projet mérite d'être vu.",
  "home.cta.text":
    "Rejoignez une communauté qui avance ensemble, à son rythme, sans obligation de réciprocité.",
  "home.cta.button": "Créer mon profil",
  "home.cta.whatsapp": "Écrire sur WhatsApp",
  "footer.tagline": "La plateforme internationale de visibilité numérique et d'entraide communautaire.",
  "footer.explore": "Explorer",
  "footer.community": "Communauté",
  "footer.info": "Informations",
  "footer.values": "Entraide · Réciprocité volontaire · Visibilité",
  "footer.noPayment": "Aucun paiement intégré. Participation libre et volontaire.",
  "footer.rights": "Tous droits réservés.",
};

const en = {
  "nav.home": "Home",
  "nav.explore": "Explore",
  "nav.missions": "Missions",
  "nav.pro": "Pro visibility",
  "nav.community": "Community",
  "nav.faq": "FAQ",
  "nav.messages": "Messages",
  "nav.profile": "My profile",
  "nav.dashboard": "Dashboard",
  "nav.admin": "Admin",
  "nav.login": "Sign in",
  "nav.join": "Join",
  "nav.logout": "Sign out",
  "nav.menu": "Menu",
  "common.seeAll": "See all",
  "common.free": "Free support",
  "common.reciprocal": "Mutual support",
  "common.counterpart": "In exchange",
  "common.example": "Example",
  "common.participants": "participants",
  "common.members": "members",
  "common.discover": "Discover",
  "common.loading": "Loading…",
  "home.eyebrow": "International digital mutual-aid community",
  "home.titleLead": "Your visibility deserves a",
  "home.titleAccent": "community.",
  "home.text":
    "Present your projects, discover new opportunities and grow your digital presence through community mutual aid.",
  "home.ctaJoin": "Join the community",
  "home.ctaExplore": "Explore requests",
  "home.ctaMissions": "Discover missions",
  "home.trust": "Free · Voluntary · No commitment",
  "home.categories.title": "Browse by category and platform",
  "home.categories.subtitle": "Pick the space that matches your digital project.",
  "home.requests.title": "Latest requests",
  "home.requests.subtitle": "Members looking for a look, a test or a share.",
  "home.missions.title": "Open missions",
  "home.missions.subtitle": "Simple, concrete actions that help a project get seen.",
  "home.how.title": "How it works",
  "home.how.subtitle": "Three steps, no commitment.",
  "home.faq.title": "Frequently asked questions",
  "home.faq.subtitle": "The essentials before joining.",
  "home.cta.title": "Your next project deserves to be seen.",
  "home.cta.text":
    "Join a community that moves forward together, at its own pace, with no obligation to give back.",
  "home.cta.button": "Create my profile",
  "home.cta.whatsapp": "Message on WhatsApp",
  "footer.tagline": "The international platform for digital visibility and community mutual aid.",
  "footer.explore": "Explore",
  "footer.community": "Community",
  "footer.info": "Information",
  "footer.values": "Mutual aid · Voluntary reciprocity · Visibility",
  "footer.noPayment": "No built-in payments. Voluntary participation only.",
  "footer.rights": "All rights reserved.",
};

const dicts = { fr, en };
const I18nContext = createContext({ lang: "fr", setLang: () => {}, t: (k) => k });

export function I18nProvider({ children }) {
  const [lang, setLangState] = useState("fr");

  useEffect(() => {
    const stored = window.localStorage.getItem("lueur_lang");
    if (stored && dicts[stored]) setLangState(stored);
  }, []);

  const setLang = (next) => {
    setLangState(next);
    window.localStorage.setItem("lueur_lang", next);
  };

  const t = (key) => dicts[lang]?.[key] ?? dicts.fr[key] ?? key;

  return <I18nContext.Provider value={{ lang, setLang, t }}>{children}</I18nContext.Provider>;
}

export const useI18n = () => useContext(I18nContext);