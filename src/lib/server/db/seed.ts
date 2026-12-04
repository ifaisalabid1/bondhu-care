import { and, eq, isNull } from "drizzle-orm";
import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import * as schema from "./schema/index.js";
import type { GalleryImage, TipTapDoc } from "./schema/index.js";

const {
  articles,
  cities,
  doctorHospitals,
  doctorSpecialties,
  doctorTreatments,
  doctors,
  faqs,
  hospitalSpecialties,
  hospitalTreatments,
  hospitals,
  specialties,
  testimonials,
  treatments
} = schema;

interface RichSection {
  heading?: string;
  paragraphs: string[];
}

interface BuiltRichContent {
  json: TipTapDoc;
  html: string;
  text: string;
}

function escapeHtml(value: string): string {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

function buildRichContent(sections: RichSection[]): BuiltRichContent {
  const nodes: Record<string, unknown>[] = [];
  const htmlParts: string[] = [];
  const textParts: string[] = [];

  for (const section of sections) {
    if (section.heading) {
      nodes.push({
        type: "heading",
        attrs: { level: 2 },
        content: [{ type: "text", text: section.heading }]
      });
      htmlParts.push(`<h2>${escapeHtml(section.heading)}</h2>`);
      textParts.push(section.heading);
    }

    for (const paragraph of section.paragraphs) {
      nodes.push({
        type: "paragraph",
        content: [{ type: "text", text: paragraph }]
      });
      htmlParts.push(`<p>${escapeHtml(paragraph)}</p>`);
      textParts.push(paragraph);
    }
  }

  return {
    json: {
      type: "doc",
      content: nodes
    },
    html: htmlParts.join(""),
    text: textParts.join("\n\n")
  };
}

interface CitySeed {
  slug: string;
  name: string;
  state: string;
  shortDescription: string;
  heroImageKey: string;
  displayOrder: number;
  seoTitle: string;
  seoDescription: string;
  sections: RichSection[];
}

interface SpecialtySeed {
  slug: string;
  name: string;
  iconName: string;
  shortDescription: string;
  heroImageKey: string;
  displayOrder: number;
  isFeatured: boolean;
  seoTitle: string;
  seoDescription: string;
  sections: RichSection[];
}

interface TreatmentSeed {
  slug: string;
  specialtySlug: string;
  name: string;
  shortDescription: string;
  typicalHospitalStay: string;
  typicalRecoveryTime: string;
  heroImageKey: string;
  isFeatured: boolean;
  seoTitle: string;
  seoDescription: string;
  sections: RichSection[];
}

interface HospitalSeed {
  slug: string;
  citySlug: string;
  name: string;
  tagline: string;
  address: string;
  pincode: string;
  latitude: number;
  longitude: number;
  establishedYear: number;
  bedCount: number;
  icuBedCount: number;
  accreditations: string[];
  airportDistanceKm: number;
  heroImageKey: string;
  galleryKeys: GalleryImage[];
  specialtySlugs: string[];
  treatmentSlugs: string[];
  isFeatured: boolean;
  seoTitle: string;
  seoDescription: string;
  sections: RichSection[];
}

interface DoctorSeed {
  slug: string;
  primaryHospitalSlug: string;
  hospitalSlugs: string[];
  specialtySlugs: string[];
  treatmentSlugs: string[];
  name: string;
  designation: string;
  qualifications: string;
  experienceYears: number;
  languagesSpoken: string[];
  photoKey: string;
  isFeatured: boolean;
  seoTitle: string;
  seoDescription: string;
  sections: RichSection[];
}

interface ArticleSeed {
  slug: string;
  specialtySlug: string;
  treatmentSlug?: string;
  title: string;
  excerpt: string;
  coverImageKey: string;
  readingTimeMinutes: number;
  publishedAt: string;
  seoTitle: string;
  seoDescription: string;
  sections: RichSection[];
}

interface FaqSeed {
  question: string;
  answer: string;
  displayOrder: number;
}

interface TestimonialSeed {
  patientName: string;
  patientCountry: string;
  hospitalSlug: string;
  doctorSlug: string;
  treatmentSlug: string;
  quote: string;
  storyParagraphs: string[];
  isFeatured: boolean;
}

const CITY_SEEDS: CitySeed[] = [
  {
    slug: "delhi-ncr",
    name: "Delhi NCR",
    state: "Delhi & Haryana",
    shortDescription:
      "Quaternary multi-specialty institutes, organ transplant hubs, and direct international flight connectivity.",
    heroImageKey:
      "https://images.unsplash.com/photo-1587474260584-136574528ed5?auto=format&fit=crop&w=1200&q=80",
    displayOrder: 1,
    seoTitle: "Medical Treatment in Delhi NCR | JCI & NABH Hospitals | Bondhu Care",
    seoDescription:
      "Access accredited quaternary hospitals in Delhi NCR for cardiac care, liver transplants, oncology, and direct hospital billing.",
    sections: [
      {
        heading: "Why Families Choose Delhi NCR",
        paragraphs: [
          "Delhi NCR—spanning New Delhi, Gurugram, and Noida—hosts some of India's largest JCI and NABH accredited quaternary care centers equipped for high-complexity surgeries and solid organ transplants.",
          "Indira Gandhi International Airport provides non-stop connections from Bangladesh, the Middle East, Central Asia, and East Africa, with Bondhu Care coordinators supporting airport reception and nearby family accommodations."
        ]
      }
    ]
  },
  {
    slug: "mumbai",
    name: "Mumbai",
    state: "Maharashtra",
    shortDescription:
      "Renowned oncology institutes, robotic surgery centers, and premier adult & pediatric cardiac care.",
    heroImageKey:
      "https://images.unsplash.com/photo-1570168007204-dfb528c6958f?auto=format&fit=crop&w=1200&q=80",
    displayOrder: 2,
    seoTitle: "Medical Treatment in Mumbai | Accredited Hospitals | Bondhu Care",
    seoDescription:
      "Connect with senior cancer, robotic surgery, and cardiac specialists at top NABH & JCI hospitals in Mumbai.",
    sections: [
      {
        heading: "Specialized Quaternary Care in Mumbai",
        paragraphs: [
          "Mumbai stands at the forefront of medical and surgical oncology, minimally invasive robotic surgery, and complex orthopedics in Western India.",
          "Both domestic Indian families and international travelers rely on Mumbai's multidisciplinary tumor boards and dedicated international patient desks."
        ]
      }
    ]
  },
  {
    slug: "chennai",
    name: "Chennai",
    state: "Tamil Nadu",
    shortDescription:
      "India's trusted medical hub for heart and lung transplants, pediatric cardiology, and orthopedic surgery.",
    heroImageKey:
      "https://images.unsplash.com/photo-1582510003544-4d00b7f74220?auto=format&fit=crop&w=1200&q=80",
    displayOrder: 3,
    seoTitle: "Medical Treatment in Chennai | Top Hospitals & Doctors | Bondhu Care",
    seoDescription:
      "Plan cardiac surgery, transplants, or precision oncology in Chennai with direct hospital billing and zero facilitation fees.",
    sections: [
      {
        heading: "Clinical Depth Across Southern India",
        paragraphs: [
          "Chennai has a decades-long heritage of clinical excellence in cardiothoracic surgery, thoracic organ transplants, oncology, and reconstructive orthopedics.",
          "With well-connected international flights and calmer hospital corridors, families appreciate Chennai's structured diagnostic scheduling and multilingual coordinators."
        ]
      }
    ]
  },
  {
    slug: "bengaluru",
    name: "Bengaluru",
    state: "Karnataka",
    shortDescription:
      "Advanced neurosciences, bone marrow transplant programs, and modern surgical infrastructure.",
    heroImageKey:
      "https://images.unsplash.com/photo-1596176530529-78163a4f7af2?auto=format&fit=crop&w=1200&q=80",
    displayOrder: 4,
    seoTitle: "Medical Treatment in Bengaluru | Partner Hospitals | Bondhu Care",
    seoDescription:
      "Explore JCI and NABH accredited neurosciences, oncology, and joint replacement hospitals in Bengaluru.",
    sections: [
      {
        heading: "Modern Hospitals in Pleasant Climate",
        paragraphs: [
          "Bengaluru combines advanced neuro-navigation suites, robotic orthopedic platforms, and hematology units with mild year-round weather conducive to post-surgical recovery.",
          "Domestic patients from across India and international guests benefit from rapid pre-admission evaluations and clean residential stay options near hospital campuses."
        ]
      }
    ]
  },
  {
    slug: "kolkata",
    name: "Kolkata",
    state: "West Bengal",
    shortDescription:
      "Seamless care hub for Eastern India, North-East states, and Bangladesh with Bengali cultural familiarity.",
    heroImageKey:
      "https://images.unsplash.com/photo-1558431382-27e303142255?auto=format&fit=crop&w=1200&q=80",
    displayOrder: 5,
    seoTitle: "Medical Treatment in Kolkata | NABH & NABL Hospitals | Bondhu Care",
    seoDescription:
      "Trusted cardiac, gastroenterology, and orthopedic hospitals in Kolkata serving Eastern India, North-East & Bangladesh.",
    sections: [
      {
        heading: "Closest Quaternary Hub for Eastern India & Bangladesh",
        paragraphs: [
          "Kolkata is the preferred medical destination for families traveling from West Bengal, Assam, Tripura, Bihar, Odisha, and neighboring Bangladesh—offering short travel times and native Bengali-speaking clinical teams.",
          "Bondhu Care's headquarters in Kolkata coordinates priority OPD appointments, guesthouse stays, and transparent direct hospital billing."
        ]
      }
    ]
  },
  {
    slug: "hyderabad",
    name: "Hyderabad",
    state: "Telangana",
    shortDescription:
      "Centers of excellence for gastroenterology, hepatology, robotic urology, and high-volume joint replacement.",
    heroImageKey:
      "https://images.unsplash.com/photo-1626014303757-6366ef55c4ab?auto=format&fit=crop&w=1200&q=80",
    displayOrder: 6,
    seoTitle: "Medical Treatment in Hyderabad | Accredited Hospitals | Bondhu Care",
    seoDescription:
      "Consult senior GI, urology, cardiac, and orthopedic specialists at accredited hospitals in Hyderabad.",
    sections: [
      {
        heading: "High-Volume Surgical & GI Excellence",
        paragraphs: [
          "Hyderabad is widely recognized across Asia for specialized gastroenterology institutes, advanced therapeutic endoscopy, and robotic urological surgery.",
          "Shamshabad International Airport links Hyderabad directly with Gulf and Southeast Asian hubs for smooth patient arrivals."
        ]
      }
    ]
  }
];

const SPECIALTY_SEEDS: SpecialtySeed[] = [
  {
    slug: "cardiac-sciences",
    name: "Cardiac Sciences",
    iconName: "heart-pulse",
    shortDescription: "CABG Bypass, Valve Replacement, TAVR, and Pediatric Cardiology.",
    heroImageKey:
      "https://images.unsplash.com/photo-1559757175-5700dde675bc?auto=format&fit=crop&w=800&q=80",
    displayOrder: 1,
    isFeatured: true,
    seoTitle: "Cardiac Sciences & Heart Surgery in India | Bondhu Care",
    seoDescription:
      "Free specialist opinions for bypass surgery (CABG), TAVR, valve repair, and pediatric heart care at India's leading hospitals.",
    sections: [
      {
        heading: "Comprehensive Adult & Pediatric Heart Care",
        paragraphs: [
          "Partner cardiac institutes in India perform tens of thousands of beating-heart bypass surgeries, minimally invasive valve repairs, and structural heart interventions annually.",
          "Share your echocardiogram or coronary angiogram reports to receive an independent surgical and interventional cardiology opinion before traveling."
        ]
      }
    ]
  },
  {
    slug: "oncology-cancer-care",
    name: "Oncology & Cancer Care",
    iconName: "ribbon",
    shortDescription: "Surgical Oncology, Chemotherapy, Precision Radiation, and Immunotherapy.",
    heroImageKey:
      "https://images.unsplash.com/photo-1579154204601-01588f351e67?auto=format&fit=crop&w=800&q=80",
    displayOrder: 2,
    isFeatured: true,
    seoTitle: "Oncology & Cancer Treatment in India | Bondhu Care",
    seoDescription:
      "Multidisciplinary tumor board review and accredited cancer centers across India with direct hospital billing.",
    sections: [
      {
        heading: "Multidisciplinary Tumor Board Approach",
        paragraphs: [
          "Leading cancer centers in India combine medical, surgical, and radiation oncologists under one multidisciplinary tumor board to personalize each stage-specific treatment protocol.",
          "Patients receive transparent sequencing covering biopsy verification, targeted immunotherapy, robotic cancer resections, and image-guided radiotherapy."
        ]
      }
    ]
  },
  {
    slug: "orthopedics-joint-replacement",
    name: "Orthopedics & Joint Replacement",
    iconName: "bone",
    shortDescription: "Robotic Knee & Hip Replacement, Complex Spine Surgery, and Sports Injury.",
    heroImageKey:
      "https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?auto=format&fit=crop&w=800&q=80",
    displayOrder: 3,
    isFeatured: true,
    seoTitle: "Orthopedics & Robotic Joint Replacement in India | Bondhu Care",
    seoDescription:
      "Connect with senior orthopedic surgeons in India for robotic knee replacement, hip arthroplasty, and spine care.",
    sections: [
      {
        heading: "Precision Joint & Spine Restoration",
        paragraphs: [
          "Robotic-arm assisted knee and hip replacement programs in India improve implant alignment, reduce soft-tissue trauma, and support earlier post-operative mobilization.",
          "Rehabilitation teams begin guided physiotherapy within 24 hours of surgery so patients regain independence safely."
        ]
      }
    ]
  },
  {
    slug: "neurosciences",
    name: "Neurosciences",
    iconName: "brain",
    shortDescription: "Brain Tumor Microsurgery, Deep Brain Stimulation, and Stroke Care.",
    heroImageKey:
      "https://images.unsplash.com/photo-1559757148-5c350d0d3c56?auto=format&fit=crop&w=800&q=80",
    displayOrder: 4,
    isFeatured: true,
    seoTitle: "Neurosciences & Neurosurgery in India | Bondhu Care",
    seoDescription:
      "Consult India's senior neurosurgeons and neurologists for skull base tumors, epilepsy, DBS, and spine decompression.",
    sections: [
      {
        heading: "High-Precision Neuro-Navigation & Spine Care",
        paragraphs: [
          "Partner neuroscience institutes deploy intraoperative MRI, neuronavigation, and neuromonitoring to safeguard critical motor and speech pathways during complex cranial and spinal surgery.",
          "Upload recent brain or spine MRI scans for confidential specialist evaluation within 24–48 hours."
        ]
      }
    ]
  },
  {
    slug: "organ-transplant",
    name: "Organ Transplant",
    iconName: "activity",
    shortDescription: "Living Donor Liver Transplant, Renal Transplant, and Bone Marrow.",
    heroImageKey:
      "https://images.unsplash.com/photo-1551076805-e1869033e561?auto=format&fit=crop&w=800&q=80",
    displayOrder: 5,
    isFeatured: true,
    seoTitle: "Liver, Kidney & Bone Marrow Transplant in India | Bondhu Care",
    seoDescription:
      "Guidance for Indian and international families seeking living-donor liver, kidney, and stem cell transplants.",
    sections: [
      {
        heading: "Regulated, High-Volume Transplant Programs",
        paragraphs: [
          "India hosts some of the highest-volume living-donor liver and renal transplant teams worldwide, adhering strictly to NOTTO and state Authorization Committee legal protocols.",
          "Bondhu Care guides families through donor compatibility checklists, legal embassy documentation, and long-term post-transplant follow-up."
        ]
      }
    ]
  },
  {
    slug: "gastroenterology",
    name: "Gastroenterology",
    iconName: "stethoscope",
    shortDescription: "Therapeutic Endoscopy, GI Oncology, Hepatology, and Laparoscopic Surgery.",
    heroImageKey:
      "https://images.unsplash.com/photo-1530497610245-94d3c16cda28?auto=format&fit=crop&w=800&q=80",
    displayOrder: 6,
    isFeatured: true,
    seoTitle: "Gastroenterology & Hepatology Care in India | Bondhu Care",
    seoDescription:
      "Find leading medical and surgical gastroenterology centers across India for liver, pancreatic, and digestive care.",
    sections: [
      {
        heading: "Digestive, Hepato-Biliary & Pancreatic Care",
        paragraphs: [
          "Specialized GI institutes integrate advanced EUS/ERCP endoscopy suites with minimally invasive hepatobiliary and colorectal surgical units.",
          "Early specialist review helps avoid unnecessary repeat endoscopies and establishes a clear diagnostic timeline before travel."
        ]
      }
    ]
  },
  {
    slug: "fertility-ivf",
    name: "Fertility & IVF",
    iconName: "heart-handshake",
    shortDescription: "IVF, ICSI, Fertility Preservation, and High-Risk Obstetrics.",
    heroImageKey:
      "https://images.unsplash.com/photo-1584515933487-779824d29309?auto=format&fit=crop&w=800&q=80",
    displayOrder: 7,
    isFeatured: true,
    seoTitle: "Fertility & IVF Treatment in India | Bondhu Care",
    seoDescription:
      "Confidential consultations with reproductive medicine specialists and embryology labs across accredited Indian centers.",
    sections: [
      {
        heading: "Ethical, Evidence-Based Reproductive Medicine",
        paragraphs: [
          "Accredited fertility centers in India follow strict ICMR guidelines with dedicated embryology cleanrooms, genetic screening (PGT), and individualized stimulation protocols.",
          "Couples receive clear cycle schedules upfront to plan work leave and travel comfortably."
        ]
      }
    ]
  },
  {
    slug: "urology-nephrology",
    name: "Urology & Nephrology",
    iconName: "shield-plus",
    shortDescription: "Robotic Prostatectomy, Laser Kidney Stone Care, and Renal Dialysis.",
    heroImageKey:
      "https://images.unsplash.com/photo-1581595220892-b0739db3ba8c?auto=format&fit=crop&w=800&q=80",
    displayOrder: 8,
    isFeatured: true,
    seoTitle: "Urology & Nephrology Treatment in India | Bondhu Care",
    seoDescription:
      "Connect with robotic urologists and senior nephrologists at India's accredited specialty hospitals.",
    sections: [
      {
        heading: "Minimally Invasive Urological & Kidney Care",
        paragraphs: [
          "Partner urology departments specialize in robotic nerve-sparing prostatectomy, partial nephrectomy, holmium laser stone surgery, and reconstructive urology.",
          "Nephrologists work closely alongside transplant teams to preserve kidney function and manage chronic renal conditions."
        ]
      }
    ]
  }
];

const TREATMENT_SEEDS: TreatmentSeed[] = [
  {
    slug: "cabg-bypass-surgery",
    specialtySlug: "cardiac-sciences",
    name: "Coronary Artery Bypass Grafting (CABG)",
    shortDescription:
      "Beating-heart and minimally invasive bypass surgery to restore blood flow across blocked coronary arteries.",
    typicalHospitalStay: "6–8 days (including 2 days in Cardiac ICU)",
    typicalRecoveryTime: "4–6 weeks for light daily activity",
    heroImageKey:
      "https://images.unsplash.com/photo-1559757175-5700dde675bc?auto=format&fit=crop&w=800&q=80",
    isFeatured: true,
    seoTitle: "CABG Heart Bypass Surgery in India | Top Surgeons | Bondhu Care",
    seoDescription:
      "Get a free cardiac surgeon review for CABG bypass surgery at accredited hospitals in India with direct billing.",
    sections: [
      {
        heading: "Clinical Overview",
        paragraphs: [
          "Coronary Artery Bypass Grafting (CABG) redirects blood around narrowed or blocked coronary arteries using healthy arterial or venous grafts. Most high-volume Indian centers routinely perform off-pump beating-heart CABG.",
          "Your angiogram CD or report is reviewed by senior cardiothoracic surgeons within 24 hours to confirm graft suitability and pre-operative fitness tests."
        ]
      }
    ]
  },
  {
    slug: "valve-replacement-tavr",
    specialtySlug: "cardiac-sciences",
    name: "Heart Valve Replacement & TAVR",
    shortDescription:
      "Surgical valve repair/replacement and catheter-based TAVR for severe aortic or mitral valve disease.",
    typicalHospitalStay: "4–7 days",
    typicalRecoveryTime: "2–5 weeks depending on approach",
    heroImageKey:
      "https://images.unsplash.com/photo-1576091160550-2173dba999ef?auto=format&fit=crop&w=800&q=80",
    isFeatured: false,
    seoTitle: "Heart Valve Replacement & TAVR in India | Bondhu Care",
    seoDescription:
      "Compare surgical valve replacement and non-surgical TAVR opinions from senior Indian heart teams.",
    sections: [
      {
        heading: "Choosing Between Surgical Repair and TAVR",
        paragraphs: [
          "Depending on patient age, valve anatomy, and surgical risk scores, heart teams evaluate whether minimally invasive valve surgery or Transcatheter Aortic Valve Replacement (TAVR) offers safer long-term durability."
        ]
      }
    ]
  },
  {
    slug: "precision-surgical-oncology",
    specialtySlug: "oncology-cancer-care",
    name: "Robotic & Organ-Preserving Surgical Oncology",
    shortDescription:
      "Multidisciplinary cancer tumor resections using robotic and minimally invasive surgical techniques.",
    typicalHospitalStay: "4–6 days",
    typicalRecoveryTime: "3–5 weeks",
    heroImageKey:
      "https://images.unsplash.com/photo-1579154204601-01588f351e67?auto=format&fit=crop&w=800&q=80",
    isFeatured: true,
    seoTitle: "Surgical Oncology & Robotic Cancer Surgery in India | Bondhu Care",
    seoDescription:
      "Consult leading surgical oncologists across India for tumor board reviews and organ-preserving procedures.",
    sections: [
      {
        heading: "Multidisciplinary Planning",
        paragraphs: [
          "Surgical oncology interventions are planned alongside medical and radiation oncologists using PET-CT staging and histopathology slides to achieve clear surgical margins while preserving organ function."
        ]
      }
    ]
  },
  {
    slug: "radiation-immunotherapy",
    specialtySlug: "oncology-cancer-care",
    name: "Precision Radiation & Targeted Immunotherapy",
    shortDescription:
      "IMRT/IGRT/SBRT radiation protocols paired with biomarker-guided targeted therapies and immunotherapy.",
    typicalHospitalStay: "Outpatient / Daycare cycles",
    typicalRecoveryTime: "Ongoing outpatient follow-up",
    heroImageKey:
      "https://images.unsplash.com/photo-1581595220892-b0739db3ba8c?auto=format&fit=crop&w=800&q=80",
    isFeatured: false,
    seoTitle: "Radiation & Immunotherapy in India | Accredited Cancer Care | Bondhu Care",
    seoDescription:
      "Access linear accelerator radiotherapy and genomic-guided immunotherapy in India without facilitation markups.",
    sections: [
      {
        heading: "Focused Tumor Control",
        paragraphs: [
          "Modern linear accelerators deliver sub-millimeter radiation doses directly to tumor beds while sparing healthy surrounding organs, complemented by molecular pathology profiling."
        ]
      }
    ]
  },
  {
    slug: "robotic-knee-replacement",
    specialtySlug: "orthopedics-joint-replacement",
    name: "Robotic Total & Partial Knee Replacement",
    shortDescription:
      "Computer-guided 3D alignment knee arthroplasty for severe osteoarthritis with faster rehabilitation.",
    typicalHospitalStay: "3–5 days",
    typicalRecoveryTime: "3–6 weeks to independent walking",
    heroImageKey:
      "https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?auto=format&fit=crop&w=800&q=80",
    isFeatured: true,
    seoTitle: "Robotic Knee Replacement in India | Senior Orthopedic Surgeons | Bondhu Care",
    seoDescription:
      "Share knee X-rays for a free orthopedic specialist plan on robotic total or partial knee replacement in India.",
    sections: [
      {
        heading: "What Robotic Guidance Adds",
        paragraphs: [
          "Pre-operative CT mapping lets orthopedic surgeons customize bone cuts and ligament balancing to each patient's natural joint geometry, minimizing blood loss and post-operative stiffness."
        ]
      }
    ]
  },
  {
    slug: "minimally-invasive-spine-surgery",
    specialtySlug: "orthopedics-joint-replacement",
    name: "Minimally Invasive Spine & Disc Decompression",
    shortDescription:
      "Endoscopic and microscopic spine decompression for herniated discs, sciatica, and spinal stenosis.",
    typicalHospitalStay: "2–4 days",
    typicalRecoveryTime: "2–4 weeks",
    heroImageKey:
      "https://images.unsplash.com/photo-1530497610245-94d3c16cda28?auto=format&fit=crop&w=800&q=80",
    isFeatured: false,
    seoTitle: "Minimally Invasive Spine Surgery in India | Bondhu Care",
    seoDescription:
      "Confidential spine surgeon opinions based on your MRI scan across accredited Indian hospitals.",
    sections: [
      {
        heading: "Targeted Nerve Decompression",
        paragraphs: [
          "Tubular retractors and high-magnification surgical microscopes relieve spinal nerve compression through keyhole incisions, preserving paraspinal muscles and accelerating mobilization."
        ]
      }
    ]
  },
  {
    slug: "brain-tumor-microsurgery",
    specialtySlug: "neurosciences",
    name: "Neuronavigated Brain Tumor Microsurgery",
    shortDescription:
      "Precision cranial microsurgery utilizing intraoperative imaging and neurophysiological monitoring.",
    typicalHospitalStay: "5–7 days",
    typicalRecoveryTime: "4–6 weeks",
    heroImageKey:
      "https://images.unsplash.com/photo-1559757148-5c350d0d3c56?auto=format&fit=crop&w=800&q=80",
    isFeatured: true,
    seoTitle: "Brain Tumor Surgery in India | Senior Neurosurgeons | Bondhu Care",
    seoDescription:
      "Connect with experienced neurosurgical centers in India equipped with neuronavigation and awake craniotomy teams.",
    sections: [
      {
        heading: "Safety Through Intraoperative Mapping",
        paragraphs: [
          "3D MRI neuronavigation and cortical mapping enable safe maximal resection of meningiomas, gliomas, and pituitary adenomas while safeguarding speech and motor pathways."
        ]
      }
    ]
  },
  {
    slug: "living-donor-liver-transplant",
    specialtySlug: "organ-transplant",
    name: "Living Donor Liver Transplant (LDLT)",
    shortDescription:
      "Coordinated donor evaluation, legal authorization, and hepatic transplantation for end-stage liver disease.",
    typicalHospitalStay: "14–21 days (recipient) / 7–9 days (donor)",
    typicalRecoveryTime: "8–12 weeks close monitoring",
    heroImageKey:
      "https://images.unsplash.com/photo-1551076805-e1869033e561?auto=format&fit=crop&w=800&q=80",
    isFeatured: true,
    seoTitle: "Living Donor Liver Transplant in India | Bondhu Care",
    seoDescription:
      "Free clinical evaluation and legal documentation guidance for liver transplant in India.",
    sections: [
      {
        heading: "Donor & Recipient Safety Protocols",
        paragraphs: [
          "Both recipient and healthy family donor undergo multi-phase liver volumetry CT and independent medical board screening prior to surgery under Indian transplant regulations."
        ]
      }
    ]
  },
  {
    slug: "renal-kidney-transplant",
    specialtySlug: "organ-transplant",
    name: "Living Donor Renal (Kidney) Transplant",
    shortDescription:
      "ABO-compatible and ABO-incompatible kidney transplantation with laparoscopic donor nephrectomy.",
    typicalHospitalStay: "7–10 days",
    typicalRecoveryTime: "6–8 weeks",
    heroImageKey:
      "https://images.unsplash.com/photo-1579154204601-01588f351e67?auto=format&fit=crop&w=800&q=80",
    isFeatured: false,
    seoTitle: "Kidney Transplant in India | Nephrology & Transplant Centers | Bondhu Care",
    seoDescription:
      "Coordinate kidney transplant evaluations, HLA crossmatch planning, and direct billing with accredited Indian hospitals.",
    sections: [
      {
        heading: "Minimally Invasive Donor Care",
        paragraphs: [
          "Laparoscopic and robotic donor nephrectomy techniques significantly reduce donor recovery discomfort while dedicated post-transplant clinics calibrate immunosuppression protocols."
        ]
      }
    ]
  },
  {
    slug: "therapeutic-endoscopy-gi",
    specialtySlug: "gastroenterology",
    name: "Advanced Therapeutic Endoscopy & GI Surgery",
    shortDescription:
      "ERCP, endoscopic ultrasound (EUS), and laparoscopic hepatobiliary & colorectal surgery.",
    typicalHospitalStay: "1–4 days",
    typicalRecoveryTime: "1–3 weeks",
    heroImageKey:
      "https://images.unsplash.com/photo-1530497610245-94d3c16cda28?auto=format&fit=crop&w=800&q=80",
    isFeatured: false,
    seoTitle: "Gastroenterology & Therapeutic Endoscopy in India | Bondhu Care",
    seoDescription:
      "Consult senior medical and surgical gastroenterologists across India for biliary, pancreatic, and digestive care.",
    sections: [
      {
        heading: "Integrated GI Diagnostics & Intervention",
        paragraphs: [
          "Third-space endoscopy and EUS-guided procedures often resolve complex biliary strictures, polyps, and early GI lesions without open abdominal surgery."
        ]
      }
    ]
  },
  {
    slug: "ivf-icsi-fertility-care",
    specialtySlug: "fertility-ivf",
    name: "IVF, ICSI & Fertility Preservation",
    shortDescription:
      "Individualized ovarian stimulation, ICSI embryology, and preimplantation genetic testing cycles.",
    typicalHospitalStay: "Daycare outpatient visits (2–3 weeks in city)",
    typicalRecoveryTime: "Immediate return to routine activity",
    heroImageKey:
      "https://images.unsplash.com/photo-1584515933487-779824d29309?auto=format&fit=crop&w=800&q=80",
    isFeatured: true,
    seoTitle: "IVF & Fertility Treatment in India | Bondhu Care",
    seoDescription:
      "Plan confidential IVF and ICSI consultations with experienced reproductive medicine specialists in India.",
    sections: [
      {
        heading: "Planned Cycle Coordination",
        paragraphs: [
          "Initial baseline hormonal reviews can begin from your home city so that clinical travel to India is timed precisely around egg retrieval and embryo transfer."
        ]
      }
    ]
  },
  {
    slug: "robotic-prostatectomy-urology",
    specialtySlug: "urology-nephrology",
    name: "Robotic Urological Surgery & Laser Stone Care",
    shortDescription:
      "Robotic nerve-sparing prostatectomy, partial nephrectomy, and RIRS laser stone removal.",
    typicalHospitalStay: "2–4 days",
    typicalRecoveryTime: "2–3 weeks",
    heroImageKey:
      "https://images.unsplash.com/photo-1581595220892-b0739db3ba8c?auto=format&fit=crop&w=800&q=80",
    isFeatured: false,
    seoTitle: "Robotic Urology & Prostate Care in India | Bondhu Care",
    seoDescription:
      "Connect with senior robotic urologists in India for prostate, kidney, and complex stone procedures.",
    sections: [
      {
        heading: "Precision Pelvic & Renal Surgery",
        paragraphs: [
          "3D robotic magnification supports nerve-sparing pelvic dissections and nephron-sparing kidney tumor resections with minimal catheter duration."
        ]
      }
    ]
  }
];

const HOSPITAL_SEEDS: HospitalSeed[] = [
  {
    slug: "indraprastha-multi-specialty-institute",
    citySlug: "delhi-ncr",
    name: "Indraprastha Multi-Specialty Institute",
    tagline: "Quaternary Cardiac, Liver Transplant & Comprehensive Oncology Center in Delhi NCR.",
    address: "Sarita Vihar Medical Corridor, Mathura Road, New Delhi",
    pincode: "110076",
    latitude: 28.5402,
    longitude: 77.2836,
    establishedYear: 1996,
    bedCount: 710,
    icuBedCount: 165,
    accreditations: ["JCI", "NABH", "NABL"],
    airportDistanceKm: 24,
    heroImageKey:
      "https://images.unsplash.com/photo-1587351021759-3e566b6af7cc?auto=format&fit=crop&w=1000&q=80",
    galleryKeys: [
      {
        key: "https://images.unsplash.com/photo-1587351021759-3e566b6af7cc?auto=format&fit=crop&w=1000&q=80",
        alt: "Indraprastha Multi-Specialty Institute campus exterior"
      },
      {
        key: "https://images.unsplash.com/photo-1519494080410-f9aa76cb4283?auto=format&fit=crop&w=1000&q=80",
        alt: "Modern clinical diagnostics and patient reception hall"
      }
    ],
    specialtySlugs: ["cardiac-sciences", "organ-transplant", "oncology-cancer-care"],
    treatmentSlugs: [
      "cabg-bypass-surgery",
      "valve-replacement-tavr",
      "living-donor-liver-transplant",
      "precision-surgical-oncology"
    ],
    isFeatured: true,
    seoTitle: "Indraprastha Multi-Specialty Institute, Delhi NCR | Bondhu Care",
    seoDescription:
      "JCI & NABH accredited 710-bed quaternary hospital in Delhi NCR specializing in cardiac surgery, liver transplants, and oncology.",
    sections: [
      {
        heading: "Clinical Capabilities & International Desk",
        paragraphs: [
          "Indraprastha Multi-Specialty Institute brings together 710 inpatient beds, dedicated transplant ICUs, and hybrid cardiac catheterization labs under continuous JCI and NABH quality accreditation.",
          "A dedicated International & Outstation Patient Lounge assists visiting families with rapid diagnostic turnaround, interpreter coordination, and direct hospital billing."
        ]
      }
    ]
  },
  {
    slug: "sahyadri-quaternary-care-centre",
    citySlug: "mumbai",
    name: "Sahyadri Quaternary Care Centre",
    tagline: "Robotic Surgery, Oncology, Orthopedics & HPB Care in Mumbai.",
    address: "Western Express Healthcare Enclave, Andheri West, Mumbai",
    pincode: "400053",
    latitude: 19.1334,
    longitude: 72.8312,
    establishedYear: 2009,
    bedCount: 550,
    icuBedCount: 130,
    accreditations: ["JCI", "NABH"],
    airportDistanceKm: 9,
    heroImageKey:
      "https://images.unsplash.com/photo-1519494026892-80bbd2d6fd0d?auto=format&fit=crop&w=1000&q=80",
    galleryKeys: [
      {
        key: "https://images.unsplash.com/photo-1519494026892-80bbd2d6fd0d?auto=format&fit=crop&w=1000&q=80",
        alt: "Sahyadri Quaternary Care Centre patient atrium"
      }
    ],
    specialtySlugs: [
      "oncology-cancer-care",
      "organ-transplant",
      "orthopedics-joint-replacement",
      "urology-nephrology"
    ],
    treatmentSlugs: [
      "precision-surgical-oncology",
      "radiation-immunotherapy",
      "living-donor-liver-transplant",
      "robotic-knee-replacement",
      "robotic-prostatectomy-urology"
    ],
    isFeatured: true,
    seoTitle: "Sahyadri Quaternary Care Centre, Mumbai | Bondhu Care",
    seoDescription:
      "JCI & NABH accredited 550-bed Mumbai hospital excelling in robotic surgery, cancer care, and HPB transplants.",
    sections: [
      {
        heading: "Convenient Access & Multidisciplinary Care",
        paragraphs: [
          "Located 25 minutes from Mumbai International Airport, Sahyadri Quaternary Care Centre features multi-arm robotic operating suites, comprehensive radiation oncology, and dedicated HPB transplant units.",
          "Patients settle all invoices directly at hospital tariffs with zero facilitation markups."
        ]
      }
    ]
  },
  {
    slug: "coromandel-heart-transplant-hospital",
    citySlug: "chennai",
    name: "Coromandel Heart & Transplant Hospital",
    tagline: "Thoracic Transplants, Pediatric Cardiology & Precision Oncology in Chennai.",
    address: "Greams Lane Medical District, Thousand Lights, Chennai",
    pincode: "600006",
    latitude: 13.0628,
    longitude: 80.2525,
    establishedYear: 1998,
    bedCount: 620,
    icuBedCount: 145,
    accreditations: ["JCI", "NABH"],
    airportDistanceKm: 17,
    heroImageKey:
      "https://images.unsplash.com/photo-1586773860418-d37222d8fce3?auto=format&fit=crop&w=1000&q=80",
    galleryKeys: [
      {
        key: "https://images.unsplash.com/photo-1586773860418-d37222d8fce3?auto=format&fit=crop&w=1000&q=80",
        alt: "Coromandel Heart and Transplant Hospital building"
      }
    ],
    specialtySlugs: ["cardiac-sciences", "oncology-cancer-care", "organ-transplant"],
    treatmentSlugs: [
      "cabg-bypass-surgery",
      "valve-replacement-tavr",
      "precision-surgical-oncology",
      "radiation-immunotherapy",
      "renal-kidney-transplant"
    ],
    isFeatured: true,
    seoTitle: "Coromandel Heart & Transplant Hospital, Chennai | Bondhu Care",
    seoDescription:
      "620-bed JCI & NABH Chennai medical center known for cardiac surgery, transplants, and precision oncology.",
    sections: [
      {
        heading: "Heritage of Clinical Outcomes",
        paragraphs: [
          "Coromandel Heart & Transplant Hospital combines senior cardiothoracic surgical leadership with specialized medical oncology clinics and round-the-clock ICU intensivists.",
          "Outstation and international families receive structured day-by-day diagnostic itineraries before arrival in Chennai."
        ]
      }
    ]
  },
  {
    slug: "bengaluru-institute-of-neuro-oncology",
    citySlug: "bengaluru",
    name: "Bengaluru Institute of Neuro & Oncology",
    tagline: "Neurosurgery, Bone Marrow Transplant & Robotic Orthopedics in Bengaluru.",
    address: "Bannerghatta Healthcare Avenue, Bengaluru",
    pincode: "560076",
    latitude: 12.8959,
    longitude: 77.5988,
    establishedYear: 2011,
    bedCount: 480,
    icuBedCount: 110,
    accreditations: ["NABH", "NABL"],
    airportDistanceKm: 42,
    heroImageKey:
      "https://images.unsplash.com/photo-1516549655169-df83a0774514?auto=format&fit=crop&w=1000&q=80",
    galleryKeys: [
      {
        key: "https://images.unsplash.com/photo-1516549655169-df83a0774514?auto=format&fit=crop&w=1000&q=80",
        alt: "Bengaluru Institute surgical theater and imaging suite"
      }
    ],
    specialtySlugs: ["neurosciences", "oncology-cancer-care", "orthopedics-joint-replacement"],
    treatmentSlugs: [
      "brain-tumor-microsurgery",
      "minimally-invasive-spine-surgery",
      "robotic-knee-replacement",
      "radiation-immunotherapy"
    ],
    isFeatured: true,
    seoTitle: "Bengaluru Institute of Neuro & Oncology | Bondhu Care",
    seoDescription:
      "480-bed NABH & NABL accredited hospital in Bengaluru specializing in neurosciences, spine care, and oncology.",
    sections: [
      {
        heading: "Intraoperative Precision & Rehabilitation",
        paragraphs: [
          "Equipped with 3-Tesla MRI suites, stereotactic radiosurgery, and robotic joint theaters, the Bengaluru Institute prioritizes functional recovery alongside surgical safety.",
          "Dedicated family counseling teams help domestic and international visitors arrange post-discharge neuro-rehabilitation."
        ]
      }
    ]
  },
  {
    slug: "eastern-medical-foundation-hospital",
    citySlug: "kolkata",
    name: "Eastern Medical Foundation Hospital",
    tagline: "Trusted Cardiac Surgery, Gastroenterology & Robotic Orthopedics in Kolkata.",
    address: "EM Bypass Healthcare Zone, Mukundapur, Kolkata",
    pincode: "700099",
    latitude: 22.4912,
    longitude: 88.4017,
    establishedYear: 2004,
    bedCount: 450,
    icuBedCount: 105,
    accreditations: ["NABH", "NABL"],
    airportDistanceKm: 21,
    heroImageKey:
      "https://images.unsplash.com/photo-1538108149393-fbbd81895907?auto=format&fit=crop&w=1000&q=80",
    galleryKeys: [
      {
        key: "https://images.unsplash.com/photo-1538108149393-fbbd81895907?auto=format&fit=crop&w=1000&q=80",
        alt: "Eastern Medical Foundation Hospital corridor"
      }
    ],
    specialtySlugs: ["orthopedics-joint-replacement", "cardiac-sciences", "gastroenterology"],
    treatmentSlugs: [
      "robotic-knee-replacement",
      "minimally-invasive-spine-surgery",
      "cabg-bypass-surgery",
      "therapeutic-endoscopy-gi"
    ],
    isFeatured: true,
    seoTitle: "Eastern Medical Foundation Hospital, Kolkata | Bondhu Care",
    seoDescription:
      "450-bed NABH hospital along EM Bypass Kolkata serving Eastern India, North-East states, and Bangladesh.",
    sections: [
      {
        heading: "Regional Excellence Along EM Bypass",
        paragraphs: [
          "Serving families across West Bengal, Assam, North-East India, and Bangladesh, Eastern Medical Foundation offers multilingual care coordinators and streamlined visa invitation processing.",
          "All outpatient consultations and surgical packages follow standard hospital billing directly at the counter."
        ]
      }
    ]
  },
  {
    slug: "deccan-advanced-specialty-hospital",
    citySlug: "hyderabad",
    name: "Deccan Advanced Specialty Hospital",
    tagline: "Gastroenterology, Robotic Urology, Fertility & Renal Care in Hyderabad.",
    address: "Jubilee & Hitec Medical Corridor, Hyderabad",
    pincode: "500081",
    latitude: 17.4418,
    longitude: 78.3806,
    establishedYear: 2012,
    bedCount: 520,
    icuBedCount: 120,
    accreditations: ["JCI", "NABH"],
    airportDistanceKm: 31,
    heroImageKey:
      "https://images.unsplash.com/photo-1504439468489-c8920d796a29?auto=format&fit=crop&w=1000&q=80",
    galleryKeys: [
      {
        key: "https://images.unsplash.com/photo-1504439468489-c8920d796a29?auto=format&fit=crop&w=1000&q=80",
        alt: "Deccan Advanced Specialty Hospital diagnostic wing"
      }
    ],
    specialtySlugs: ["gastroenterology", "urology-nephrology", "fertility-ivf", "organ-transplant"],
    treatmentSlugs: [
      "therapeutic-endoscopy-gi",
      "robotic-prostatectomy-urology",
      "ivf-icsi-fertility-care",
      "renal-kidney-transplant"
    ],
    isFeatured: true,
    seoTitle: "Deccan Advanced Specialty Hospital, Hyderabad | Bondhu Care",
    seoDescription:
      "JCI & NABH accredited 520-bed Hyderabad hospital excelling in gastroenterology, robotic urology, and fertility care.",
    sections: [
      {
        heading: "High-Volume Specialty Institutes",
        paragraphs: [
          "Deccan Advanced Specialty Hospital houses specialized centers for therapeutic endoscopy, robotic urology, renal transplantation, and assisted reproduction with transparent direct billing."
        ]
      }
    ]
  }
];

const DOCTOR_SEEDS: DoctorSeed[] = [
  {
    slug: "dr-arvind-deshmukh",
    primaryHospitalSlug: "indraprastha-multi-specialty-institute",
    hospitalSlugs: ["indraprastha-multi-specialty-institute"],
    specialtySlugs: ["cardiac-sciences"],
    treatmentSlugs: ["cabg-bypass-surgery", "valve-replacement-tavr"],
    name: "Dr. Arvind Deshmukh",
    designation: "Chairman – Adult Cardiac Surgery",
    qualifications: "MBBS, MS, MCh (CTVS)",
    experienceYears: 26,
    languagesSpoken: ["English", "Hindi", "Marathi"],
    photoKey:
      "https://images.unsplash.com/photo-1612349317150-e413f6a5b16d?auto=format&fit=crop&w=900&q=85",
    isFeatured: true,
    seoTitle: "Dr. Arvind Deshmukh – Chairman Adult Cardiac Surgery | Bondhu Care",
    seoDescription:
      "Request a free second opinion from Dr. Arvind Deshmukh (26+ yrs experience) for CABG bypass and valve replacement.",
    sections: [
      {
        heading: "Clinical Focus & Surgical Experience",
        paragraphs: [
          "Dr. Arvind Deshmukh brings over 26 years of surgical leadership in total arterial beating-heart CABG bypass, complex valve reconstructions, and minimally invasive cardiac interventions.",
          "Patients traveling from across India, Bangladesh, and East Africa consult him for second opinions on multi-vessel coronary artery disease and redo heart surgeries."
        ]
      }
    ]
  },
  {
    slug: "dr-meenakshi-sundaram",
    primaryHospitalSlug: "coromandel-heart-transplant-hospital",
    hospitalSlugs: ["coromandel-heart-transplant-hospital"],
    specialtySlugs: ["oncology-cancer-care"],
    treatmentSlugs: ["precision-surgical-oncology", "radiation-immunotherapy"],
    name: "Dr. Meenakshi Sundaram",
    designation: "Director – Precision Oncology",
    qualifications: "MBBS, MD, DM (Medical Oncology)",
    experienceYears: 21,
    languagesSpoken: ["English", "Tamil", "Hindi"],
    photoKey:
      "https://images.unsplash.com/photo-1594824476967-48c8b964273f?auto=format&fit=crop&w=900&q=85",
    isFeatured: true,
    seoTitle: "Dr. Meenakshi Sundaram – Director Precision Oncology | Bondhu Care",
    seoDescription:
      "Consult Dr. Meenakshi Sundaram (21+ yrs experience) for immunotherapy, breast oncology, and GI cancer treatment plans.",
    sections: [
      {
        heading: "Evidence-Based Systemic & Targeted Oncology",
        paragraphs: [
          "With more than two decades leading multidisciplinary tumor boards, Dr. Meenakshi Sundaram specializes in molecularly targeted therapy, immunotherapy, breast oncology, and gastrointestinal malignancies.",
          "She prioritizes clear family communication around pathology verification, treatment sequencing, and side-effect management."
        ]
      }
    ]
  },
  {
    slug: "dr-siddharth-banerjee",
    primaryHospitalSlug: "eastern-medical-foundation-hospital",
    hospitalSlugs: ["eastern-medical-foundation-hospital"],
    specialtySlugs: ["orthopedics-joint-replacement"],
    treatmentSlugs: ["robotic-knee-replacement", "minimally-invasive-spine-surgery"],
    name: "Dr. Siddharth Banerjee",
    designation: "Lead Robotic Joint Replacement Surgeon",
    qualifications: "MBBS, MS (Ortho), FRCS",
    experienceYears: 19,
    languagesSpoken: ["English", "Bengali", "Hindi"],
    photoKey:
      "https://images.unsplash.com/photo-1622253692010-333f2da6031d?auto=format&fit=crop&w=900&q=85",
    isFeatured: true,
    seoTitle: "Dr. Siddharth Banerjee – Robotic Joint Replacement Surgeon | Bondhu Care",
    seoDescription:
      "Request an orthopedic opinion from Dr. Siddharth Banerjee in Kolkata for robotic knee and hip replacement.",
    sections: [
      {
        heading: "Personalized Arthroplasty & Revision Care",
        paragraphs: [
          "Dr. Siddharth Banerjee leads the robotic joint reconstruction program in Kolkata, performing primary and complex revision knee and hip replacements with rapid-mobilization protocols.",
          "He regularly advises families from West Bengal, Assam, North-East India, and Bangladesh."
        ]
      }
    ]
  },
  {
    slug: "dr-kavita-rao",
    primaryHospitalSlug: "bengaluru-institute-of-neuro-oncology",
    hospitalSlugs: ["bengaluru-institute-of-neuro-oncology"],
    specialtySlugs: ["neurosciences"],
    treatmentSlugs: ["brain-tumor-microsurgery", "minimally-invasive-spine-surgery"],
    name: "Dr. Kavita Rao",
    designation: "Senior Consultant – Skull Base & Spine",
    qualifications: "MBBS, MCh (Neurosurgery)",
    experienceYears: 18,
    languagesSpoken: ["English", "Kannada", "Hindi", "Telugu"],
    photoKey:
      "https://images.unsplash.com/photo-1559839734-2b71ea197ec2?auto=format&fit=crop&w=900&q=85",
    isFeatured: true,
    seoTitle: "Dr. Kavita Rao – Senior Neurosurgeon in Bengaluru | Bondhu Care",
    seoDescription:
      "Consult Dr. Kavita Rao (18+ yrs experience) for skull base tumors, neuronavigated brain surgery, and spine care.",
    sections: [
      {
        heading: "Cranial Microsurgery & Keyhole Spine Care",
        paragraphs: [
          "Dr. Kavita Rao specializes in neuronavigation-guided brain tumor microsurgery, endoscopic pituitary surgery, and minimally invasive cervical and lumbar spine decompression.",
          "Her pre-travel MRI evaluations help families understand surgical versus conservative monitoring options before booking travel."
        ]
      }
    ]
  },
  {
    slug: "dr-rajeshwar-kulkarni",
    primaryHospitalSlug: "sahyadri-quaternary-care-centre",
    hospitalSlugs: ["sahyadri-quaternary-care-centre"],
    specialtySlugs: ["organ-transplant", "gastroenterology"],
    treatmentSlugs: ["living-donor-liver-transplant", "precision-surgical-oncology"],
    name: "Dr. Rajeshwar Kulkarni",
    designation: "Chief – Hepato-Pancreato-Biliary Surgery",
    qualifications: "MBBS, MS, MCh (HPB & Transplant)",
    experienceYears: 23,
    languagesSpoken: ["English", "Hindi", "Marathi"],
    photoKey:
      "https://images.unsplash.com/photo-1537368910025-700350fe46c7?auto=format&fit=crop&w=900&q=85",
    isFeatured: true,
    seoTitle: "Dr. Rajeshwar Kulkarni – Liver Transplant & HPB Chief | Bondhu Care",
    seoDescription:
      "Request a liver transplant or HPB surgical opinion from Dr. Rajeshwar Kulkarni (23+ yrs experience) in Mumbai.",
    sections: [
      {
        heading: "HPB Oncology & Living Donor Transplantation",
        paragraphs: [
          "Dr. Rajeshwar Kulkarni has led over two decades of living-donor liver transplants and complex hepatobiliary pancreatic surgeries in Mumbai.",
          "His team coordinates multi-stage donor screening and post-operative follow-up for both Indian and international families."
        ]
      }
    ]
  },
  {
    slug: "dr-anjali-menon",
    primaryHospitalSlug: "deccan-advanced-specialty-hospital",
    hospitalSlugs: ["deccan-advanced-specialty-hospital"],
    specialtySlugs: ["fertility-ivf", "urology-nephrology"],
    treatmentSlugs: ["ivf-icsi-fertility-care", "robotic-prostatectomy-urology"],
    name: "Dr. Anjali Menon",
    designation: "Clinical Director – Fertility & Pelvic Care",
    qualifications: "MBBS, MS (OBG), Fellowship IVF",
    experienceYears: 17,
    languagesSpoken: ["English", "Malayalam", "Hindi", "Telugu"],
    photoKey:
      "https://images.unsplash.com/photo-1651008376811-b90baee60c1f?auto=format&fit=crop&w=900&q=85",
    isFeatured: true,
    seoTitle: "Dr. Anjali Menon – Clinical Director Fertility & IVF | Bondhu Care",
    seoDescription:
      "Confidential consultations with Dr. Anjali Menon (17+ yrs experience) for IVF, ICSI, and fertility preservation.",
    sections: [
      {
        heading: "Individualized Reproductive Medicine",
        paragraphs: [
          "Dr. Anjali Menon directs evidence-based IVF, ICSI, recurrent implantation failure evaluation, and fertility preservation programs in Hyderabad.",
          "She structures preliminary remote bloodwork reviews so visiting couples minimize their stay away from home."
        ]
      }
    ]
  }
];

const ARTICLE_SEEDS: ArticleSeed[] = [
  {
    slug: "how-to-apply-indian-medical-visa",
    specialtySlug: "cardiac-sciences",
    treatmentSlug: "cabg-bypass-surgery",
    title: "How to Apply for an Indian Medical Visa (e-Medical Visa) Step by Step",
    excerpt:
      "Documents required, how hospital invitation letters work, and rules for bringing up to two medical attendants.",
    coverImageKey:
      "https://images.unsplash.com/photo-1436491865332-7a61a109cc05?auto=format&fit=crop&w=900&q=80",
    readingTimeMinutes: 4,
    publishedAt: "2026-11-12T09:00:00.000Z",
    seoTitle: "Indian Medical Visa Guide (e-Medical & M-Visa) | Bondhu Care",
    seoDescription:
      "Step-by-step checklist for Indian Medical Visa Invitation Letters, attendant visas, and FRRO arrival registration.",
    sections: [
      {
        heading: "Understanding M-Visa vs e-Medical Visa",
        paragraphs: [
          "International patients traveling to India for specialized medical treatment can apply for an Indian Medical Visa (M-Visa) or e-Medical Visa depending on their country of citizenship and planned duration of stay."
        ]
      },
      {
        heading: "Step 1: Obtain a Hospital Visa Invitation Letter (VIL)",
        paragraphs: [
          "Once you share your medical reports and passport copy with Bondhu Care, we coordinate directly with your selected JCI or NABH accredited hospital to issue an official Visa Invitation Letter addressed to the Indian High Commission or Embassy."
        ]
      },
      {
        heading: "Step 2: Prepare Supporting Documents",
        paragraphs: [
          "Keep your valid passport (minimum 6 months validity), recent passport photographs, local physician referral or diagnostic reports, and attendant passport copies ready before submitting the online visa application."
        ]
      },
      {
        heading: "Step 3: Medical Attendant Visas & FRRO Support",
        paragraphs: [
          "Up to two blood relatives can accompany the patient on a Medical Attendant Visa (MX-Visa). Upon arrival in India, our care desk guides families through mandatory FRRO registration where applicable."
        ]
      }
    ]
  },
  {
    slug: "how-to-choose-accredited-hospital-jci-nabh",
    specialtySlug: "oncology-cancer-care",
    treatmentSlug: "precision-surgical-oncology",
    title: "How to Choose an Accredited Hospital in India: JCI & NABH Explained",
    excerpt:
      "Learn why hospital accreditation, infection control standards, and specialist surgical volume matter when choosing a hospital.",
    coverImageKey:
      "https://images.unsplash.com/photo-1519494080410-f9aa76cb4283?auto=format&fit=crop&w=900&q=80",
    readingTimeMinutes: 5,
    publishedAt: "2026-11-18T09:00:00.000Z",
    seoTitle: "Choosing a JCI & NABH Accredited Hospital in India | Bondhu Care",
    seoDescription:
      "Understand JCI and NABH hospital accreditation standards and how Bondhu Care ensures 100% direct hospital billing.",
    sections: [
      {
        heading: "Why Accreditation Matters for Traveling Families",
        paragraphs: [
          "When evaluating hospitals in India from another state or country, independent clinical accreditation is one of the strongest indicators of surgical safety, ICU protocols, and billing clarity."
        ]
      },
      {
        heading: "JCI (Joint Commission International)",
        paragraphs: [
          "JCI is an international benchmark in hospital quality, auditing over 1,000 measurable elements spanning surgical safety checklists, infection prevention, and medication reconciliation."
        ]
      },
      {
        heading: "NABH (National Accreditation Board for Hospitals)",
        paragraphs: [
          "NABH is India's premier national hospital accreditation authority, verifying standardized nursing ratios, emergency readiness, and transparent billing practices. Bondhu Care exclusively coordinates with accredited institutions at zero patient facilitation fee."
        ]
      }
    ]
  },
  {
    slug: "preparing-medical-reports-second-opinion",
    specialtySlug: "orthopedics-joint-replacement",
    treatmentSlug: "robotic-knee-replacement",
    title: "Preparing Your Medical Reports for a Specialist Second Opinion",
    excerpt:
      "Avoid repeat diagnostic delays by organizing your scans, pathology slides, and medication history before departure.",
    coverImageKey:
      "https://images.unsplash.com/photo-1551076805-e1869033e561?auto=format&fit=crop&w=900&q=80",
    readingTimeMinutes: 3,
    publishedAt: "2026-11-24T09:00:00.000Z",
    seoTitle: "How to Prepare Medical Reports for a Second Opinion | Bondhu Care",
    seoDescription:
      "Organize radiology DICOM scans, pathology slides, and prescriptions before consulting an Indian specialist.",
    sections: [
      {
        heading: "Clear Records Speed Up Specialist Review",
        paragraphs: [
          "Sharing well-organized clinical records helps your shortlisted specialist in India prepare a focused treatment plan during the initial review without requiring unnecessary repeat tests."
        ]
      },
      {
        heading: "Essential Diagnostics & Pathology",
        paragraphs: [
          "Keep digital copies or original DICOM CDs of recent MRI, CT, PET-CT, or angiogram studies alongside written radiology reports. For oncology cases, carry original biopsy blocks and slides so pathology teams can confirm molecular markers accurately."
        ]
      },
      {
        heading: "Chronological Medication & Discharge Summary",
        paragraphs: [
          "List all current medications, dosages, known allergies, and prior discharge summaries in date order so your consulting doctor can evaluate anesthesia and surgical fitness smoothly."
        ]
      }
    ]
  }
];

const GLOBAL_FAQ_SEEDS: FaqSeed[] = [
  {
    displayOrder: 1,
    question: "Does Bondhu Care charge patients a fee for medical opinions or coordination?",
    answer:
      "No. Bondhu Care charges ₹0 facilitation fee to patients. Our report review, doctor shortlisting, appointment scheduling, and travel guidance are completely free for patients and their families."
  },
  {
    displayOrder: 2,
    question: "How do hospital payments work? Do I pay Bondhu Care?",
    answer:
      "No—we do not process medical payments and never collect treatment funds. Patients pay 100% directly to the treating hospital at standard hospital tariffs via cash, card, or bank transfer, with zero markup or hidden commission."
  },
  {
    displayOrder: 3,
    question: "How do international patients get a Medical Visa Invitation Letter?",
    answer:
      "Once you review the specialist opinions and choose your preferred hospital, simply share a scan of the patient's and attendant's passports. We coordinate directly with the hospital's International Patient Desk to issue an official Medical Visa Invitation Letter within 24–48 hours."
  },
  {
    displayOrder: 4,
    question: "Can Indian patients from smaller cities and towns use Bondhu Care?",
    answer:
      "Yes. A large part of our work supports Indian families traveling from Assam, Bihar, West Bengal, Odisha, Uttar Pradesh, and other states to major medical hubs. We arrange priority OPD slots, admission coordination, and verified nearby family stays."
  },
  {
    displayOrder: 5,
    question: "How is my medical report kept private and confidential?",
    answer:
      "Your medical records are treated with strict clinical confidentiality and are shared only with the specific shortlisted specialists and hospital medical boards required to prepare your treatment opinion."
  }
];

const TESTIMONIAL_SEEDS: TestimonialSeed[] = [
  {
    patientName: "Tariqul Islam",
    patientCountry: "Bangladesh",
    hospitalSlug: "eastern-medical-foundation-hospital",
    doctorSlug: "dr-arvind-deshmukh",
    treatmentSlug: "cabg-bypass-surgery",
    quote:
      "Traveling from Dhaka for my father's bypass surgery felt overwhelming until Bondhu Care stepped in. They arranged the hospital visa letter in 48 hours, met us at Kolkata airport, and we paid every rupee directly at the hospital billing counter.",
    storyParagraphs: [
      "After receiving conflicting advice locally, our family uploaded my father's angiogram through Bondhu Care. Within 24 hours we had a structured specialist opinion, priority cardiology admission, and clear direct-to-hospital billing."
    ],
    isFeatured: true
  },
  {
    patientName: "Ananya Borah",
    patientCountry: "India",
    hospitalSlug: "bengaluru-institute-of-neuro-oncology",
    doctorSlug: "dr-siddharth-banerjee",
    treatmentSlug: "robotic-knee-replacement",
    quote:
      "We live in Guwahati and needed a second opinion for my mother's knee replacement. Bondhu Care connected us with a senior orthopedic surgeon, scheduled all tests on day one, and helped us find a quiet guesthouse nearby.",
    storyParagraphs: [
      "Traveling across Indian states with an elderly parent can be stressful. Having all diagnostic labs and OPD slots lined up beforehand saved our family days of waiting."
    ],
    isFeatured: true
  },
  {
    patientName: "Samuel Ochieng",
    patientCountry: "Kenya",
    hospitalSlug: "sahyadri-quaternary-care-centre",
    doctorSlug: "dr-meenakshi-sundaram",
    treatmentSlug: "precision-surgical-oncology",
    quote:
      "What gave our family the greatest peace of mind was complete transparency. Bondhu Care never asked us for a single fee—they simply coordinated our oncology appointments in Mumbai and stood by us during admission.",
    storyParagraphs: [
      "Every medical document was reviewed by the tumor board before we booked flights from Nairobi, and our coordinator assisted with accommodation close to the hospital."
    ],
    isFeatured: true
  },
  {
    patientName: "Khalid Al-Harthy",
    patientCountry: "Oman",
    hospitalSlug: "indraprastha-multi-specialty-institute",
    doctorSlug: "dr-rajeshwar-kulkarni",
    treatmentSlug: "living-donor-liver-transplant",
    quote:
      "Arriving from Muscat for liver care in Delhi NCR was effortless. Our coordinator arranged the visa letter, met us at the terminal, and ensured direct hospital billing without any confusion.",
    storyParagraphs: [
      "From airport reception to pre-admission hepatology evaluations, Bondhu Care kept our family informed at every step."
    ],
    isFeatured: true
  }
];

async function main(): Promise<void> {
  const databaseUrl = process.env.DATABASE_URL;
  if (!databaseUrl) {
    throw new Error("DATABASE_URL is not set. Add it to .env before running bun run db:seed.");
  }

  const sqlClient = postgres(databaseUrl, { max: 1 });
  const db = drizzle(sqlClient, { schema });

  try {
    await db.transaction(async (tx) => {
      const cityIdBySlug = new Map<string, string>();
      for (const seed of CITY_SEEDS) {
        const rich = buildRichContent(seed.sections);
        const [row] = await tx
          .insert(cities)
          .values({
            slug: seed.slug,
            name: seed.name,
            state: seed.state,
            shortDescription: seed.shortDescription,
            contentJson: rich.json,
            contentHtml: rich.html,
            contentText: rich.text,
            heroImageKey: seed.heroImageKey,
            seoTitle: seed.seoTitle,
            seoDescription: seed.seoDescription,
            displayOrder: seed.displayOrder,
            isPublished: true
          })
          .onConflictDoUpdate({
            target: cities.slug,
            set: {
              name: seed.name,
              state: seed.state,
              shortDescription: seed.shortDescription,
              contentJson: rich.json,
              contentHtml: rich.html,
              contentText: rich.text,
              heroImageKey: seed.heroImageKey,
              seoTitle: seed.seoTitle,
              seoDescription: seed.seoDescription,
              displayOrder: seed.displayOrder,
              isPublished: true
            }
          })
          .returning({ id: cities.id, slug: cities.slug });
        cityIdBySlug.set(row.slug, row.id);
      }

      const specialtyIdBySlug = new Map<string, string>();
      for (const seed of SPECIALTY_SEEDS) {
        const rich = buildRichContent(seed.sections);
        const [row] = await tx
          .insert(specialties)
          .values({
            slug: seed.slug,
            name: seed.name,
            shortDescription: seed.shortDescription,
            contentJson: rich.json,
            contentHtml: rich.html,
            contentText: rich.text,
            iconName: seed.iconName,
            heroImageKey: seed.heroImageKey,
            seoTitle: seed.seoTitle,
            seoDescription: seed.seoDescription,
            displayOrder: seed.displayOrder,
            isFeatured: seed.isFeatured,
            isPublished: true
          })
          .onConflictDoUpdate({
            target: specialties.slug,
            set: {
              name: seed.name,
              shortDescription: seed.shortDescription,
              contentJson: rich.json,
              contentHtml: rich.html,
              contentText: rich.text,
              iconName: seed.iconName,
              heroImageKey: seed.heroImageKey,
              seoTitle: seed.seoTitle,
              seoDescription: seed.seoDescription,
              displayOrder: seed.displayOrder,
              isFeatured: seed.isFeatured,
              isPublished: true
            }
          })
          .returning({ id: specialties.id, slug: specialties.slug });
        specialtyIdBySlug.set(row.slug, row.id);
      }

      const treatmentIdBySlug = new Map<string, string>();
      for (const seed of TREATMENT_SEEDS) {
        const specialtyId = specialtyIdBySlug.get(seed.specialtySlug);
        if (!specialtyId) {
          throw new Error(`Missing specialty slug: ${seed.specialtySlug}`);
        }
        const rich = buildRichContent(seed.sections);
        const [row] = await tx
          .insert(treatments)
          .values({
            specialtyId,
            slug: seed.slug,
            name: seed.name,
            shortDescription: seed.shortDescription,
            contentJson: rich.json,
            contentHtml: rich.html,
            contentText: rich.text,
            typicalHospitalStay: seed.typicalHospitalStay,
            typicalRecoveryTime: seed.typicalRecoveryTime,
            heroImageKey: seed.heroImageKey,
            seoTitle: seed.seoTitle,
            seoDescription: seed.seoDescription,
            isFeatured: seed.isFeatured,
            isPublished: true
          })
          .onConflictDoUpdate({
            target: treatments.slug,
            set: {
              specialtyId,
              name: seed.name,
              shortDescription: seed.shortDescription,
              contentJson: rich.json,
              contentHtml: rich.html,
              contentText: rich.text,
              typicalHospitalStay: seed.typicalHospitalStay,
              typicalRecoveryTime: seed.typicalRecoveryTime,
              heroImageKey: seed.heroImageKey,
              seoTitle: seed.seoTitle,
              seoDescription: seed.seoDescription,
              isFeatured: seed.isFeatured,
              isPublished: true
            }
          })
          .returning({ id: treatments.id, slug: treatments.slug });
        treatmentIdBySlug.set(row.slug, row.id);
      }

      const hospitalIdBySlug = new Map<string, string>();
      for (const seed of HOSPITAL_SEEDS) {
        const cityId = cityIdBySlug.get(seed.citySlug);
        if (!cityId) {
          throw new Error(`Missing city slug: ${seed.citySlug}`);
        }
        const rich = buildRichContent(seed.sections);
        const [row] = await tx
          .insert(hospitals)
          .values({
            cityId,
            slug: seed.slug,
            name: seed.name,
            tagline: seed.tagline,
            contentJson: rich.json,
            contentHtml: rich.html,
            contentText: rich.text,
            address: seed.address,
            pincode: seed.pincode,
            latitude: seed.latitude,
            longitude: seed.longitude,
            establishedYear: seed.establishedYear,
            bedCount: seed.bedCount,
            icuBedCount: seed.icuBedCount,
            accreditations: seed.accreditations,
            airportDistanceKm: seed.airportDistanceKm,
            heroImageKey: seed.heroImageKey,
            galleryKeys: seed.galleryKeys,
            seoTitle: seed.seoTitle,
            seoDescription: seed.seoDescription,
            isFeatured: seed.isFeatured,
            isPublished: true
          })
          .onConflictDoUpdate({
            target: hospitals.slug,
            set: {
              cityId,
              name: seed.name,
              tagline: seed.tagline,
              contentJson: rich.json,
              contentHtml: rich.html,
              contentText: rich.text,
              address: seed.address,
              pincode: seed.pincode,
              latitude: seed.latitude,
              longitude: seed.longitude,
              establishedYear: seed.establishedYear,
              bedCount: seed.bedCount,
              icuBedCount: seed.icuBedCount,
              accreditations: seed.accreditations,
              airportDistanceKm: seed.airportDistanceKm,
              heroImageKey: seed.heroImageKey,
              galleryKeys: seed.galleryKeys,
              seoTitle: seed.seoTitle,
              seoDescription: seed.seoDescription,
              isFeatured: seed.isFeatured,
              isPublished: true
            }
          })
          .returning({ id: hospitals.id, slug: hospitals.slug });

        hospitalIdBySlug.set(row.slug, row.id);

        await tx.delete(hospitalSpecialties).where(eq(hospitalSpecialties.hospitalId, row.id));
        const mappedSpecialtyIds = seed.specialtySlugs.map((slug) => {
          const id = specialtyIdBySlug.get(slug);
          if (!id) throw new Error(`Missing specialty slug: ${slug}`);
          return id;
        });
        if (mappedSpecialtyIds.length > 0) {
          await tx
            .insert(hospitalSpecialties)
            .values(mappedSpecialtyIds.map((specialtyId) => ({ hospitalId: row.id, specialtyId })));
        }

        await tx.delete(hospitalTreatments).where(eq(hospitalTreatments.hospitalId, row.id));
        const mappedTreatmentIds = seed.treatmentSlugs.map((slug) => {
          const id = treatmentIdBySlug.get(slug);
          if (!id) throw new Error(`Missing treatment slug: ${slug}`);
          return id;
        });
        if (mappedTreatmentIds.length > 0) {
          await tx
            .insert(hospitalTreatments)
            .values(mappedTreatmentIds.map((treatmentId) => ({ hospitalId: row.id, treatmentId })));
        }
      }

      const doctorIdBySlug = new Map<string, string>();
      for (const seed of DOCTOR_SEEDS) {
        const primaryHospitalId = hospitalIdBySlug.get(seed.primaryHospitalSlug);
        if (!primaryHospitalId) {
          throw new Error(`Missing primary hospital slug: ${seed.primaryHospitalSlug}`);
        }
        const rich = buildRichContent(seed.sections);
        const [row] = await tx
          .insert(doctors)
          .values({
            primaryHospitalId,
            slug: seed.slug,
            name: seed.name,
            designation: seed.designation,
            qualifications: seed.qualifications,
            experienceYears: seed.experienceYears,
            languagesSpoken: seed.languagesSpoken,
            bioJson: rich.json,
            bioHtml: rich.html,
            bioText: rich.text,
            photoKey: seed.photoKey,
            seoTitle: seed.seoTitle,
            seoDescription: seed.seoDescription,
            isFeatured: seed.isFeatured,
            isPublished: true
          })
          .onConflictDoUpdate({
            target: doctors.slug,
            set: {
              primaryHospitalId,
              name: seed.name,
              designation: seed.designation,
              qualifications: seed.qualifications,
              experienceYears: seed.experienceYears,
              languagesSpoken: seed.languagesSpoken,
              bioJson: rich.json,
              bioHtml: rich.html,
              bioText: rich.text,
              photoKey: seed.photoKey,
              seoTitle: seed.seoTitle,
              seoDescription: seed.seoDescription,
              isFeatured: seed.isFeatured,
              isPublished: true
            }
          })
          .returning({ id: doctors.id, slug: doctors.slug });

        doctorIdBySlug.set(row.slug, row.id);

        await tx.delete(doctorHospitals).where(eq(doctorHospitals.doctorId, row.id));
        const uniqueHospitalSlugs = [...new Set([seed.primaryHospitalSlug, ...seed.hospitalSlugs])];
        await tx.insert(doctorHospitals).values(
          uniqueHospitalSlugs.map((slug) => {
            const hospitalId = hospitalIdBySlug.get(slug);
            if (!hospitalId) throw new Error(`Missing hospital slug: ${slug}`);
            return {
              doctorId: row.id,
              hospitalId,
              isPrimary: slug === seed.primaryHospitalSlug
            };
          })
        );

        await tx.delete(doctorSpecialties).where(eq(doctorSpecialties.doctorId, row.id));
        await tx.insert(doctorSpecialties).values(
          seed.specialtySlugs.map((slug) => {
            const specialtyId = specialtyIdBySlug.get(slug);
            if (!specialtyId) throw new Error(`Missing specialty slug: ${slug}`);
            return { doctorId: row.id, specialtyId };
          })
        );

        await tx.delete(doctorTreatments).where(eq(doctorTreatments.doctorId, row.id));
        await tx.insert(doctorTreatments).values(
          seed.treatmentSlugs.map((slug) => {
            const treatmentId = treatmentIdBySlug.get(slug);
            if (!treatmentId) throw new Error(`Missing treatment slug: ${slug}`);
            return { doctorId: row.id, treatmentId };
          })
        );
      }

      for (const seed of ARTICLE_SEEDS) {
        const specialtyId = specialtyIdBySlug.get(seed.specialtySlug) ?? null;
        const treatmentId = seed.treatmentSlug
          ? (treatmentIdBySlug.get(seed.treatmentSlug) ?? null)
          : null;
        const rich = buildRichContent(seed.sections);
        const publishedAt = new Date(seed.publishedAt);

        await tx
          .insert(articles)
          .values({
            specialtyId,
            treatmentId,
            title: seed.title,
            slug: seed.slug,
            excerpt: seed.excerpt,
            contentJson: rich.json,
            contentHtml: rich.html,
            contentText: rich.text,
            coverImageKey: seed.coverImageKey,
            readingTimeMinutes: seed.readingTimeMinutes,
            seoTitle: seed.seoTitle,
            seoDescription: seed.seoDescription,
            status: "published",
            publishedAt
          })
          .onConflictDoUpdate({
            target: articles.slug,
            set: {
              specialtyId,
              treatmentId,
              title: seed.title,
              excerpt: seed.excerpt,
              contentJson: rich.json,
              contentHtml: rich.html,
              contentText: rich.text,
              coverImageKey: seed.coverImageKey,
              readingTimeMinutes: seed.readingTimeMinutes,
              seoTitle: seed.seoTitle,
              seoDescription: seed.seoDescription,
              status: "published",
              publishedAt
            }
          });
      }

      for (const seed of GLOBAL_FAQ_SEEDS) {
        const rich = buildRichContent([{ paragraphs: [seed.answer] }]);
        const existing = await tx.query.faqs.findFirst({
          where: and(
            eq(faqs.entityType, "global"),
            isNull(faqs.entityId),
            eq(faqs.question, seed.question)
          ),
          columns: { id: true }
        });

        if (existing) {
          await tx
            .update(faqs)
            .set({
              answerJson: rich.json,
              answerHtml: rich.html,
              displayOrder: seed.displayOrder,
              isPublished: true
            })
            .where(eq(faqs.id, existing.id));
        } else {
          await tx.insert(faqs).values({
            entityType: "global",
            entityId: null,
            question: seed.question,
            answerJson: rich.json,
            answerHtml: rich.html,
            displayOrder: seed.displayOrder,
            isPublished: true
          });
        }
      }

      for (const seed of TESTIMONIAL_SEEDS) {
        const hospitalId = hospitalIdBySlug.get(seed.hospitalSlug) ?? null;
        const doctorId = doctorIdBySlug.get(seed.doctorSlug) ?? null;
        const treatmentId = treatmentIdBySlug.get(seed.treatmentSlug) ?? null;
        const rich = buildRichContent([{ paragraphs: seed.storyParagraphs }]);

        const existing = await tx.query.testimonials.findFirst({
          where: and(
            eq(testimonials.patientName, seed.patientName),
            eq(testimonials.patientCountry, seed.patientCountry)
          ),
          columns: { id: true }
        });

        if (existing) {
          await tx
            .update(testimonials)
            .set({
              hospitalId,
              doctorId,
              treatmentId,
              quote: seed.quote,
              storyJson: rich.json,
              storyHtml: rich.html,
              isFeatured: seed.isFeatured,
              isPublished: true
            })
            .where(eq(testimonials.id, existing.id));
        } else {
          await tx.insert(testimonials).values({
            patientName: seed.patientName,
            patientCountry: seed.patientCountry,
            hospitalId,
            doctorId,
            treatmentId,
            quote: seed.quote,
            storyJson: rich.json,
            storyHtml: rich.html,
            isFeatured: seed.isFeatured,
            isPublished: true
          });
        }
      }
    });

    console.info(
      `Seeded ${CITY_SEEDS.length} cities, ${SPECIALTY_SEEDS.length} specialties, ${TREATMENT_SEEDS.length} treatments, ${HOSPITAL_SEEDS.length} hospitals, ${DOCTOR_SEEDS.length} doctors, ${ARTICLE_SEEDS.length} guides, ${GLOBAL_FAQ_SEEDS.length} global FAQs, and ${TESTIMONIAL_SEEDS.length} testimonials.`
    );
  } finally {
    await sqlClient.end({ timeout: 5 });
  }
}

await main().catch((err: unknown) => {
  console.error("Failed to seed database:", err);
  process.exitCode = 1;
});
