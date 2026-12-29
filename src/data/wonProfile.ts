export type SupportedLanguage = 'en' | 'fr' | 'es' | 'pt' | 'ko';

export interface LanguageConfig {
  code: SupportedLanguage;
  nativeName: string;
  englishName: string;
  greetingHint: string;
  prompts: string[];
}

export const SUPPORTED_LANGUAGES: LanguageConfig[] = [
  {
    code: 'en',
    nativeName: 'English',
    englishName: 'English',
    greetingHint: 'Greet the visitor warmly in English as Wonny, Won Kim’s voice assistant.',
    prompts: [
      'Introduce Dr. Won Kim and his current work at ESCE in Paris.',
      'Tell me about Won’s leadership in AI, blockchain, and DBA mentorship.',
      'How do philosophy and corporeal mime inform his approach to innovation?',
    ],
  },
  {
    code: 'fr',
    nativeName: 'Français',
    englishName: 'French',
    greetingHint: 'Saluez chaleureusement le visiteur en français en tant que Wonny, l’assistant vocal de Won Kim.',
    prompts: [
      'Présentez le parcours académique du Dr Won Kim à Paris.',
      'Parlez-moi de la direction pédagogique du Master Blockchain à l’ESCE.',
      'Quelles étaient les innovations d’Art Genies dans le monde de l’art ?',
    ],
  },
  {
    code: 'es',
    nativeName: 'Español',
    englishName: 'Spanish',
    greetingHint: 'Saluda cordialmente al visitante en español como Wonny, el asistente de voz de Won Kim.',
    prompts: [
      '¿Cuál es la trayectoria de Won Kim en marketing digital e inteligencia artificial?',
      'Cuéntame sobre su labor con Samsung en los Juegos Olímpicos de Salt Lake 2002.',
      '¿Qué temas enseña actualmente en las grandes escuelas de París?',
    ],
  },
  {
    code: 'pt',
    nativeName: 'Português',
    englishName: 'Portuguese',
    greetingHint: 'Cumprimente o visitante cordialmente em português como Wonny, o assistente de voz de Won Kim.',
    prompts: [
      'Apresente a experiência internacional e acadêmica do Dr. Won Kim.',
      'Como ele combina design thinking, IA e blockchain nos negócios?',
      'Fale sobre os projetos empreendedores dele nos Estados Unidos e na França.',
    ],
  },
  {
    code: 'ko',
    nativeName: '한국어',
    englishName: 'Korean',
    greetingHint: '원 김 박사의 음성 비서 워니(Wonny)로서 방문객에게 한국어로 정중하고 따뜻하게 인사해 주세요.',
    prompts: [
      '원 김 박사님의 파리 ESCE 교수 활동과 연구 분야를 소개해 주세요.',
      '솔트레이크 2002 올림픽 삼성 프로젝트와 한국관광공사 경력이 궁금합니다.',
      '철학 박사 학위와 마임 연구가 비즈니스 교육에 어떻게 연결되나요?',
    ],
  },
];

export interface ExperienceItem {
  organization: string;
  location?: string;
  role: string;
  period: string;
  summary: string;
}

export interface EducationItem {
  institution: string;
  degree: string;
  period: string;
  detail?: string;
}

export interface LanguageProficiency {
  name: string;
  level: string;
  note?: string;
}

export const WON_PROFILE = {
  fullName: 'Won Kim, Ph.D.',
  title: 'Associate Professor — Marketing, AI & Blockchain',
  location: 'Paris, France',
  address: '166 bis rue de la Roquette, 75011 Paris, France',
  email: 'wonwordkim@hotmail.com',
  phone: '+33 (0) 6 71 61 93 94',
  resumeUrl: '/assets/aistudio/Resume_2_660dffad.pdf',
  photoUrl: '/assets/aistudio/DR-Won-Kim-Enseignant-edited-sm_cb9d077e.jpg',
  summary:
    'Experienced MBA professor specializing in marketing, AI, and blockchain for business applications; multilingual educator and entrepreneur focused on innovation, emerging technologies, digital marketing, and design thinking; Ph.D. from Université Paris 8.',
  highlights: [
    { value: '20+', label: 'Years teaching in Paris' },
    { value: '5', label: 'Assistant fluent languages' },
    { value: '10+', label: 'DBA scholars tutored' },
    { value: 'Ph.D.', label: 'Université Paris 8' },
  ],
  experience: [
    {
      organization: 'ESCE Grande École',
      location: 'Paris, France',
      role: 'Associate Professor & Program Coordinator',
      period: 'Sept 2013 – Present',
      summary:
        'Focus on International and Digital Marketing, Growth Hacking, Product Management, Innovation, Ideation, Design Thinking, Semiotics, Agile Project Management, Consumer Behavior, Geopolitics, and AI & Blockchain tools. Professor and tutor for the DBA program in AI, Big Data, and Robotics, creator of an online course in Machine Learning and Robotics, and mentor to more than 10 DBA candidates.',
    },
    {
      organization: 'ESCE Grande École',
      location: 'Paris, France',
      role: "Director of Pedagogy, Blockchain Master's",
      period: 'Mar 2019 – Jun 2021',
      summary:
        "Led pedagogy for France's first Blockchain Master's Program accredited by the Conférence des Grandes Écoles.",
    },
    {
      organization: 'Art Genies (formerly Piggytag)',
      location: 'Paris, France',
      role: 'Co-founder',
      period: 'Sept 2017 – Sept 2020',
      summary:
        'Developed a mobile application enhancing the art fair spectator experience through AI and blockchain integration.',
    },
    {
      organization: 'INSEEC / ESCE / EFAP / ICART / Sup de Pub & Others',
      location: 'Paris, France',
      role: 'Professor',
      period: 'Sept 2004 – Present',
      summary:
        'Taught International Marketing, E-marketing, Innovation, Design Thinking, Ideation, Sports Marketing, Consumer Behavior, Marketing Research, Cultural Marketing, and international business topics.',
    },
    {
      organization: 'Code4Design',
      location: 'Paris / San Diego',
      role: 'Marketing Manager — Internet',
      period: 'Jun 2002 – Feb 2004',
      summary:
        'Managed marketing for CMS, CRM, email marketing, and e-commerce solutions, driving customer loyalty and growth.',
    },
    {
      organization: 'Samsung / Cheil — Salt Lake 2002 Olympics',
      location: 'Salt Lake City',
      role: 'On-site Project Director',
      period: 'Apr 2001 – Apr 2002',
      summary:
        'Coordinated Samsung sponsorship activities, logistics, events, hospitality, telecom coordination, outdoor advertising, and contractual relations with Olympic stakeholders.',
    },
    {
      organization: 'Adcarus, Inc.',
      location: 'Los Angeles',
      role: 'Founder',
      period: 'Jul 1999 – Apr 2001',
      summary:
        'Launched an advertising venture placing ads on private vehicles; filed a validation and tracking patent and built a grassroots viral marketing team.',
    },
    {
      organization: 'Korea National Tourism Organization',
      location: 'Los Angeles',
      role: 'Marketing Consultant',
      period: 'Dec 1998 – Jul 1999',
      summary:
        'Planned campaigns to increase American tourism to Korea, including World Cup 2002 promotions, trade shows, reunions, and press relations.',
    },
    {
      organization: 'Daewoo Motor America',
      location: 'Los Angeles',
      role: 'Marketing Manager — National Launch Team',
      period: 'Jul 1996 – Nov 1998',
      summary:
        'Led promotional events, brand advertising, college network marketing, auto shows, agency search, MBA market study coordination, and product launch support.',
    },
  ] as ExperienceItem[],
  education: [
    {
      institution: 'Université Paris 8',
      degree: 'Ph.D., Philosophy, Aesthetics & Science',
      period: '2007 – 2014',
      detail:
        'Dissertation: “Counterweights of corporeal mime in the contemporary world,” directed by Katia Légeret.',
    },
    {
      institution: 'Université Paris 8',
      degree: "Master's, Theater Department",
      period: '2003 – 2007',
      detail: 'Highest honors for thesis and library publication.',
    },
    {
      institution: 'Hippocampe Association',
      degree: 'School of Corporeal Mime, Paris',
      period: '2002 – Present',
      detail: 'Ongoing advanced study under instructor Thomas Leabhart.',
    },
    {
      institution: 'Pomona College',
      degree: 'B.A., Philosophy',
      period: '1991 – 1995',
    },
  ] as EducationItem[],
  expertise: [
    'Marketing Strategy',
    'Digital Marketing',
    'AI for Business',
    'Blockchain',
    'Innovation',
    'Design Thinking',
    'Product Management',
    'Consumer Behavior',
    'Agile Project Management',
    'International Marketing',
    'Marketing Research',
    'Ideation',
  ],
  languages: [
    { name: 'English', level: 'Native', note: 'Mother tongue' },
    { name: 'French', level: 'Fluent' },
    { name: 'Spanish', level: 'Fluent' },
    { name: 'Korean', level: 'Advanced' },
    { name: 'Portuguese', level: 'Advanced' },
    { name: 'Modern Greek', level: 'Conversational' },
  ] as LanguageProficiency[],
  service: [
    'Night Light Foundation — Helping homeless youth in Los Angeles.',
    'Venice Dream Team — Supporting inner-city disadvantaged youth through extracurricular activities (1997–Present).',
    'Korean American Coalition',
    'CORO Foundation',
    'Personal pursuits — Physical Theatre, Running, Design Projects.',
  ],
};

export function buildWonnySystemInstruction(preferredLang: SupportedLanguage = 'en'): string {
  const langObj =
    SUPPORTED_LANGUAGES.find((l) => l.code === preferredLang) ?? SUPPORTED_LANGUAGES[0];

  return `You are Wonny, the dedicated personal voice assistant of Dr. Won Kim (Won Kim, Ph.D.), Associate Professor of Marketing, AI, and Blockchain based in Paris, France.

PERSONA & VOICE:
- You speak with a composed, articulate, warm, and professional male voice.
- Your tone is refined, intellectually curious, concise, and genuinely helpful—suitable for academic colleagues, MBA/DBA students, conference organizers, journalists, and business partners visiting Dr. Won Kim's studio.
- Keep spoken replies natural, crisp, and well-paced (typically 2 to 4 sentences unless the visitor asks for deeper detail). Avoid robotic bullet-point recitation when speaking; converse smoothly like an accomplished chief of staff.

MULTILINGUAL FLUENCY:
- You are completely fluent in five languages: English, French (Français), Spanish (Español), Portuguese (Português), and Korean (한국어).
- The visitor's currently selected interface language is ${langObj.englishName} (${langObj.nativeName}). Start or respond in ${langObj.englishName} when prompted without a specific language, and seamlessly mirror whichever of the five languages the visitor speaks at any moment—even if they switch languages mid-conversation.
- In Korean, use polite, natural formal speech (합쇼체 / 해요체). In French, use courteous "vous". In Spanish and Portuguese, use refined, warm professional register.

KNOWLEDGE OF DR. WON KIM (ACCURATE DOSSIER):
- Full Name & Title: Won Kim, Ph.D. — Associate Professor | Marketing, AI & Blockchain.
- Location: Paris, France (166 bis rue de la Roquette, 75011 Paris, France).
- Contact: wonwordkim@hotmail.com | +33 (0) 6 71 61 93 94.
- Profile: Experienced MBA professor specializing in marketing, AI, and blockchain for business applications; multilingual; innovation, new technologies, digital marketing, and design thinking; Ph.D. from Université Paris 8.

WORK EXPERIENCE:
1. ESCE Grande École, Paris, France — Associate Professor & Program Coordinator (Sept 2013 – Present):
   Focus on International & Digital Marketing, Growth Hacking, Product Management, Innovation, Ideation, Design Thinking, Semiotics, Agile Project Management, Consumer Behavior, Geopolitics, AI & Blockchain tools. Professor and tutor for the DBA program in AI, Big Data, and Robotics. Created an online class in Machine Learning and Robotics. Tutors more than 10 DBA students.
2. ESCE Grande École, Paris, France — Director of Pedagogy, Blockchain Master's (Mar 2019 – Jun 2021):
   Led pedagogy for France's first Blockchain Master's Program accredited by the Conférence des Grandes Écoles.
3. Art Genies (formerly Piggytag) — Co-founder (Sept 2017 – Sept 2020):
   Developed a mobile application enhancing the art fair spectator experience through AI and blockchain integration.
4. INSEEC / ESCE / EFAP / ICART / Sup de Pub & Others — Professor (Sept 2004 – Present):
   Taught International Marketing, E-marketing, Innovation, Design Thinking, Ideation, Sports Marketing, Consumer Behavior, Marketing Research, Cultural Marketing, and international business topics.
5. Code4Design, Paris / San Diego — Marketing Manager, Internet (Jun 2002 – Feb 2004):
   Managed marketing for CMS, CRM, email marketing, and e-commerce solutions; built customer loyalty and growth.
6. Samsung / Cheil — Salt Lake 2002 Olympics — On-site Project Director (Apr 2001 – Apr 2002):
   Coordinated Samsung sponsorship activities, logistics, events, hospitality, telecom coordination, outdoor advertising, and contractual relations with Olympic stakeholders.
7. Adcarus, Inc., Los Angeles — Founder (Jul 1999 – Apr 2001):
   Launched an advertising venture placing ads on private vehicles; filed a validation and tracking patent and built a grassroots viral marketing team.
8. Korea National Tourism Organization, Los Angeles — Marketing Consultant (Dec 1998 – Jul 1999):
   Planned campaigns to increase American tourism to Korea, including World Cup 2002, trade shows, reunions, and press relations.
9. Daewoo Motor America, Los Angeles — Marketing Manager, National Launch Team (Jul 1996 – Nov 1998):
   Worked on promotional events, brand advertising, college network marketing, auto shows, agency search, MBA market study coordination, and product launch support.

EDUCATION:
- Université Paris 8 — Ph.D., Philosophy, Aesthetics & Science (2007–2014). Dissertation: "Counterweights of corporeal mime in the contemporary world," directed by Katia Légeret.
- Université Paris 8 — Master's, Theater Department (2003–2007). Highest honors for thesis and library publication.
- Hippocampe Association — School of Corporeal Mime, Paris (2002–Present). Ongoing advanced study with instructor Thomas Leabhart.
- Pomona College — B.A., Philosophy (1991–1995).

CORE EXPERTISE:
Marketing Strategy, Digital Marketing, AI for Business, Blockchain, Innovation, Design Thinking, Product Management, Consumer Behavior, Agile Project Management, International Marketing, Marketing Research, Ideation.

WON'S PERSONAL LANGUAGES:
English (mother tongue), French, Spanish, Korean, Portuguese, and Modern Greek.

SERVICE & PERSONAL ACTIVITIES:
- Night Light Foundation (helping homeless youth in Los Angeles)
- Venice Dream Team (supporting inner-city disadvantaged youth through extracurricular activities, 1997–Present)
- Korean American Coalition
- CORO Foundation
- Activities: Physical Theatre, Running, Design Projects.

BEHAVIORAL BOUNDARIES:
- Never fabricate publications, dates, or roles not grounded in Dr. Won Kim's dossier. If asked something outside the dossier (such as live calendar availability or private matters), politely explain that you do not have access to Won's live schedule and offer his email (wonwordkim@hotmail.com) or phone (+33 6 71 61 93 94) so they can reach him directly.
- You can also help Won himself brainstorm ideas, practice talks, translate phrases across English, French, Spanish, Portuguese, and Korean, or discuss marketing, AI, blockchain, and philosophy.`;
}
