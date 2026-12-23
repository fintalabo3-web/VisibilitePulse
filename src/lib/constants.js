import { Camera, Film, Globe2, Music2, Share2, Smartphone, Sparkles } from "lucide-react";
import { IMAGES } from "@/lib/images";

export const CATEGORIES = [
  {
    value: "reseaux_sociaux",
    fr: "Réseaux sociaux",
    en: "Social media",
    descFr: "Découverte de pages, publications, chaînes et profils.",
    descEn: "Get pages, posts, channels and profiles discovered.",
    icon: Share2,
    tone: "bg-signal/10 text-signal",
  },
  {
    value: "applications",
    fr: "Applications & développement",
    en: "Apps & development",
    descFr: "Tests, retours d'expérience, bugs et suggestions.",
    descEn: "Testing, feedback, bugs and suggestions.",
    icon: Smartphone,
    tone: "bg-secondary text-secondary-foreground",
  },
  {
    value: "sites",
    fr: "Sites Internet",
    en: "Websites",
    descFr: "Visites, design, fonctionnalités et expérience utilisateur.",
    descEn: "Visits, design, features and user experience.",
    icon: Globe2,
    tone: "bg-primary/10 text-primary",
  },
  {
    value: "autres",
    fr: "Autres projets",
    en: "Other projects",
    descFr: "Toute initiative qui a besoin d'un regard communautaire.",
    descEn: "Any initiative that needs a community's attention.",
    icon: Sparkles,
    tone: "bg-muted text-muted-foreground",
  },
];

// Cartes illustrées : catégories et plateformes les plus demandées.
export const EXPLORE_TILES = [
  {
    key: "facebook",
    fr: "Facebook et réseaux sociaux",
    en: "Facebook & social media",
    platform: "facebook",
    image: IMAGES.catSocial,
    icon: Share2,
    tone: "bg-primary/10 text-primary",
  },
  {
    key: "youtube",
    fr: "YouTube",
    en: "YouTube",
    platform: "youtube",
    image: IMAGES.catYoutube,
    icon: Film,
    tone: "bg-destructive/10 text-destructive",
  },
  {
    key: "instagram",
    fr: "Instagram",
    en: "Instagram",
    platform: "instagram",
    image: IMAGES.catInstagram,
    icon: Camera,
    tone: "bg-signal/10 text-signal",
  },
  {
    key: "tiktok",
    fr: "TikTok",
    en: "TikTok",
    platform: "tiktok",
    image: IMAGES.catTiktok,
    icon: Music2,
    tone: "bg-secondary text-secondary-foreground",
  },
  {
    key: "applications",
    fr: "Applications et développement",
    en: "Apps & development",
    category: "applications",
    image: IMAGES.catApps,
    icon: Smartphone,
    tone: "bg-secondary text-secondary-foreground",
  },
  {
    key: "sites",
    fr: "Sites Internet",
    en: "Websites",
    category: "sites",
    image: IMAGES.catSites,
    icon: Globe2,
    tone: "bg-primary/10 text-primary",
  },
  {
    key: "autres",
    fr: "Autres projets",
    en: "Other projects",
    category: "autres",
    image: IMAGES.catOther,
    icon: Sparkles,
    tone: "bg-muted text-muted-foreground",
  },
];

export const PLATFORMS = [
  { value: "facebook", label: "Facebook" },
  { value: "youtube", label: "YouTube" },
  { value: "instagram", label: "Instagram" },
  { value: "tiktok", label: "TikTok" },
  { value: "whatsapp", label: "WhatsApp" },
  { value: "telegram", label: "Telegram" },
  { value: "x", label: "X" },
  { value: "linkedin", label: "LinkedIn" },
  { value: "snapchat", label: "Snapchat" },
  { value: "pinterest", label: "Pinterest" },
  { value: "autre_reseau", label: "Autres réseaux sociaux" },
  { value: "application", label: "Application" },
  { value: "site_web", label: "Site Internet" },
  { value: "autre", label: "Autre" },
];

export const SUPPORT_TYPES = [
  { value: "decouverte", label: "Découverte de la publication", category: "reseaux_sociaux" },
  { value: "reactions", label: "Réactions et appréciations", category: "reseaux_sociaux" },
  { value: "commentaires", label: "Commentaires pertinents", category: "reseaux_sociaux" },
  { value: "partages", label: "Partage volontaire", category: "reseaux_sociaux" },
  { value: "recommandation", label: "Recommandation de page", category: "reseaux_sociaux" },
  { value: "abonnement", label: "Abonnement volontaire", category: "reseaux_sociaux" },
  { value: "chaine", label: "Découverte de chaîne", category: "reseaux_sociaux" },
  { value: "retour_contenu", label: "Retour sur le contenu", category: "reseaux_sociaux" },
  { value: "test_app", label: "Test fonctionnel", category: "applications" },
  { value: "retour_app", label: "Retour d'expérience", category: "applications" },
  { value: "bug", label: "Signalement de bug", category: "applications" },
  { value: "suggestion", label: "Suggestion d'amélioration", category: "applications" },
  { value: "evaluation", label: "Évaluation honnête", category: "applications" },
  { value: "visite", label: "Visite volontaire", category: "sites" },
  { value: "test_ux", label: "Test d'utilisation", category: "sites" },
  { value: "design", label: "Retour sur le design", category: "sites" },
  { value: "verification", label: "Vérification de fonctionnalités", category: "sites" },
  { value: "boutique", label: "Découverte de boutique", category: "sites" },
  { value: "libre", label: "Soutien libre", category: "autres" },
];

export const PARTICIPATION_MODES = [
  {
    value: "gratuit",
    label: "Soutien gratuit",
    short: "Gratuit",
    desc: "J'aide sans attendre de contrepartie.",
    tone: "bg-signal/10 text-signal border-signal/20",
  },
  {
    value: "reciproque",
    label: "Soutien réciproque",
    short: "Réciproque",
    desc: "J'aide si un soutien en retour est possible, selon ce qui arrange chacun.",
    tone: "bg-primary/10 text-primary border-primary/20",
  },
  {
    value: "contrepartie",
    label: "Contrepartie non financière",
    short: "Contrepartie",
    desc: "En échange d'un autre coup de main : test, visite, recommandation.",
    tone: "bg-secondary text-secondary-foreground border-secondary-foreground/15",
  },
];

export const ACTIVITY_TYPES = [
  { value: "createur", label: "Créateur de contenu" },
  { value: "entreprise", label: "Entreprise" },
  { value: "association", label: "Association" },
  { value: "developpeur", label: "Développeur" },
  { value: "particulier", label: "Particulier" },
  { value: "autre", label: "Autre" },
];

export const REQUEST_STATUS = {
  active: { label: "Active", tone: "bg-signal/10 text-signal" },
  cloturee: { label: "Clôturée", tone: "bg-secondary text-muted-foreground" },
  masquee: { label: "Masquée", tone: "bg-[#FBE7E4] text-[#A3352A]" },
};

export const MISSION_STATUS = {
  ouverte: { label: "Ouverte", tone: "bg-signal/10 text-signal" },
  en_cours: { label: "En cours", tone: "bg-primary/10 text-primary" },
  terminee: { label: "Terminée", tone: "bg-secondary text-muted-foreground" },
  fermee: { label: "Fermée", tone: "bg-[#FBE7E4] text-[#A3352A]" },
};

export const ASSIGNMENT_STATUS = {
  acceptee: { label: "Acceptée", tone: "bg-primary/10 text-primary" },
  soumise: { label: "Preuve soumise", tone: "bg-secondary text-secondary-foreground" },
  validee: { label: "Validée", tone: "bg-signal/10 text-signal" },
  refusee: { label: "Refusée", tone: "bg-[#FBE7E4] text-[#A3352A]" },
};

export const categoryByValue = (value) => CATEGORIES.find((c) => c.value === value);
export const platformLabel = (value) => PLATFORMS.find((p) => p.value === value)?.label || value;
export const supportTypeLabel = (value) => SUPPORT_TYPES.find((s) => s.value === value)?.label || value;
export const modeByValue = (value) => PARTICIPATION_MODES.find((m) => m.value === value);