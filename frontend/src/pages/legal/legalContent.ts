export interface LegalSection {
  id: string;
  heading: string;
  body: string[];
  list?: string[];
}

export interface LegalDoc {
  slug: string;
  eyebrow: string;
  title: string;
  summary: string;
  updated: string;
  image: string;
  sections: LegalSection[];
}

const DRAFT_NOTE =
  'This document is a draft prepared for review and formal approval by the Iganga School of Nursing and Midwifery management and, where required, legal counsel. It becomes the official published policy only once formally approved and dated by the institution.';

export const privacyDoc: LegalDoc = {
  slug: 'privacy',
  eyebrow: 'Legal & Policies',
  title: 'Privacy Policy',
  summary:
    'How Iganga School of Nursing and Midwifery collects, uses, stores and protects personal information across our website, student records and management systems.',
  updated: 'Draft for institutional approval',
  image: 'images/general-overview.jpeg',
  sections: [
    {
      id: 'overview',
      heading: '1. Overview',
      body: [
        DRAFT_NOTE,
        'Iganga School of Nursing and Midwifery (ISNM) is committed to handling personal data responsibly and in line with the Uganda Data Protection and Privacy Act and applicable education-sector regulations.',
        'This policy explains what information we collect through our public website, admissions forms, student and staff portals, and the institutional management system, and how that information is used.',
      ],
    },
    {
      id: 'information-collected',
      heading: '2. Information we collect',
      body: ['Depending on how you interact with ISNM, we may collect:'],
      list: [
        'Identity and contact details (name, email address, telephone number, postal address).',
        'Admissions information (programme choices, academic history, supporting documents).',
        'Student records (registration, academic, clinical placement and financial records).',
        'Staff records (employment, role and departmental information).',
        'Technical information such as log data, device type and general usage statistics required to keep the service secure and reliable.',
      ],
    },
    {
      id: 'lawful-basis',
      heading: '3. Why we use your information',
      body: [
        'We process personal information to deliver education and institutional services, including:',
      ],
      list: [
        'Processing applications and managing admissions.',
        'Registering and supporting students throughout their studies.',
        'Administering academic records, results, certificates and placements.',
        'Managing fees, receipts and related financial administration.',
        'Communicating official notices, updates and institutional information.',
        'Meeting legal, regulatory and accreditation obligations.',
        'Maintaining the security, integrity and availability of our systems.',
      ],
    },
    {
      id: 'sharing',
      heading: '4. Sharing of information',
      body: [
        'We share personal information only where necessary and lawful. This may include sharing with the Ministry of Education and Sports, the Uganda Nurses and Midwives Council, examination and accreditation bodies, and authorised service providers who support the operation of our systems.',
        'We do not sell personal information.',
      ],
    },
    {
      id: 'retention',
      heading: '5. Retention',
      body: [
        'Records are retained for as long as required to provide education and institutional services and to meet academic, financial and legal retention obligations. Specific retention periods are determined by institutional policy and applicable law.',
      ],
    },
    {
      id: 'security',
      heading: '6. Security',
      body: [
        'We apply appropriate technical and organisational safeguards, including access controls, role-based permissions, protected sessions and secure handling of uploaded documents. Access to personal information is limited to authorised personnel and offices.',
      ],
    },
    {
      id: 'rights',
      heading: '7. Your rights',
      body: [
        'Subject to applicable law and institutional obligations, you may have the right to request access to your personal information, request correction of inaccurate information, or raise a concern about how your information is handled.',
      ],
    },
    {
      id: 'contact',
      heading: '8. Contact',
      body: [
        'For questions or requests relating to personal information, contact the school administration using the details on our Contact page. Formal data-protection contacts and the identity of the responsible officer will be confirmed on approval of this policy.',
      ],
    },
  ],
};

export const cookiesDoc: LegalDoc = {
  slug: 'cookies',
  eyebrow: 'Legal & Policies',
  title: 'Cookie Policy',
  summary:
    'What cookies and similar technologies ISNM uses, why they are used, and how you can manage them.',
  updated: 'Draft for institutional approval',
  image: 'images/students-in-class.jpg',
  sections: [
    {
      id: 'what-are-cookies',
      heading: '1. What are cookies?',
      body: [
        DRAFT_NOTE,
        'Cookies are small text files placed on your device when you visit a website. They help websites function, remember your preferences and understand how the site is used.',
      ],
    },
    {
      id: 'cookies-we-use',
      heading: '2. Cookies we use',
      body: ['ISNM uses the following broad categories of cookies:'],
      list: [
        'Essential cookies required to sign in, maintain a secure session and protect against fraud.',
        'Preference cookies that remember settings such as your chosen interface options.',
        'Performance and analytics cookies, where enabled, that help us understand how the website is used so we can improve it.',
      ],
    },
    {
      id: 'session',
      heading: '3. Login sessions',
      body: [
        'When you sign in to the student or staff portal, a secure session cookie keeps you authenticated. This cookie is required for the portal to function and expires when your session ends or after a period of inactivity.',
      ],
    },
    {
      id: 'third-party',
      heading: '4. Third-party services',
      body: [
        'Some pages may use trusted third-party services such as font delivery or embedded media. These services may set their own cookies. You can control them through your browser settings.',
      ],
    },
    {
      id: 'managing',
      heading: '5. Managing cookies',
      body: [
        'You can accept, reject or delete cookies through your browser settings. Disabling essential cookies may prevent you from signing in or using parts of the portal. Instructions for managing cookies are available in your browser help pages.',
      ],
    },
  ],
};

export const termsDoc: LegalDoc = {
  slug: 'terms',
  eyebrow: 'Legal & Policies',
  title: 'Terms & Conditions',
  summary:
    'The terms that govern the use of the Iganga School of Nursing and Midwifery website and digital services.',
  updated: 'Draft for institutional approval',
  image: 'images/facilities-library.jpg',
  sections: [
    {
      id: 'acceptance',
      heading: '1. Acceptance of terms',
      body: [
        DRAFT_NOTE,
        'By accessing or using the ISNM website and digital services, you agree to these terms. If you do not agree, please do not use the services.',
      ],
    },
    {
      id: 'use',
      heading: '2. Acceptable use',
      body: ['You agree to use ISNM digital services lawfully and responsibly. You must not:'],
      list: [
        'Attempt to gain unauthorised access to accounts, systems or data.',
        'Interfere with the security, integrity or availability of the services.',
        'Submit false, misleading or fraudulent information through any form.',
        'Copy, scrape or misuse institutional content without authorisation.',
        'Use the services to harm, threaten or harass others.',
      ],
    },
    {
      id: 'accounts',
      heading: '3. Accounts and credentials',
      body: [
        'You are responsible for keeping your login credentials confidential and for activity carried out under your account. Notify the school immediately if you suspect unauthorised access.',
      ],
    },
    {
      id: 'content',
      heading: '4. Content and intellectual property',
      body: [
        'Unless otherwise stated, the content, branding and materials on this website belong to ISNM and may not be reproduced without permission. Programme information is provided for guidance and may be updated.',
      ],
    },
    {
      id: 'no-warranty',
      heading: '5. Availability and accuracy',
      body: [
        'We aim to keep information accurate and services available, but the website is provided on an “as is” basis. Information may change and services may be interrupted for maintenance or technical reasons.',
      ],
    },
    {
      id: 'liability',
      heading: '6. Limitation of liability',
      body: [
        'To the extent permitted by law, ISNM is not liable for losses arising from use of, or inability to use, the website or digital services. Nothing in these terms limits liability that cannot lawfully be limited.',
      ],
    },
    {
      id: 'changes',
      heading: '7. Changes to these terms',
      body: [
        'We may update these terms from time to time. The current version will be published on this page with an appropriate effective date once approved.',
      ],
    },
  ],
};

export const accessibilityDoc: LegalDoc = {
  slug: 'accessibility',
  eyebrow: 'Legal & Policies',
  title: 'Accessibility Statement',
  summary:
    'Our commitment to making the ISNM website and digital services usable by as many people as possible.',
  updated: 'Draft for institutional approval',
  image: 'images/general-overview.jpeg',
  sections: [
    {
      id: 'commitment',
      heading: '1. Our commitment',
      body: [
        DRAFT_NOTE,
        'ISNM is committed to digital accessibility so that prospective students, current students, staff and members of the public can use our website and services with confidence.',
      ],
    },
    {
      id: 'measures',
      heading: '2. Measures we take',
      body: ['Our design and development approach includes:'],
      list: [
        'Keyboard-friendly navigation and clearly visible focus states.',
        'Sufficient colour contrast and readable typography.',
        'Responsive layouts that adapt to phones, tablets and desktop computers.',
        'Reduced-motion support for visitors who prefer less animation.',
        'Semantic structure and labelled form controls.',
      ],
    },
    {
      id: 'limitations',
      heading: '3. Known limitations',
      body: [
        'Some legacy documents, user-uploaded files or third-party content may not fully meet accessibility standards. We work to improve these over time and welcome feedback that helps us prioritise.',
      ],
    },
    {
      id: 'feedback',
      heading: '4. Feedback and assistance',
      body: [
        'If you encounter a barrier, need information in an alternative format, or require assistance using a service, please contact the school using the details on our Contact page so we can help.',
      ],
    },
  ],
};

export const disclaimerDoc: LegalDoc = {
  slug: 'disclaimer',
  eyebrow: 'Legal & Policies',
  title: 'Website Disclaimer',
  summary:
    'Important information about the nature of the content published on the ISNM website.',
  updated: 'Draft for institutional approval',
  image: 'images/students-in-class.jpg',
  sections: [
    {
      id: 'general',
      heading: '1. General information',
      body: [
        DRAFT_NOTE,
        'The content on this website is provided for general information about Iganga School of Nursing and Midwifery, its programmes, admissions and services. It does not replace official correspondence, regulations or formal notices issued by the school.',
      ],
    },
    {
      id: 'accuracy',
      heading: '2. Accuracy and changes',
      body: [
        'We strive to keep information accurate and current. However, programmes, dates, fees, requirements and services may change. Where there is a difference, official institutional communication takes precedence.',
      ],
    },
    {
      id: 'external-links',
      heading: '3. External links',
      body: [
        'This website may link to external websites and services. ISNM is not responsible for the content, policies or availability of third-party sites.',
      ],
    },
    {
      id: 'professional-advice',
      heading: '4. No professional advice',
      body: [
        'Content on this website is not medical, legal or financial advice. For decisions relating to study, health, fees or legal matters, consult the appropriate office or qualified professional.',
      ],
    },
  ],
};

export const faqItems = [
  {
    id: 1,
    question: 'How do I apply to study at ISNM?',
    answer:
      'Use the Apply Now button or visit the Admissions page to review requirements and complete the application form for the programme you are interested in.',
  },
  {
    id: 2,
    question: 'Where can I find programme details and entry requirements?',
    answer:
      'The Programmes page lists our nursing and midwifery pathways with overviews and requirements. If anything is unclear, contact the admissions office before submitting your application.',
  },
  {
    id: 3,
    question: 'How do students access their portal?',
    answer:
      'Select Student Login from the header and sign in with your student credentials to view your profile, results, fees and timetable where these services are enabled for your intake.',
  },
  {
    id: 4,
    question: 'How do staff access the management system?',
    answer:
      'Select Staff Login and sign in with the account issued by the ICT office. Each staff member sees only the modules authorised for their role.',
  },
  {
    id: 5,
    question: 'Can I install the ISNM app on my phone or computer?',
    answer:
      'Yes. Visit the Install page for step-by-step guidance for iPhone, Android, Windows and other desktop browsers. Installation is optional and gives quick, app-like access.',
  },
  {
    id: 6,
    question: 'How do I contact the school?',
    answer:
      'Call 0782 990 403, email iganganursingschool@gmail.com, or use the Contact page. Our offices are ready to help prospective students, current students and partners.',
  },
];
