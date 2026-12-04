export const SITE_CONFIG = {
  name: "Bondhu Care",
  tagline: "Trusted Medical Facilitation Across India",
  description:
    "Connect directly with NABH and JCI accredited Indian hospitals and specialist doctors for second opinions, treatment planning, and medical travel support. Patients pay hospitals directly.",
  country: "India",
  consentVersion: "2026-12",
  publicPageSize: 12,
  adminPageSize: 20,
  navLinks: [
    { label: "Hospitals", href: "/hospitals" },
    { label: "Doctors", href: "/doctors" },
    { label: "Treatments", href: "/treatments" },
    { label: "Specialties", href: "/specialties" },
    { label: "Cities", href: "/cities" },
    { label: "Guides", href: "/guides" }
  ],
  marketingLinks: [
    { label: "How It Works", href: "/how-it-works" },
    { label: "International Patients", href: "/international-patients" },
    { label: "Medical Visa", href: "/medical-visa" },
    { label: "About Us", href: "/about" }
  ],
  legalLinks: [
    { label: "Privacy Policy", href: "/privacy-policy" },
    { label: "Terms of Use", href: "/terms" }
  ]
} as const;

export const INQUIRY_STATUS_META = {
  new: { label: "New", badgeVariant: "default" },
  contacted: { label: "Contacted", badgeVariant: "secondary" },
  reports_reviewed: { label: "Reports Reviewed", badgeVariant: "secondary" },
  shared_with_hospital: { label: "Shared with Hospital", badgeVariant: "outline" },
  consultation_scheduled: { label: "Consultation Scheduled", badgeVariant: "outline" },
  admitted: { label: "Admitted", badgeVariant: "default" },
  completed: { label: "Completed", badgeVariant: "secondary" },
  closed: { label: "Closed", badgeVariant: "destructive" }
} as const;
