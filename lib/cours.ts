import { PRICE_LABEL, TEACHER_PAY_LABEL } from "./constants";
import { SITE_NAME } from "./seo";

export type CoursFaq = { question: string; answer: string };

export type CoursLanding = {
  slug: string;
  kind: "matiere" | "niveau";
  name: string;
  navLabel: string;
  cardText: string;
  courseName: string;
  guideTitle: string;
  title: string;
  description: string;
  eyebrow: string;
  h1Lead: string;
  h1Em: string;
  lead: string;
  paragraphs: string[];
  points: string[];
  sections: { title: string; text: string }[];
  faqs: CoursFaq[];
  keywords: string[];
};

const PRIX = `${PRICE_LABEL} l'heure`;

const MATIERES: CoursLanding[] = [
  {
    slug: "mathematiques",
    kind: "matiere",
    name: "Mathématiques",
    navLabel: "Maths à Toulouse",
    cardText: "Calcul, géométrie, raisonnement et préparation des contrôles, du primaire au lycée.",
    courseName: "Cours de mathématiques à Toulouse",
    guideTitle: "Les cours de maths à Toulouse : ce qu'il faut savoir",
    title: `Cours de maths à Toulouse, ${PRIX} | ${SITE_NAME}`,
    description: `Cours de maths à Toulouse pour le primaire, le collège et le lycée : un professeur particulier vérifié, ${PRICE_LABEL} l'heure, à domicile ou en visio, sans abonnement.`,
    eyebrow: "Mathématiques · Toulouse",
    h1Lead: "Cours de maths à Toulouse,",
    h1Em: "sans prise de tête.",
    lead: `Un professeur particulier de mathématiques à Toulouse pour revoir une notion, préparer un contrôle ou prendre de l'avance. Un cours d'une heure coûte ${PRICE_LABEL}, tout compris.`,
    paragraphs: [
      "Les mathématiques demandent de la régularité : une notion mal comprise au collège peut bloquer tout le chapitre suivant. Un cours particulier permet de reprendre les bases au bon rythme, avec des explications différentes de celles du cours et des exercices choisis pour l'élève.",
      "À Toulouse, nos professeurs de maths accompagnent les élèves du primaire au lycée, à domicile ou en visioconférence. Chaque séance dure une heure et se concentre sur un objectif clair : comprendre le cours, s'entraîner, puis vérifier que l'élève sait refaire seul.",
    ],
    points: [
      "Calcul, fractions, géométrie et raisonnement",
      "Préparation des contrôles et du brevet",
      "Exercices corrigés et méthodes pas à pas",
      "Aide aux devoirs de maths",
    ],
    sections: [
      {
        title: "Comment se déroule un cours de maths ?",
        text: "Le professeur commence par repérer ce qui bloque, à partir du cahier, des derniers contrôles ou d'un exercice type. Il réexplique la notion avec un exemple concret, puis guide l'élève sur des exercices de difficulté croissante. Les dernières minutes servent à résumer ce qui a été appris et à noter ce qu'il faut revoir.",
      },
      {
        title: "Pour quels niveaux et quels quartiers ?",
        text: "Les cours de maths s'adressent aux élèves du primaire, du collège et du lycée, dans tous les quartiers de Toulouse : Capitole, Carmes, Saint-Cyprien, Minimes, Croix-Daurade, Rangueil, Jolimont, Purpan ou encore Borderouge. Selon le professeur choisi, le cours a lieu à domicile ou en visio.",
      },
    ],
    faqs: [
      {
        question: "Combien coûte un cours de maths à Toulouse ?",
        answer: `Un cours particulier de maths d'une heure coûte ${PRICE_LABEL} tout compris avec ${SITE_NAME}, sans abonnement ni frais de dossier.`,
      },
      {
        question: "Peut-on prendre des cours de maths en visio ?",
        answer: "Oui, si le professeur choisi propose la visio. Chaque fiche professeur indique les formats disponibles : à domicile, en visio ou les deux.",
      },
      {
        question: "Quels niveaux de maths sont proposés ?",
        answer: "Les professeurs de maths de Cours Toulousains accompagnent les élèves du primaire, du collège et du lycée. Les niveaux couverts sont précisés sur chaque fiche.",
      },
    ],
    keywords: [
      "cours de maths Toulouse",
      "professeur de maths Toulouse",
      "cours particuliers maths Toulouse",
      "soutien scolaire maths Toulouse",
      "cours de mathématiques à domicile Toulouse",
      "cours maths en visio",
    ],
  },
  {
    slug: "physique-chimie",
    kind: "matiere",
    name: "Physique-chimie",
    navLabel: "Physique-chimie",
    cardText: "Lois, formules, unités et raisonnement scientifique pour le collège et le lycée.",
    courseName: "Cours de physique-chimie à Toulouse",
    guideTitle: "Les cours de physique-chimie à Toulouse : ce qu'il faut savoir",
    title: `Cours de physique-chimie à Toulouse, ${PRIX} | ${SITE_NAME}`,
    description: `Cours de physique-chimie à Toulouse pour le collège et le lycée : un professeur particulier vérifié, ${PRICE_LABEL} l'heure, à domicile ou en visio, sans abonnement.`,
    eyebrow: "Physique-chimie · Toulouse",
    h1Lead: "Cours de physique-chimie à Toulouse,",
    h1Em: "au clair.",
    lead: `Un professeur particulier de physique-chimie à Toulouse pour comprendre les lois, maîtriser les formules et réussir les exercices. Un cours d'une heure coûte ${PRICE_LABEL}, tout compris.`,
    paragraphs: [
      "La physique-chimie mélange calculs, schémas et phrases de conclusion. Beaucoup d'élèves comprennent le cours mais perdent des points sur les unités, la rédaction ou l'application des formules. Le professeur particulier reprend ces méthodes une par une, avec des exercices tirés du programme de l'élève.",
      "Les cours s'adressent aux collégiens et aux lycéens, à domicile à Toulouse ou en visio. L'objectif de chaque séance est concret : savoir refaire un exercice type, expliquer une transformation chimique ou interpréter un graphique sans hésiter.",
    ],
    points: [
      "Lois, formules et unités",
      "Exercices et rédaction du raisonnement",
      "Préparation des contrôles et du brevet",
      "Notions du programme de collège et de lycée",
    ],
    sections: [
      {
        title: "Un cours de physique-chimie concret",
        text: "Le professeur part d'une situation de la vie courante ou d'une expérience simple pour expliquer la notion, puis passe aux exercices. Il montre comment poser le calcul, vérifier les unités et rédiger la conclusion. Les schémas sont refaits avec l'élève pour qu'il sache les reproduire seul le jour du contrôle.",
      },
      {
        title: "Pour quels niveaux et quels quartiers ?",
        text: "La physique-chimie commence au collège et se poursuit au lycée, avec les spécialités scientifiques. Les cours ont lieu dans tous les quartiers de Toulouse, à domicile ou en visio selon le professeur : Capitole, Minimes, Carmes, Saint-Cyprien, Rangueil, Croix-Daurade, Jolimont, Purpan ou Borderouge.",
      },
    ],
    faqs: [
      {
        question: "Combien coûte un cours de physique-chimie à Toulouse ?",
        answer: `Un cours particulier de physique-chimie d'une heure coûte ${PRICE_LABEL} tout compris avec ${SITE_NAME}, sans abonnement.`,
      },
      {
        question: "À partir de quel niveau prendre des cours de physique-chimie ?",
        answer: "Les cours s'adressent aux collégiens et aux lycéens. Chaque fiche professeur précise les niveaux et les chapitres couverts.",
      },
      {
        question: "Peut-on prendre des cours de physique-chimie en visio ?",
        answer: "Oui, si le professeur choisi propose ce format. Les cours en visio se font avec le cahier et les exercices de l'élève sous les yeux.",
      },
    ],
    keywords: [
      "cours de physique-chimie Toulouse",
      "professeur physique-chimie Toulouse",
      "cours particuliers physique chimie Toulouse",
      "soutien scolaire physique chimie Toulouse",
      "cours de physique en visio",
    ],
  },
  {
    slug: "francais",
    kind: "matiere",
    name: "Français",
    navLabel: "Français",
    cardText: "Lecture, orthographe, rédaction et préparation du brevet et du bac de français.",
    courseName: "Cours de français à Toulouse",
    guideTitle: "Les cours de français à Toulouse : ce qu'il faut savoir",
    title: `Cours de français à Toulouse, ${PRIX} | ${SITE_NAME}`,
    description: `Cours de français à Toulouse pour le primaire, le collège et le lycée : lecture, rédaction, orthographe et méthode, avec un professeur vérifié à ${PRICE_LABEL} l'heure.`,
    eyebrow: "Français · Toulouse",
    h1Lead: "Cours de français à Toulouse,",
    h1Em: "pour mieux lire, écrire et s'exprimer.",
    lead: `Un professeur particulier de français à Toulouse pour progresser en lecture, en rédaction et en orthographe. Un cours d'une heure coûte ${PRICE_LABEL}, tout compris.`,
    paragraphs: [
      "Le français suit l'élève toute sa scolarité : lire un texte, comprendre une consigne, rédiger un paragraphe argumenté ou réviser une dictée. Quand une difficulté s'installe, un cours particulier aide à reprendre confiance avec des explications simples et beaucoup d'entraînement guidé.",
      "À Toulouse, les professeurs de français accompagnent les élèves du primaire, du collège et du lycée, à domicile ou en visio. La séance d'une heure alterne lecture, exercices d'écriture et corrections personnalisées, à partir des textes et des devoirs de l'élève.",
    ],
    points: [
      "Lecture, compréhension et orthographe",
      "Rédaction de textes et de dissertations",
      "Grammaire et conjugaison",
      "Préparation du brevet et du bac de français",
    ],
    sections: [
      {
        title: "Comment progresse-t-on en français ?",
        text: "Le professeur commence par lire avec l'élève un texte ou un devoir récent pour repérer les points à travailler : vocabulaire, construction des phrases, accords ou organisation des idées. Vient ensuite un temps d'écriture guidée, puis une correction détaillée. L'élève repart avec une méthode qu'il peut réutiliser seul en classe.",
      },
      {
        title: "Pour quels niveaux et quels quartiers ?",
        text: "Les cours de français concernent les élèves du primaire, du collège et du lycée, y compris la préparation du brevet et de l'épreuve de français du bac. Les séances ont lieu dans tous les quartiers de Toulouse, à domicile ou en visio selon le professeur.",
      },
    ],
    faqs: [
      {
        question: "Combien coûte un cours de français à Toulouse ?",
        answer: `Un cours particulier de français d'une heure coûte ${PRICE_LABEL} tout compris avec ${SITE_NAME}, sans abonnement.`,
      },
      {
        question: "Peut-on préparer le brevet et le bac de français ?",
        answer: "Oui. Les professeurs de français aident à réviser les œuvres, la grammaire et les méthodes de rédaction (commentaire, dissertation, écriture d'invention) selon le niveau de l'élève.",
      },
      {
        question: "Les cours de français se font-ils à domicile ?",
        answer: "Selon le professeur choisi : à domicile dans les quartiers de Toulouse ou en visio. Chaque fiche indique les formats disponibles.",
      },
    ],
    keywords: [
      "cours de français Toulouse",
      "professeur de français Toulouse",
      "cours particuliers français Toulouse",
      "soutien scolaire français Toulouse",
      "cours de français à domicile Toulouse",
    ],
  },
  {
    slug: "anglais",
    kind: "matiere",
    name: "Anglais",
    navLabel: "Anglais",
    cardText: "Conversation, grammaire et vocabulaire pour oser parler anglais.",
    courseName: "Cours d'anglais à Toulouse",
    guideTitle: "Les cours d'anglais à Toulouse : ce qu'il faut savoir",
    title: `Cours d'anglais à Toulouse, ${PRIX} | ${SITE_NAME}`,
    description: `Cours d'anglais à Toulouse pour le primaire, le collège et le lycée : conversation, grammaire et vocabulaire avec un professeur vérifié, ${PRICE_LABEL} l'heure, sans abonnement.`,
    eyebrow: "Anglais · Toulouse",
    h1Lead: "Cours d'anglais à Toulouse,",
    h1Em: "pour oser parler.",
    lead: `Un professeur particulier d'anglais à Toulouse pour progresser à l'oral comme à l'écrit. Un cours d'une heure coûte ${PRICE_LABEL}, tout compris.`,
    paragraphs: [
      "En anglais, la principale difficulté est souvent de se lancer à l'oral. Un cours particulier crée un cadre tranquille où l'élève peut parler sans peur de se tromper. Le professeur corrige la prononciation, enrichit le vocabulaire et explique la grammaire avec des exemples du quotidien.",
      "Les cours s'adressent aux élèves du primaire, du collège et du lycée, à domicile à Toulouse ou en visio. Chaque séance d'une heure mêle compréhension orale, expression écrite et petits dialogues, en suivant le programme et les évaluations de l'élève.",
    ],
    points: [
      "Conversation et prononciation",
      "Grammaire et vocabulaire",
      "Compréhension écrite et orale",
      "Aide aux devoirs et préparation des évaluations",
    ],
    sections: [
      {
        title: "Un cours d'anglais pour prendre la parole",
        text: "La séance démarre par une courte conversation sur un sujet simple : la famille, les vacances, un film ou une actualité. Le professeur note les erreurs récurrentes et les reprend avec des exercices ciblés. L'élève termine par une production écrite courte ou un dialogue, corrigé sur le champ.",
      },
      {
        title: "Pour quels niveaux et quels quartiers ?",
        text: "L'anglais est travaillé dès le primaire, puis au collège et au lycée, jusqu'aux épreuves de compréhension et d'expression de l'examen final. Les cours ont lieu dans tous les quartiers de Toulouse, à domicile ou en visio selon le professeur.",
      },
    ],
    faqs: [
      {
        question: "Combien coûte un cours d'anglais à Toulouse ?",
        answer: `Un cours particulier d'anglais d'une heure coûte ${PRICE_LABEL} tout compris avec ${SITE_NAME}, sans abonnement.`,
      },
      {
        question: "Peut-on prendre des cours d'anglais en visio ?",
        answer: "Oui, si le professeur choisi propose la visio. C'est pratique pour travailler l'oral avec une webcam et un casque.",
      },
      {
        question: "Quels niveaux d'anglais sont proposés ?",
        answer: "Les professeurs d'anglais de Cours Toulousains accompagnent les élèves du primaire, du collège et du lycée. Les niveaux couverts sont indiqués sur chaque fiche.",
      },
    ],
    keywords: [
      "cours d'anglais Toulouse",
      "professeur d'anglais Toulouse",
      "cours particuliers anglais Toulouse",
      "soutien scolaire anglais Toulouse",
      "cours d'anglais en visio",
      "anglais oral Toulouse",
    ],
  },
  {
    slug: "espagnol",
    kind: "matiere",
    name: "Espagnol",
    navLabel: "Espagnol",
    cardText: "Conjugaison, vocabulaire et conversation pour progresser en espagnol.",
    courseName: "Cours d'espagnol à Toulouse",
    guideTitle: "Les cours d'espagnol à Toulouse : ce qu'il faut savoir",
    title: `Cours d'espagnol à Toulouse, ${PRIX} | ${SITE_NAME}`,
    description: `Cours d'espagnol à Toulouse pour le collège et le lycée : grammaire, vocabulaire et expression orale avec un professeur vérifié, ${PRICE_LABEL} l'heure, sans abonnement.`,
    eyebrow: "Espagnol · Toulouse",
    h1Lead: "Cours d'espagnol à Toulouse,",
    h1Em: "en confiance.",
    lead: `Un professeur particulier d'espagnol à Toulouse pour maîtriser la grammaire, enrichir le vocabulaire et parler plus facilement. Un cours d'une heure coûte ${PRICE_LABEL}, tout compris.`,
    paragraphs: [
      "L'espagnol ressemble au français, ce qui aide au début, puis les conjugaisons et les temps différents surprennent. Un cours particulier permet de reprendre les bases sans culpabiliser et de s'entraîner à l'oral avec quelqu'un qui corrige immédiatement.",
      "À Toulouse, les cours d'espagnol s'adressent aux collégiens et aux lycéens, débutants ou déjà à l'aise. La séance d'une heure se déroule à domicile ou en visio, avec le manuel et les devoirs de l'élève.",
    ],
    points: [
      "Conjugaison et grammaire",
      "Vocabulaire du quotidien et de l'examen",
      "Expression orale et compréhension",
      "Préparation des évaluations et du bac",
    ],
    sections: [
      {
        title: "Un cours d'espagnol vivant",
        text: "Le professeur commence par une mise en situation : se présenter, raconter sa journée ou décrire une image. Les difficultés de conjugaison et de vocabulaire repérées servent de fil rouge à la séance. L'élève repart avec des expressions utiles et un petit entraînement à refaire chez lui.",
      },
      {
        title: "Pour quels niveaux et quels quartiers ?",
        text: "Les cours concernent les élèves du collège et du lycée, de la cinquième à la terminale. Les séances ont lieu dans tous les quartiers de Toulouse, à domicile ou en visio selon le professeur : Capitole, Carmes, Minimes, Saint-Cyprien, Rangueil, Croix-Daurade, Jolimont ou Borderouge.",
      },
    ],
    faqs: [
      {
        question: "Combien coûte un cours d'espagnol à Toulouse ?",
        answer: `Un cours particulier d'espagnol d'une heure coûte ${PRICE_LABEL} tout compris avec ${SITE_NAME}, sans abonnement.`,
      },
      {
        question: "L'espagnol est-il proposé pour les débutants ?",
        answer: "Oui. Les professeurs reprennent les bases (conjugaison du présent, vocabulaire essentiel) et adaptent le rythme au niveau de l'élève.",
      },
      {
        question: "Les cours d'espagnol se font-ils à domicile ou en visio ?",
        answer: "Selon le professeur choisi : à domicile dans les quartiers de Toulouse ou en visioconférence. Chaque fiche indique les formats disponibles.",
      },
    ],
    keywords: [
      "cours d'espagnol Toulouse",
      "professeur d'espagnol Toulouse",
      "cours particuliers espagnol Toulouse",
      "soutien scolaire espagnol Toulouse",
    ],
  },
  {
    slug: "svt",
    kind: "matiere",
    name: "SVT",
    navLabel: "SVT",
    cardText: "Biologie, géologie et méthode pour rédiger des réponses scientifiques.",
    courseName: "Cours de SVT à Toulouse",
    guideTitle: "Les cours de SVT à Toulouse : ce qu'il faut savoir",
    title: `Cours de SVT à Toulouse, ${PRIX} | ${SITE_NAME}`,
    description: `Cours de SVT à Toulouse pour le collège et le lycée : comprendre le cours, maîtriser les schémas et préparer les évaluations avec un professeur vérifié à ${PRICE_LABEL} l'heure.`,
    eyebrow: "SVT · Toulouse",
    h1Lead: "Cours de SVT à Toulouse,",
    h1Em: "pour comprendre le vivant.",
    lead: `Un professeur particulier de SVT à Toulouse pour réviser la biologie et la géologie, et apprendre à rédiger des réponses précises. Un cours d'une heure coûte ${PRICE_LABEL}, tout compris.`,
    paragraphs: [
      "En SVT, les connaissances sont nombreuses et les réponses demandent des schémas propres, un vocabulaire exact et un raisonnement suivi. Un cours particulier aide à trier l'essentiel, à refaire les schémas et à s'entraîner sur des sujets types.",
      "Les professeurs de SVT de Cours Toulousains accompagnent les collégiens et les lycéens, à domicile à Toulouse ou en visio. Chaque séance part du cours et des évaluations de l'élève pour cibler les chapitres à consolider.",
    ],
    points: [
      "Schémas et vocabulaire scientifique",
      "Biologie, géologie et génétique",
      "Rédaction de réponses structurées",
      "Préparation des contrôles, du brevet et du bac",
    ],
    sections: [
      {
        title: "Comment travailler la SVT ?",
        text: "Le professeur vérifie d'abord ce que l'élève a retenu du chapitre, puis fait refaire les schémas clés en expliquant chaque légende. L'élève s'entraîne ensuite sur des questions de cours et des exercices d'analyse de documents, corrigés ensemble. L'objectif est de savoir justifier chaque réponse.",
      },
      {
        title: "Pour quels niveaux et quels quartiers ?",
        text: "La SVT se travaille au collège et au lycée, jusqu'aux épreuves scientifiques du bac. Les cours ont lieu dans tous les quartiers de Toulouse, à domicile ou en visio selon le professeur.",
      },
    ],
    faqs: [
      {
        question: "Combien coûte un cours de SVT à Toulouse ?",
        answer: `Un cours particulier de SVT d'une heure coûte ${PRICE_LABEL} tout compris avec ${SITE_NAME}, sans abonnement.`,
      },
      {
        question: "Quels niveaux de SVT sont proposés ?",
        answer: "Les professeurs de SVT accompagnent les élèves du collège et du lycée. Les niveaux et les chapitres couverts sont précisés sur chaque fiche.",
      },
      {
        question: "Peut-on faire des cours de SVT en visio ?",
        answer: "Oui, si le professeur choisi propose ce format. Les schémas peuvent être montrés en direct par webcam ou par partage d'écran.",
      },
    ],
    keywords: [
      "cours de SVT Toulouse",
      "professeur de SVT Toulouse",
      "cours particuliers SVT Toulouse",
      "soutien scolaire SVT Toulouse",
    ],
  },
  {
    slug: "histoire-geographie",
    kind: "matiere",
    name: "Histoire-géographie",
    navLabel: "Histoire-géo",
    cardText: "Repères, cartes, analyse de documents et rédaction pour le collège et le lycée.",
    courseName: "Cours d'histoire-géographie à Toulouse",
    guideTitle: "Les cours d'histoire-géographie à Toulouse : ce qu'il faut savoir",
    title: `Cours d'histoire-géographie à Toulouse, ${PRIX} | ${SITE_NAME}`,
    description: `Cours d'histoire-géographie à Toulouse pour le collège et le lycée : repères, cartes, analyse de documents et rédaction avec un professeur vérifié, ${PRICE_LABEL} l'heure.`,
    eyebrow: "Histoire-géographie · Toulouse",
    h1Lead: "Cours d'histoire-géographie à Toulouse,",
    h1Em: "avec des repères clairs.",
    lead: `Un professeur particulier d'histoire-géographie à Toulouse pour retenir les repères, analyser les documents et rédiger des réponses organisées. Un cours d'une heure coûte ${PRICE_LABEL}, tout compris.`,
    paragraphs: [
      "L'histoire-géographie demande de mémoriser des dates, des lieux et des notions, mais aussi de savoir lire une carte ou un document. Un cours particulier aide à organiser ses fiches de révision et à construire des réponses claires, avec des phrases complètes.",
      "Les cours s'adressent aux élèves du collège et du lycée, à domicile à Toulouse ou en visio. Chaque séance d'une heure alterne révision des repères, exercices sur documents et méthode de rédaction, en suivant le programme de la classe.",
    ],
    points: [
      "Dates, cartes et repères",
      "Analyse de documents et de croquis",
      "Rédaction et argumentation",
      "Préparation du brevet et du bac",
    ],
    sections: [
      {
        title: "Une méthode pour l'histoire-géographie",
        text: "Le professeur part d'un chapitre vu en classe, vérifie les repères à connaître, puis propose un document à analyser : texte, carte, graphique ou image. L'élève apprend à identifier l'idée principale, à citer les éléments utiles et à rédiger une réponse en quelques phrases bien construites.",
      },
      {
        title: "Pour quels niveaux et quels quartiers ?",
        text: "Les cours concernent les élèves du collège et du lycée, y compris la préparation du brevet et des épreuves du bac. Les séances ont lieu dans tous les quartiers de Toulouse, à domicile ou en visio selon le professeur.",
      },
    ],
    faqs: [
      {
        question: "Combien coûte un cours d'histoire-géographie à Toulouse ?",
        answer: `Un cours particulier d'histoire-géographie d'une heure coûte ${PRICE_LABEL} tout compris avec ${SITE_NAME}, sans abonnement.`,
      },
      {
        question: "Comment mémoriser les dates et les repères ?",
        answer: "Le professeur propose des fiches simples, des frises chronologiques et des cartes à compléter, puis fait réciter l'élève à chaque séance pour ancrer les repères.",
      },
      {
        question: "Quels niveaux sont accompagnés ?",
        answer: "Les professeurs d'histoire-géographie accompagnent les collégiens et les lycéens. Chaque fiche précise les niveaux et les chapitres couverts.",
      },
    ],
    keywords: [
      "cours d'histoire-géographie Toulouse",
      "professeur histoire géo Toulouse",
      "cours particuliers histoire géographie Toulouse",
      "soutien scolaire histoire géo Toulouse",
    ],
  },
  {
    slug: "aide-aux-devoirs",
    kind: "matiere",
    name: "Aide aux devoirs",
    navLabel: "Aide aux devoirs",
    cardText: "Devoirs du primaire et du collège, organisation et autonomie, sans stress à la maison.",
    courseName: "Aide aux devoirs à Toulouse",
    guideTitle: "L'aide aux devoirs à Toulouse : ce qu'il faut savoir",
    title: `Aide aux devoirs à Toulouse, ${PRIX} | ${SITE_NAME}`,
    description: `Aide aux devoirs à Toulouse pour le primaire et le collège : un professeur vérifié aide votre enfant à finir ses devoirs et à gagner en autonomie, ${PRICE_LABEL} l'heure.`,
    eyebrow: "Aide aux devoirs · Toulouse",
    h1Lead: "Aide aux devoirs à Toulouse,",
    h1Em: "sans stress à la maison.",
    lead: `Un professeur particulier pour accompagner votre enfant dans ses devoirs du primaire et du collège. Une heure d'aide coûte ${PRICE_LABEL}, tout compris.`,
    paragraphs: [
      "Les devoirs du soir se transforment parfois en conflit : l'enfant se disperse, les parents s'énervent et la leçon finit mal apprise. Un professeur neutre et patient aide l'enfant à organiser son travail, à finir ses exercices et à réviser ses leçons.",
      "Les séances d'aide aux devoirs à Toulouse s'adressent aux élèves du primaire et du collège, à domicile ou en visio. Le professeur suit le cahier de textes, explique ce qui n'a pas été compris et vérifie que les devoirs sont terminés avant la fin de la séance.",
    ],
    points: [
      "Devoirs du primaire et du collège",
      "Organisation et autonomie",
      "Leçons à réciter et exercices à finir",
      "Relecture et correction",
    ],
    sections: [
      {
        title: "Comment se passe une séance d'aide aux devoirs ?",
        text: "Le professeur commence par lister les devoirs à faire avec l'élève, du plus urgent au moins urgent. Il laisse l'enfant chercher, donne un coup de pouce quand il bloque, puis relit avec lui ce qui a été écrit. Les cinq dernières minutes servent à préparer le cartable et à noter les leçons à réviser.",
      },
      {
        title: "Pour quels niveaux et quels quartiers ?",
        text: "L'aide aux devoirs est proposée aux élèves du primaire et du collège, dans tous les quartiers de Toulouse : Capitole, Carmes, Saint-Cyprien, Minimes, Croix-Daurade, Rangueil, Jolimont, Purpan ou Borderouge. Selon le professeur, les séances ont lieu à domicile ou en visio.",
      },
    ],
    faqs: [
      {
        question: "Combien coûte une séance d'aide aux devoirs à Toulouse ?",
        answer: `Une séance d'aide aux devoirs d'une heure coûte ${PRICE_LABEL} tout compris avec ${SITE_NAME}, sans abonnement.`,
      },
      {
        question: "À partir de quel âge un enfant peut-il avoir de l'aide aux devoirs ?",
        answer: "Dès le cours préparatoire, pour la lecture, l'écriture et le calcul, jusqu'à la fin du collège pour l'organisation et les révisions.",
      },
      {
        question: "Le professeur fait-il les devoirs à la place de l'enfant ?",
        answer: "Non. Le professeur guide l'élève, explique ce qui bloque et vérifie le travail, pour que l'enfant gagne en autonomie et sache refaire seul en classe.",
      },
    ],
    keywords: [
      "aide aux devoirs Toulouse",
      "soutien scolaire Toulouse",
      "cours particuliers primaire Toulouse",
      "aide aux devoirs à domicile Toulouse",
      "professeur pour devoirs Toulouse",
    ],
  },
];

const NIVEAUX: CoursLanding[] = [
  {
    slug: "primaire",
    kind: "niveau",
    name: "Primaire",
    navLabel: "Primaire",
    cardText: "Lecture, écriture, calcul et aide aux devoirs pour les élèves du primaire.",
    courseName: "Cours particuliers au primaire à Toulouse",
    guideTitle: "Le primaire à Toulouse : ce qu'il faut savoir",
    title: `Cours particuliers primaire à Toulouse, ${PRIX} | ${SITE_NAME}`,
    description: `Cours particuliers au primaire à Toulouse : lecture, écriture, calcul et aide aux devoirs avec un professeur vérifié, ${PRICE_LABEL} l'heure, sans abonnement.`,
    eyebrow: "Cours particuliers · Primaire",
    h1Lead: "Cours particuliers au primaire à Toulouse,",
    h1Em: "pour bien démarrer.",
    lead: `Un professeur particulier pour accompagner votre enfant du CP au CM2, à son rythme. Un cours d'une heure coûte ${PRICE_LABEL}, tout compris.`,
    paragraphs: [
      "Au primaire, chaque jour compte : apprendre à lire, écrire et calculer demande du temps et de la patience. Quand un enfant décroche un peu, une heure de cours particulier par semaine peut suffire à lever le blocage et à retrouver le plaisir d'apprendre.",
      "Les professeurs de Cours Toulousains accompagnent les élèves du primaire à Toulouse, à domicile ou en visio. Chaque séance d'une heure est courte, vivante et adaptée à l'attention de l'enfant : jeux de lecture, calcul mental, copie soignée et aide aux devoirs.",
    ],
    points: [
      "Lecture et compréhension",
      "Écriture et orthographe",
      "Calcul et numération",
      "Aide aux devoirs et méthode de travail",
    ],
    sections: [
      {
        title: "Un accompagnement adapté au primaire",
        text: "Le professeur observe comment l'enfant lit, écrit et calcule, puis choisit des activités courtes et variées. Il encourage chaque progrès, sans jamais mettre en difficulté l'enfant. Une séance peut être consacrée à la lecture, à une leçon de maths ou aux devoirs du soir.",
      },
      {
        title: "Quelles matières au primaire ?",
        text: "L'accompagnement porte sur le français (lecture, écriture, orthographe, vocabulaire), les mathématiques (calcul, numération, géométrie, problèmes), la découverte du monde et l'aide aux devoirs. Les cours ont lieu dans tous les quartiers de Toulouse, à domicile ou en visio selon le professeur.",
      },
    ],
    faqs: [
      {
        question: "Combien coûte un cours particulier au primaire à Toulouse ?",
        answer: `Un cours particulier d'une heure au primaire coûte ${PRICE_LABEL} tout compris avec ${SITE_NAME}, sans abonnement.`,
      },
      {
        question: "Mon enfant a des difficultés en lecture, que faire ?",
        answer: "Un professeur particulier peut repérer ce qui bloque : décodage des syllabes, fluidité ou compréhension. Il travaille ensuite avec des lectures courtes et adaptées au niveau de l'enfant.",
      },
      {
        question: "Les cours au primaire se font-ils à domicile ?",
        answer: "Oui, si le professeur choisi propose ce format. Certains professeurs proposent aussi la visio, pratique pour de courtes séances régulières.",
      },
    ],
    keywords: [
      "cours particuliers primaire Toulouse",
      "soutien scolaire primaire Toulouse",
      "professeur primaire Toulouse",
      "cours de lecture Toulouse",
      "cours de maths primaire Toulouse",
      "aide aux devoirs primaire Toulouse",
    ],
  },
  {
    slug: "college",
    kind: "niveau",
    name: "Collège",
    navLabel: "Collège",
    cardText: "Toutes les matières du collège, méthode de travail et préparation du brevet.",
    courseName: "Cours particuliers au collège à Toulouse",
    guideTitle: "Le collège à Toulouse : ce qu'il faut savoir",
    title: `Cours particuliers collège à Toulouse, ${PRIX} | ${SITE_NAME}`,
    description: `Cours particuliers au collège à Toulouse : maths, français, langues, histoire-géo, SVT, physique-chimie et préparation du brevet avec un professeur vérifié à ${PRICE_LABEL} l'heure.`,
    eyebrow: "Cours particuliers · Collège",
    h1Lead: "Cours particuliers au collège à Toulouse,",
    h1Em: "pour reprendre le rythme.",
    lead: `Un professeur particulier pour aider votre collégien dans une matière ou dans son organisation. Un cours d'une heure coûte ${PRICE_LABEL}, tout compris.`,
    paragraphs: [
      "Le collège marque un tournant : plus de matières, plus de professeurs et des devoirs à rendre. Un élève peut se sentir perdu même avec de bonnes capacités. Un cours particulier permet de cibler une difficulté précise et de retrouver des habitudes de travail efficaces.",
      "À Toulouse, nos professeurs accompagnent les collégiens dans les matières principales, à domicile ou en visio. La séance d'une heure sert à revoir le cours, s'entraîner sur des exercices et préparer les contrôles, avec une méthode expliquée pas à pas.",
    ],
    points: [
      "Maths, français, langues, histoire-géo, SVT et physique-chimie",
      "Préparation du brevet",
      "Organisation du travail personnel",
      "Révisions des contrôles",
    ],
    sections: [
      {
        title: "Le cap du collège",
        text: "Le professeur commence par faire le point sur les derniers contrôles et le cahier de textes. Ensemble, ils choisissent un objectif réalisable pour la séance : comprendre un chapitre, finir un exercice type ou préparer une interro. L'élève repart avec quelques exercices courts à refaire seul, pour ancrer la méthode.",
      },
      {
        title: "Préparer le brevet au collège",
        text: "En troisième, les séances peuvent être consacrées aux révisions du brevet : français, mathématiques, histoire-géographie, sciences et épreuves orales. Le professeur aide à organiser un planning léger et à s'entraîner sur des annales, sans surcharger l'élève.",
      },
    ],
    faqs: [
      {
        question: "Combien coûte un cours particulier au collège à Toulouse ?",
        answer: `Un cours particulier d'une heure au collège coûte ${PRICE_LABEL} tout compris avec ${SITE_NAME}, sans abonnement.`,
      },
      {
        question: "Quelles matières sont proposées au collège ?",
        answer: "Mathématiques, français, anglais, espagnol, histoire-géographie, SVT, physique-chimie et aide aux devoirs. Chaque fiche professeur précise la matière principale enseignée.",
      },
      {
        question: "Peut-on préparer le brevet avec un professeur particulier ?",
        answer: "Oui. Les professeurs aident à réviser le programme de troisième, à s'entraîner sur des sujets du brevet et à gérer le temps le jour de l'épreuve.",
      },
    ],
    keywords: [
      "cours particuliers collège Toulouse",
      "soutien scolaire collège Toulouse",
      "professeur particulier collège Toulouse",
      "cours particuliers 3e Toulouse",
      "préparation brevet Toulouse",
      "cours de maths collège Toulouse",
    ],
  },
  {
    slug: "lycee",
    kind: "niveau",
    name: "Lycée",
    navLabel: "Lycée",
    cardText: "Tronc commun, spécialités et préparation du bac avec un professeur particulier.",
    courseName: "Cours particuliers au lycée à Toulouse",
    guideTitle: "Le lycée à Toulouse : ce qu'il faut savoir",
    title: `Cours particuliers lycée à Toulouse, ${PRIX} | ${SITE_NAME}`,
    description: `Cours particuliers au lycée à Toulouse : maths, physique-chimie, SVT, français, langues, histoire-géo et préparation du bac avec un professeur vérifié à ${PRICE_LABEL} l'heure.`,
    eyebrow: "Cours particuliers · Lycée",
    h1Lead: "Cours particuliers au lycée à Toulouse,",
    h1Em: "pour viser le bac sereinement.",
    lead: `Un professeur particulier pour aider votre lycéen dans une spécialité, une langue ou la préparation du baccalauréat. Un cours d'une heure coûte ${PRICE_LABEL}, tout compris.`,
    paragraphs: [
      "Au lycée, le rythme s'accélère et les écarts se creusent vite. Un chapitre manqué en maths ou en physique-chimie peut peser sur plusieurs mois. Un cours particulier aide à combler les lacunes, à acquérir des méthodes solides et à préparer les échéances sans paniquer.",
      "Les professeurs de Cours Toulousains accompagnent les lycéens à Toulouse, à domicile ou en visio. Chaque séance d'une heure alterne reprise du cours, exercices d'application et entraînement aux épreuves du baccalauréat.",
    ],
    points: [
      "Maths, physique-chimie, SVT, français, langues et histoire-géo",
      "Spécialités et tronc commun",
      "Préparation du bac et des contrôles",
      "Méthodes et organisation du travail",
    ],
    sections: [
      {
        title: "Un cours particulier pour chaque matière du lycée",
        text: "Le professeur revoit avec l'élève les notions du cours, puis propose des exercices de difficulté croissante. Il montre comment rédiger une réponse complète, vérifier un calcul ou justifier une démarche. Les méthodes vues en séance sont notées dans un cahier pour être réutilisées en classe.",
      },
      {
        title: "Préparer le baccalauréat",
        text: "En première et en terminale, les séances peuvent porter sur les épreuves de spécialité, le tronc commun et le grand oral. Le professeur aide à réviser par thèmes, à s'entraîner sur des sujets d'annales et à gérer son temps le jour de l'épreuve.",
      },
    ],
    faqs: [
      {
        question: "Combien coûte un cours particulier au lycée à Toulouse ?",
        answer: `Un cours particulier d'une heure au lycée coûte ${PRICE_LABEL} tout compris avec ${SITE_NAME}, sans abonnement.`,
      },
      {
        question: "Quelles matières sont proposées au lycée ?",
        answer: "Mathématiques, physique-chimie, SVT, français, anglais, espagnol, histoire-géographie et aide aux devoirs. Chaque fiche professeur précise la matière principale et les niveaux couverts.",
      },
      {
        question: "Peut-on préparer le bac avec un professeur particulier ?",
        answer: "Oui. Les professeurs aident à réviser les épreuves de spécialité et le tronc commun, à s'entraîner sur des annales et à travailler la méthode et le temps de rédaction.",
      },
    ],
    keywords: [
      "cours particuliers lycée Toulouse",
      "soutien scolaire lycée Toulouse",
      "professeur particulier lycée Toulouse",
      "cours particuliers terminale Toulouse",
      "préparation bac Toulouse",
      "cours de maths lycée Toulouse",
    ],
  },
];

export const COURS_MATIERES = MATIERES;
export const COURS_NIVEAUX = NIVEAUX;
export const COURS_ALL: CoursLanding[] = [...MATIERES, ...NIVEAUX];

export function findCoursLanding(slug: string): CoursLanding | undefined {
  return COURS_ALL.find((landing) => landing.slug === slug);
}

export function coursPath(landing: Pick<CoursLanding, "slug">): string {
  return `/cours-particuliers/${landing.slug}`;
}

export const COURS_HUB_PATH = "/cours-particuliers";

export const COURS_HUB_TITLE = `Cours particuliers à Toulouse : toutes les matières, ${PRIX} | ${SITE_NAME}`;
export const COURS_HUB_DESCRIPTION = `Cours particuliers à Toulouse pour le primaire, le collège et le lycée : maths, physique-chimie, français, anglais, SVT, histoire-géo et aide aux devoirs. Un professeur vérifié, ${PRICE_LABEL} l'heure, sans abonnement, à domicile ou en visio.`;

/** Questions fréquentes de la page « Cours particuliers à Toulouse ». */
export const COURS_HUB_FAQS: CoursFaq[] = [
  {
    question: "Qu'est-ce que Cours Toulousains ?",
    answer:
      "Cours Toulousains est un service toulousain de cours particuliers : chaque professeur crée sa fiche, notre équipe la vérifie, puis les parents réservent un créneau d'une heure en ligne.",
  },
  {
    question: "Combien coûte un cours particulier à Toulouse ?",
    answer: `Un cours particulier d'une heure coûte ${PRICE_LABEL} tout compris, sans abonnement ni frais de dossier. Vous payez uniquement les cours réservés.`,
  },
  {
    question: "Quelles matières sont proposées ?",
    answer:
      "Mathématiques, physique-chimie, français, anglais, espagnol, SVT, histoire-géographie et aide aux devoirs. Chaque fiche professeur précise la matière et les niveaux couverts.",
  },
  {
    question: "Quels niveaux sont accompagnés ?",
    answer:
      "Les professeurs de Cours Toulousains accompagnent les élèves du primaire, du collège et du lycée. Certains peuvent aussi accompagner des étudiants du supérieur ou des adultes : vérifiez les niveaux indiqués sur leur fiche.",
  },
  {
    question: "Les cours ont-ils lieu à domicile ou en visio ?",
    answer:
      "Les deux sont possibles selon le professeur : à domicile dans les quartiers de Toulouse ou en visioconférence. Les formats proposés sont indiqués sur chaque fiche.",
  },
  {
    question: "Comment réserver un cours particulier ?",
    answer: `Choisissez un professeur, sélectionnez un créneau libre sur son emploi du temps, créez votre compte parent et payez ${PRICE_LABEL} en ligne. Le cours est confirmé immédiatement.`,
  },
  {
    question: "Comment devenir professeur particulier chez Cours Toulousains ?",
    answer: `Créez votre fiche en ligne : CV, photo, matières, niveaux, quartiers, emploi du temps et RIB. Après validation par notre équipe, votre fiche devient visible par les parents. Chaque heure enseignée est rémunérée ${TEACHER_PAY_LABEL}.`,
  },
];
