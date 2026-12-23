export type Accent = "plum" | "terra" | "sage" | "sun";

export type DayAvailability = {
  /** 0 = dimanche, 1 = lundi, ... 6 = samedi */
  day: number;
  /** Heures de début, au format HH:MM (heure de Paris). */
  times: string[];
};

export type Teacher = {
  id: string;
  slug: string;
  firstName: string;
  lastName: string;
  subject: string;
  levels: string[];
  neighborhood: string;
  districts: string[];
  experienceYears: number;
  modes: string[];
  photo: string;
  accent: Accent;
  tagline: string;
  bio: string;
  highlights: string[];
  schedule: DayAvailability[];
};

export const TEACHERS: Teacher[] = [
  {
    id: "camille",
    slug: "camille-moreau",
    firstName: "Camille",
    lastName: "Moreau",
    subject: "Mathématiques",
    levels: ["Collège", "Lycée"],
    neighborhood: "Capitole · Carmes",
    districts: ["Capitole", "Carmes", "Saint-Étienne"],
    experienceYears: 8,
    modes: ["À domicile", "En visio"],
    photo: "/profs/camille.jpg",
    accent: "plum",
    tagline: "« En fait, c'est simple ! » — la phrase que j'aime entendre en fin de cours.",
    bio: "Diplômée de l'Université Toulouse III – Paul Sabatier, j'enseigne les mathématiques depuis huit ans. J'aide les collégiens et les lycéens à reprendre confiance, à combler leurs lacunes et à préparer le brevet et le bac avec une méthode claire : comprendre avant d'apprendre par cœur.",
    highlights: ["Brevet & bac", "Rattrapage de bases", "Méthodes de rédaction"],
    schedule: [
      { day: 1, times: ["17:00", "18:00"] },
      { day: 2, times: ["17:00", "18:00"] },
      { day: 4, times: ["17:00", "18:00"] },
      { day: 6, times: ["10:00", "11:00"] },
    ],
  },
  {
    id: "julien",
    slug: "julien-benali",
    firstName: "Julien",
    lastName: "Benali",
    subject: "Physique-Chimie",
    levels: ["Lycée"],
    neighborhood: "Rangueil · Saint-Agne",
    districts: ["Rangueil", "Saint-Agne", "Guillermin"],
    experienceYears: 6,
    modes: ["À domicile"],
    photo: "/profs/julien.jpg",
    accent: "sage",
    tagline: "La physique devient limpide quand on la relie au monde réel.",
    bio: "Ingénieur de formation, passé par l'INSA Toulouse, j'accompagne les lycéens en physique-chimie depuis six ans. Nous partons des exercices de votre professeur, puis nous travaillons les raisonnements et les calculs jusqu'à ce que tout devienne automatique.",
    highlights: ["Spécialité Physique-Chimie", "Préparation au bac", "Exercices type contrôle"],
    schedule: [
      { day: 1, times: ["17:30", "18:30"] },
      { day: 3, times: ["14:00", "15:00"] },
      { day: 5, times: ["17:30", "18:30"] },
      { day: 6, times: ["09:30", "10:30"] },
    ],
  },
  {
    id: "ines",
    slug: "ines-laffont",
    firstName: "Inès",
    lastName: "Laffont",
    subject: "Français & Lettres",
    levels: ["Collège", "Lycée"],
    neighborhood: "Carmes · Saint-Étienne",
    districts: ["Carmes", "Saint-Étienne", "Busca"],
    experienceYears: 10,
    modes: ["À domicile", "En visio"],
    photo: "/profs/ines.jpg",
    accent: "terra",
    tagline: "Lire, écrire, se dire : les mots ouvrent des portes.",
    bio: "Agrégée de lettres modernes, j'enseigne le français depuis dix ans. Dissertations, commentaires, grammaire, oral : je donne aux élèves des outils concrets pour structurer leur pensée et écrire avec justesse, sans jamais oublier le plaisir des textes.",
    highlights: ["Dissertation & commentaire", "Oral du bac", "Goût de lire"],
    schedule: [
      { day: 2, times: ["16:30", "17:30"] },
      { day: 4, times: ["16:30", "17:30"] },
      { day: 6, times: ["09:30", "10:30", "11:30"] },
    ],
  },
  {
    id: "thomas",
    slug: "thomas-vidal",
    firstName: "Thomas",
    lastName: "Vidal",
    subject: "Anglais",
    levels: ["Collège", "Lycée"],
    neighborhood: "Compans · Minimes",
    districts: ["Compans", "Minimes", "Arnaud-Bernard"],
    experienceYears: 7,
    modes: ["À domicile", "En visio"],
    photo: "/profs/thomas.jpg",
    accent: "sun",
    tagline: "Speak first, perfection later. Confidence comes with practice.",
    bio: "Après cinq années passées à Londres, j'enseigne l'anglais avec une priorité : faire parler les élèves. Grammaire, compréhension orale, expression écrite et préparation aux examens : chaque séance mêle entraînement concret et conversation.",
    highlights: ["Conversation dès le début", "Compréhension orale", "Bac & certifications"],
    schedule: [
      { day: 1, times: ["18:00"] },
      { day: 3, times: ["14:00", "16:00"] },
      { day: 6, times: ["10:00", "11:00"] },
    ],
  },
  {
    id: "sofia",
    slug: "sofia-martinez",
    firstName: "Sofia",
    lastName: "Martinez",
    subject: "Espagnol",
    levels: ["Collège", "Lycée", "Adultes"],
    neighborhood: "Saint-Cyprien · Patte d'Oie",
    districts: ["Saint-Cyprien", "Patte d'Oie", "Croix de Pierre"],
    experienceYears: 5,
    modes: ["À domicile", "En visio"],
    photo: "/profs/sofia.jpg",
    accent: "terra",
    tagline: "¡Hablemos! Une langue s'apprend en la vivant.",
    bio: "Née à Séville et installée à Toulouse depuis sept ans, je donne des cours d'espagnol à tous les niveaux. Nous travaillons l'accent, la conversation, la grammaire et la culture hispanique autour de jeux de rôle et de documents authentiques.",
    highlights: ["Accent & conversation", "Préparation au bac", "Cours adultes"],
    schedule: [
      { day: 2, times: ["17:00", "18:00"] },
      { day: 4, times: ["17:00", "18:00"] },
      { day: 6, times: ["10:00", "12:00"] },
    ],
  },
  {
    id: "antoine",
    slug: "antoine-delmas",
    firstName: "Antoine",
    lastName: "Delmas",
    subject: "SVT & Soutien scolaire",
    levels: ["Primaire", "Collège"],
    neighborhood: "Croix-Daurade · Busca",
    districts: ["Croix-Daurade", "Busca", "Jolimont"],
    experienceYears: 9,
    modes: ["À domicile"],
    photo: "/profs/antoine.jpg",
    accent: "plum",
    tagline: "Chaque élève avance à son rythme, à condition d'être bien accompagné.",
    bio: "Professeur des écoles de formation, j'accompagne depuis neuf ans les élèves du primaire et du collège en SVT et en soutien scolaire. Lecture, organisation, confiance en soi : je construis des séances patientes et concrètes, adaptées à chaque enfant.",
    highlights: ["Lecture & méthode", "SVT collège", "Confiance en soi"],
    schedule: [
      { day: 1, times: ["17:00"] },
      { day: 3, times: ["14:00", "15:00"] },
      { day: 6, times: ["09:30", "11:00"] },
    ],
  },
];

export function getTeacherBySlug(slug: string): Teacher | undefined {
  return TEACHERS.find((teacher) => teacher.slug === slug);
}

export function getTeacherById(id: string): Teacher | undefined {
  return TEACHERS.find((teacher) => teacher.id === id);
}

export function teacherFullName(teacher: Pick<Teacher, "firstName" | "lastName">): string {
  return `${teacher.firstName} ${teacher.lastName}`;
}
