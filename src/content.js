// All visible copy for the site. Edit text here — sections render from this file.
// Source: docs/spec.md §3 (confirmed by Ankit, Dec 2026).

const content = {
  identity: {
    name: 'Ankit Jaiswal',
    greeting: "Hello! I'm",
    title: 'Team Lead · Technical Lead',
    rotating: ['Solution Architect', 'Enterprise Software Engineer', 'Full-Stack Developer'],
    tagline: "Building software that's scalable, secure, and genuinely useful to the people who use it.",
    experience: '7+ Years',
    location: 'India · Open to Remote Work',
    email: 'anki28.1996@gmail.com',
    linkedin: 'https://www.linkedin.com/in/ankit-jaiswal-tech/',
    github: 'https://github.com/ankitjaiswal28',
    pageTitle: 'Ankit Jaiswal — Team Lead & Solution Architect',
    marquee: ['TEAM LEAD', 'SOLUTION ARCHITECT', 'FULL-STACK DEVELOPER'],
  },

  // Section headings (spec §2–3).
  labels: { why: 'Why work with me', howIWork: 'How I work', whatIDo: 'What I Do', career: 'Career', education: 'Education', industries: 'Industries',
    projects: 'Projects', scroll: 'Scroll',
    notFound: { code: '404', heading: 'This page could not be found.', home: 'Back to home' }, viewCase: 'View case study', backToWork: 'Back to work',
    case: {
      overview: 'Overview', services: 'Services', problem: 'Problem', role: 'My role', stack: 'Stack',
      features: 'Key features', challenges: 'Challenges', challenge: 'Challenge', solution: 'Solution', outcome: 'Outcome',
      prev: 'Previous project', next: 'Next project',
    },
    stack: { heading: 'Tech stack', all: 'All', hint: 'Move your cursor through the logos — click to scatter them.' },
    contact: {
      eyebrow: 'Contact', openTo: 'Open to', or: 'Or reach me directly',
      name: 'Name', email: 'Email', message: 'Message', send: 'Send message', sending: 'Sending…',
      errors: { name: 'Please enter your name.', email: 'Please enter a valid email address.', message: 'Please write a short message.' },
      sent: 'Thanks — your message has been sent.',
      failed: "Your message couldn't be sent from here.",
      direct: 'Email me directly',
      subject: 'Portfolio enquiry',
    },
  },

  why: "I bring together technical leadership, problem-solving, and hands-on development. I don't just manage tasks or write code — I understand business requirements, translate them into practical technical solutions, guide developers, and stay involved throughout delivery. With experience building enterprise applications and complex integrations, I focus on creating software that is scalable, secure, maintainable, and delivers real business value.",

  howIWork: [
    { title: 'Problem-solving', text: "Understand the business need first, then design the simplest architecture that's scalable, secure and maintainable." },
    { title: 'Leadership', text: 'Hands-on lead — I plan, review and mentor, and stay in the code with my team rather than only managing tasks.' },
    { title: 'Learning now', text: 'Scalable system design, cloud technologies and AI-powered solutions.' },
    { title: 'Philosophy', text: '“Build solutions that are scalable, maintainable, secure, and genuinely useful to the people who use them.”' },
  ],

  stats: [
    { value: 7, suffix: '+', label: 'Years Experience' },
    { value: 6, suffix: '', label: 'Enterprise Products' },
    { value: 5, suffix: '', label: 'Industries Served' },
    { value: 5, suffix: '', label: 'Developers Led' },
  ],

  whatIDo: [
    { title: 'Architect', text: 'Microservices and application architecture, technical planning and project estimations.' },
    { title: 'Lead', text: 'Task allocation, code reviews, mentoring developers and coordinating project delivery.' },
    { title: 'Build', text: 'REST APIs, backend services, web and mobile apps, and Microsoft Office integrations.' },
    { title: 'AI & Documents', text: 'OCR, AI-powered classification and data extraction, and chat with documents.' },
  ],

  company: 'Hridayam Soft Solutions Pvt. Ltd.',

  // Spec §3 Education — no CGPA/HSC/SSC; branch only once Ankit confirms it.
  education: {
    degree: 'Bachelor of Engineering (B.E.)',
    years: '2014 – 2018',
    college: 'Lokmanya Tilak College of Engineering, Navi Mumbai',
    university: 'University of Mumbai',
  },

  career: [
    {
      year: '2019',
      role: 'Junior Software Developer',
      text: 'Began my career building PHP applications under senior guidance — turning requirements into working code, debugging, and building a strong development foundation.',
    },
    {
      year: '2020',
      role: 'Senior Software Developer',
      text: 'Owned modules end-to-end in PHP & Laravel — from requirements to delivery — worked directly with the Project Manager and contributed to architecture and technical discussions.',
    },
    {
      year: '2022 – PRESENT',
      role: 'Team Lead – Software Development',
      text: 'Leading a team of developers while remaining actively involved in hands-on development and technical decision-making. Responsible for technical planning, application architecture, task allocation, code reviews, mentoring developers, resolving complex technical issues, and coordinating project delivery. Working on enterprise ECMS/DMS platforms, AI-powered document processing, OCR, SSO integrations, and business applications using PHP, Laravel, Python, FastAPI, React, and Next.js.',
    },
  ],

  industries: [
    { title: 'Healthcare', text: 'Employee onboarding, consent management, and document management systems.', icon: 'health' },
    { title: 'Insurance', text: 'Enterprise content management, document workflows, and secure SSO integrations.', icon: 'shield' },
    { title: 'Manufacturing & FMCG', text: 'Business applications, asset management, and operational workflow solutions.', icon: 'factory' },
    { title: 'Government & Public Sector', text: 'Enterprise document management and identity integration solutions.', icon: 'gov' },
    { title: 'HR & Enterprise Operations', text: 'HR management, employee onboarding, workflow automation, and document processing.', icon: 'people' },
  ],

  // Labels inside the case-study signature animations (spec §3 + project overviews).
  anims: {
    ecm: {
      monolith: 'Monolith', micro: 'Microservices', gateway: 'Kong API Gateway', queue: 'RabbitMQ',
      query: 'employees with salary ≥ 50,000', filter: 'salary ≥ 50,000', search: 'Search',
      steps: ['Filters', 'Permission check', 'Results'], target: '~2 s target',
    },
    fams: { steps: ['Register', 'Tag (QR / RFID)', 'Transfer', 'Audit', 'Retire'], finder: 'Asset Finder' },
    vms: {
      steps: ['Scan site QR', 'Fill form', 'Choose host', 'Host approves', 'Visitor QR', 'Desk scan', 'Checked in'],
      channels: ['Teams', 'SMS', 'Email'],
    },
    syncvault: { client: 'Windows client', drive: 'Virtual drive' },
    onboarding: { steps: ['Sign in with SSO', 'Fill forms', 'Upload documents', 'Give consent', 'Onboarding complete'] },
    addins: { apps: ['Word', 'Excel', 'PowerPoint'], vault: 'DMS', steps: ['Check out', 'Edit', 'Save as new version', 'Check in'] },
  },

  projects: [
    {
      id: 'ecm',
      anim: 'ecm',
      title: 'Enterprise Content Management (ECM)',
      short: 'Microservices document platform with OCR, AI and intelligent search',
      badge: 'Architected & Led',
      overview: 'An enterprise Document and Content Management platform that helps organizations securely store, manage, organize, search, and process documents along with their metadata. It began as a monolith and evolved into a microservices architecture with dedicated services for application management, authentication, authorization, file uploads, OCR, AI-powered document processing, and search.',
      services: [
        { name: 'Application Service', text: 'Core business logic, tenant registration, document objects and metadata configuration.' },
        { name: 'Authentication Service', text: 'User authentication and identity verification.' },
        { name: 'Authorization Service', text: 'Permissions and access rights — users perform only authorized actions.' },
        { name: 'Upload Service', text: 'Document and file uploads.' },
        { name: 'OCR Service', text: 'Extracts text and information from uploaded documents.' },
        { name: 'AI Service', text: 'Chat with documents, object training, classification and document understanding.' },
        { name: 'Search Service', text: 'Indexes large volumes of metadata in Elasticsearch for fast retrieval.' },
      ],
      problem: 'Organizations manage large volumes of documents that are scattered across locations and systems, slow to find, manually classified, hard to secure, and time-consuming to process — across multiple departments and tenants. They needed a centralized, secure and scalable platform for the entire document lifecycle.',
      role: [
        'Designed the overall microservices architecture and how services communicate.',
        'Built the base structure and skeleton for every service, establishing reusable patterns and standards.',
        'Created a common foundation so developers can independently build and extend services.',
        'Took part in technical planning and requirement discussions with stakeholders.',
        'Managed the team — assigned tasks, guided developers and monitored implementation.',
        'Provided architectural guidance and kept services consistent.',
      ],
      stack: ['Python', 'FastAPI', 'REST APIs', 'React', 'Next.js', 'MySQL', 'Elasticsearch', 'RabbitMQ', 'OpenAI APIs', 'Tesseract OCR', 'SAML', 'OAuth 2.0', 'Microsoft Entra ID', 'Kong API Gateway', 'S3-compatible storage', 'Apache', 'Nginx'],
      features: [
        'Multi-tenant architecture with tenant isolation',
        'Dynamic document objects & metadata configuration',
        'Role-based access control',
        'Document upload & management',
        'OCR & intelligent data extraction',
        'AI-powered document classification',
        'Chat with document',
        'Advanced search with Elasticsearch',
      ],
      challenges: [
        {
          title: 'High-performance intelligent search',
          challenge: 'Millions of document records with rich metadata — and users search by business meaning, e.g. “employees with a salary of 50,000 or more”, not exact keywords, while results must respect their access permissions.',
          solution: 'Designed an Elasticsearch-based search that indexes metadata, interprets business-oriented conditions into metadata filters, and applies the user’s document access scope.',
          outcome: 'Fast retrieval across millions of records, designed for a ~2 second response target.',
        },
        {
          title: 'Coordination across microservices',
          challenge: 'Independent services for auth, authorization, application logic, uploads, OCR, AI and search had to communicate and keep data consistent.',
          solution: 'REST for service-to-service calls and RabbitMQ for asynchronous processing, with common service structures and communication patterns.',
          outcome: 'A modular, extensible platform where services are built and maintained independently.',
        },
        {
          title: 'Consistent authorization + intelligent processing',
          challenge: 'Users must only reach permitted documents and operations even across services, while classification and extraction handle many document types.',
          solution: 'Centralized authentication and authorization responsibilities, with OCR and AI processing integrated to extract, understand and classify content.',
          outcome: 'A secure foundation for document access and AI-powered processing across the platform.',
        },
      ],
    },
    {
      id: 'fams',
      anim: 'fams',
      title: 'Fixed Asset Management System (FAMS)',
      short: 'Asset lifecycle with QR & RFID audits and a mobile app',
      badge: 'Architected & Led',
      overview: 'A Fixed Asset Management System that tracks assets through their entire lifecycle — registration and QR/RFID tagging, location transfers, physical audits and retirement — with tenant management, categorization, document management, role-based access and a mobile app.',
      problem: 'Organizations struggle to keep accurate records of physical assets spread across locations — audits are manual and slow, warranty and insurance documents get lost, and there is little visibility or control over where assets are and what state they are in.',
      role: [
        'Designed the overall application architecture.',
        'Worked with stakeholders to translate business requirements into technical solutions.',
        'Led and guided the development team throughout the project.',
        'Planned the application structure, modules and development approach.',
        'Coordinated and guided the team building both the web and mobile applications.',
        'Owned technical direction to keep delivery aligned with business requirements.',
      ],
      stack: ['PHP', 'Laravel', 'REST APIs', 'Next.js', 'React Native', 'MySQL', 'qrcode', 'Zebra RFID (Zebra 240)'],
      features: [
        'Multi-tenant management',
        'Asset registration with unique QR codes',
        'Configurable classes, categories & subcategories',
        'Asset transfer between locations',
        'Asset retirement',
        'QR code & RFID physical audits',
        'Asset documents — warranty, insurance, invoices',
        'Alerts & notifications',
        'Mobile application',
        'Role-based access control',
      ],
      challenges: [
        {
          title: 'RFID reader ↔ mobile app',
          challenge: 'Integrating the Zebra RFID reader with the React Native app for audits — handling many tag reads at once, avoiding duplicate entries and reliably identifying assets.',
          solution: 'Integrated the reader with the app and built a scanning workflow that processes tag reads and maps them to the correct asset records.',
        },
        {
          title: 'Asset Finder',
          challenge: 'Helping users physically locate one specific asset instead of searching records manually.',
          solution: 'An asset-finder workflow that uses RFID tag detection to identify the target asset and guide the user to it through the mobile app.',
        },
      ],
    },
    {
      id: 'vms',
      anim: 'vms',
      title: 'Visitor Management System (VMS)',
      short: 'QR check-in with host approvals over Teams, SMS & email',
      badge: 'Architected & Led',
      overview: 'A multi-tenant Visitor Management System for multiple organizations and sites. Admins configure sites (located with Google Maps) and custom visitor forms per category and location. Visitors scan the site QR, fill the form and choose their host; the host approves via Microsoft Teams, SMS or email; a visitor QR is generated and scanned at the desk for check-in. Supports contract visitors with reusable QR codes until expiry, and advance invitations.',
      problem: 'Paper registers and manual reception processes are slow, insecure and impossible to audit — hosts are not notified in time, there is no reliable record of who is on site, and every site and visitor type needs different information.',
      role: [
        'Designed the application architecture and technical structure.',
        'Translated visitor-management requirements into application modules with stakeholders.',
        'Led and guided the development team.',
        'Planned and built key modules — dynamic forms, QR registration and check-in, host approvals.',
        'Worked on integrations with Google Maps, Microsoft Teams, SMS and email.',
        'Guided the team on technical decisions and delivery.',
      ],
      stack: ['PHP', 'Laravel REST APIs', 'Next.js', 'MySQL', 'qrcode', 'Google Maps API', 'Microsoft Graph API', 'SMTP', 'SMS gateways'],
      features: [
        'Multi-tenant, multi-site setup with Google Maps',
        'Custom visitor forms per category & site',
        'Site QR self-registration',
        'Host approvals via Teams, SMS & email',
        'Visitor QR check-in at reception',
        'Contract visitors with reusable, expiring QR',
        'Advance visitor invitations',
      ],
      challenges: [
        {
          title: 'Dynamic forms',
          challenge: 'Admins build different forms per visitor category and site, so the system must store and validate data of any shape.',
          solution: 'Form schemas stored as JSON per site and category, answers saved as JSON, and validation generated from the schema.',
        },
        {
          title: 'Different SMS providers per client',
          challenge: 'Each client uses its own SMS provider.',
          solution: 'A common SMS interface with one adapter per provider, selected from each tenant’s settings.',
        },
        {
          title: 'Reusable contract-visitor QR codes',
          challenge: 'Contract visitors need one QR for repeated visits that must stop working on expiry and cannot be misused.',
          solution: 'Unique tokens with an expiry date, validated at the desk and revocable at any time.',
        },
      ],
    },
    {
      id: 'syncvault',
      anim: 'syncvault',
      title: 'SyncVault',
      short: 'Windows desktop sync client with virtual drive & licensing',
      badge: 'Designed & Built · AI-assisted development',
      overview: 'A Windows desktop sync client and admin console that connects users’ computers to their organization’s document platforms. It installs as a licensed desktop app, mounts a virtual drive in File Explorer, and keeps files in sync in the background from the system tray.',
      problem: 'Users had to upload and download documents manually through web portals, and organizations needed desktop-level access to their document systems with control over which devices and users can connect.',
      role: [
        'Designed and built the desktop client, backend and admin console.',
        'Used AI pair-programming (Claude) to accelerate development and documentation.',
      ],
      stack: ['Python', 'FastAPI', 'WebSockets', 'Windows Service (NSSM)', 'SSL', 'Windows desktop client & installer'],
      features: [
        'Admin console — users, apps, licences, live clients',
        'App registry for multiple document applications',
        'Device-bound licence keys — temporary or permanent',
        'Licensed installer with device validation',
        'Two-way sync folders (Upload-Files / View-Files)',
        'Virtual drive in File Explorer with storage quota',
        'Background sync from the system tray',
      ],
      challenges: [
        {
          title: 'Device-bound licensing',
          challenge: 'Licences must not be shared between machines.',
          solution: 'Each licence is bound to the machine’s device ID and validated during installation; admins can disable or revoke at any time.',
        },
        {
          title: 'Real-time sync',
          challenge: 'Changes must reach connected desktops quickly while the client runs quietly in the background.',
          solution: 'WebSocket connections push updates to connected clients, with background sync from the system tray.',
        },
        {
          title: 'Native Windows integration',
          challenge: 'The client had to feel like part of Windows.',
          solution: 'Backend runs as an SSL-enabled Windows service, and synced storage is mounted as a virtual drive that behaves like a local disk.',
        },
      ],
    },
    {
      id: 'onboarding',
      anim: 'onboarding',
      title: 'Employee Onboarding Tool',
      short: 'Digital onboarding with SSO, document collection & consent',
      badge: 'Built, then Led',
      overview: 'A digital employee onboarding platform where new joiners sign in with single sign-on, fill their forms, upload documents and give consent — integrating securely with the client’s identity system and embeddable in the client’s own portal.',
      problem: 'HR teams relied on paper forms, emailed documents and manual follow-ups — onboarding was slow, error-prone and hard to track, with no secure, auditable record of employee consent.',
      role: [
        'Developed the application hands-on in the early phase.',
        'Took over as lead — guiding the team, planning and delivering enhancements.',
      ],
      stack: ['PHP', 'Laravel', 'MySQL', 'SAML 2.0 (Service Provider)', 'Enterprise IdP integration', 'Embeddable integration'],
      features: [
        'SSO sign-in through the client’s identity provider',
        'Onboarding forms',
        'Secure document upload',
        'Digital consent capture',
        'Embeddable in client portals',
      ],
      challenges: [
        {
          title: 'SAML SSO with an enterprise IdP',
          challenge: 'New joiners had to sign in with the client’s own corporate identity provider.',
          solution: 'Implemented the app as a SAML Service Provider — metadata and certificate exchange, and mapping identity attributes to employee records.',
        },
        {
          title: 'Secure document collection',
          challenge: 'Sensitive personal documents must be protected.',
          solution: 'Validated uploads with storage access restricted to authorized HR users.',
        },
        {
          title: 'Auditable consent',
          challenge: 'Consent must stand up to compliance review.',
          solution: 'Recorded who consented, to what, and when, as a tamper-evident record.',
        },
      ],
    },
    {
      id: 'addins',
      anim: 'addins',
      title: 'Microsoft Office Add-ins',
      short: 'Word, Excel & PowerPoint connected to the document platform',
      badge: 'Designed & Built',
      overview: 'Custom Microsoft Office Add-ins for Word, Excel and PowerPoint that connect Office directly to the enterprise document platform — open, edit, check in and check out documents without leaving Office.',
      problem: 'Users downloaded files from the DMS, edited them locally and re-uploaded them manually — causing version conflicts, duplicate copies and lost changes.',
      role: ['Designed and built the add-ins end to end.'],
      stack: ['Office.js', 'manifest.xml', 'Next.js', 'React', 'REST APIs'],
      features: [
        'Browse and open platform documents inside Office',
        'Check-in / check-out',
        'Save back as a new version',
        'Document locking to prevent conflicts',
        'SSO sign-in',
      ],
      challenges: [
        {
          title: 'Check-in / check-out & locking',
          challenge: 'Document state had to stay consistent between Office and the platform.',
          solution: 'Check-out locks the document on the platform; check-in uploads a new version and releases the lock.',
        },
        {
          title: 'Authentication inside Office',
          challenge: 'Signing users in securely from the add-in task pane.',
          solution: 'SSO-based sign-in flow adapted to the Office add-in environment.',
        },
        {
          title: 'Cross-app & cross-platform quirks',
          challenge: 'Word, Excel and PowerPoint APIs — and desktop vs web Office — behave differently.',
          solution: 'A shared add-in core with per-application handling.',
        },
      ],
    },
  ],

  stack: {
    balls: ['PHP', 'Laravel', 'Python', 'FastAPI', 'JavaScript', 'React', 'Next.js', 'React Native', 'MySQL', 'PostgreSQL', 'Elasticsearch', 'RabbitMQ', 'OpenAI', 'Linux', 'Nginx', 'Git'],
    groups: [
      { name: 'Backend', items: ['PHP', 'Laravel', 'Python', 'FastAPI', 'REST APIs', 'Microservices'] },
      { name: 'Frontend', items: ['JavaScript', 'React', 'Next.js'] },
      { name: 'Mobile', items: ['React Native'] },
      { name: 'Database & Search', items: ['MySQL', 'PostgreSQL', 'Elasticsearch'] },
      { name: 'Messaging & Queues', items: ['RabbitMQ'] },
      { name: 'AI & Document Processing', items: ['OpenAI APIs', 'Tesseract OCR', 'Surya OCR', 'AI-Powered Document Processing', 'Data Extraction', 'Prompt Engineering'] },
      { name: 'Authentication & Integrations', items: ['SSO', 'SAML', 'OAuth 2.0', 'Microsoft Entra ID', 'Microsoft Graph API', 'Microsoft Office Add-ins'] },
      { name: 'DevOps & Infrastructure', items: ['Git', 'Apache', 'Nginx', 'Linux', 'Windows Server', 'ELK Stack'] },
      { name: 'Development Tools', items: ['Postman', 'GitHub', 'Visual Studio Code'] },
    ],
  },

  // Spec §3 Download Resume. Replace public/resume/Ankit_Jaiswal_Resume.pdf to update (keep the name).
  resume: {
    heading: 'Want the full picture?',
    sub: 'My resume — 7+ years of enterprise software, in two pages.',
    href: '/resume/Ankit_Jaiswal_Resume.pdf',
    fileName: 'Ankit_Jaiswal_Resume.pdf',
    meta: 'PDF · 2 pages · Updated Dec 2026',
    download: 'Download Resume (PDF)',
    view: 'View online',
    railLabel: 'Download resume (PDF)',
  },

  contact: {
    heading: "Have an enterprise or AI project in mind? Let's talk.",
    openTo: ['Solution Architect', 'Senior Technical Lead', 'Consulting', 'Remote'],
    footer: 'Designed & developed by Ankit Jaiswal · © 2026',
  },
};

export default content;
