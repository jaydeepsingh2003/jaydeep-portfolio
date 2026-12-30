// The first four projects form the featured collection. Each entry appears once.
// Only include a demo URL when the public deployment matches this project.
export const projects = [
  {
    id: 'kenova', name: 'Kenova (K-NET)', mark: 'Kenova', category: 'Full stack',
    image: 'kenova', demo: 'https://kenova.net',
    tagline: 'Student services portal',
    summary: 'Students can manage documents, explore scholarships, and apply for loans from one mobile-friendly portal.',
    detail: 'I split the services into Django modules backed by a normalized MySQL database. The admin console gives staff and administrators different permissions, while applicants can access their services and AI assistance from a phone.',
    stack: ['Python', 'Django', 'MySQL', 'Bootstrap', 'JavaScript']
  },
  {
    id: 'cinevexia', name: 'Cinevexia', category: 'AI',
    repo: 'cinevexia', image: 'cinema', tagline: 'Movie discovery by mood and taste',
    summary: 'A film discovery app that lets viewers describe what they feel like watching, even when they have no title in mind.',
    detail: 'The search and recommendation flows use Google Genkit to interpret natural language, mood, and language preferences. A Next.js interface brings together personalized picks, viewing history, and film trivia.',
    stack: ['Next.js', 'TypeScript', 'Firebase', 'Genkit']
  },
  {
    id: 'careerflow', name: 'CareerFlow', category: 'AI',
    repo: 'CareerFlow', demo: 'https://career-flow-five.vercel.app',
    tagline: 'Job matching and interview preparation',
    summary: 'A job search tool that compares a résumé with a role and identifies which skills to highlight or practice.',
    detail: 'The platform connects résumé scoring, job matching, and interview practice. Separate NestJS services handle the analysis and job data, with Prisma managing records across the application.',
    stack: ['TypeScript', 'Next.js', 'NestJS', 'Prisma', 'Gemini']
  },
  {
    id: 'wanderlust', name: 'Wanderlust', category: 'Full stack',
    image: 'wanderlust', tagline: 'Property search and booking',
    summary: 'Travelers can filter properties, check dates, and book a stay. Hosts manage their listings from a separate dashboard.',
    detail: 'I built the search, availability, and checkout routes with Express and modeled properties, users, and reservations in MySQL. The host dashboard uses server-side rendering and validates listing details before saving them.',
    stack: ['Node.js', 'Express.js', 'MySQL', 'JavaScript']
  },
  {
    id: 'samsung', name: 'Galaxy S25 Ultra', category: 'Websites',
    repo: '3D-Samsung', image: 'samsung', tagline: 'Scroll-controlled 3D product concept',
    summary: 'An interactive product page that follows the Galaxy S25 Ultra from its outer design to its camera, processor, S Pen, and AI features.',
    detail: 'Scrolling moves through five image sequences. Each section maps scroll position to a frame number, drawing the result to a canvas and crossfading into the next feature.',
    stack: ['Next.js', 'TypeScript', 'Framer Motion', 'Canvas', 'Lenis']
  },
  {
    id: 'restaurant', name: 'Balle Balle', category: 'Websites',
    repo: 'Resturant-Website', image: 'restaurant', tagline: 'Digital menu and restaurant reservations',
    summary: 'An online home for a family-run vegetarian Punjabi restaurant in Gadag-Betageri.',
    detail: 'The menu connects individual dish pages to a cart and ordering flow. Visitors can also explore the restaurant’s story, browse offers, find locations, and request a table.',
    stack: ['Next.js', 'TypeScript', 'GSAP', 'React']
  },
  {
    id: 'resumepro', name: 'AI Resume Pro', category: 'AI',
    repo: 'AIResumePro', tagline: 'Résumé editor and PDF builder',
    summary: 'A résumé builder that lets applicants change templates without retyping their work history.',
    detail: 'The editor keeps content separate from layout, so users can adjust typography, spacing, and color while previewing their résumé. It includes job-specific suggestions and a PDF export flow.',
    stack: ['TypeScript', 'Next.js', 'React PDF', 'Tailwind CSS']
  },
  {
    id: 'kodbank', name: 'Kodbank', category: 'Full stack',
    repo: 'kodbank', tagline: 'Simulated banking and virtual cards',
    summary: 'A banking simulator for exploring transfers, virtual cards, and transaction history without moving real money.',
    detail: 'The React dashboard reads account activity from an Express API. SQLite transactions keep both sides of a simulated transfer in sync, and a transaction log makes the balance changes easy to follow.',
    stack: ['React', 'Node.js', 'Express.js', 'SQLite', 'Sequelize']
  },
  {
    id: 'mealmate', name: 'MealMate', category: 'Full stack',
    repo: 'MealMate', image: 'mealmate', tagline: 'Food ordering and delivery tracking',
    summary: 'Customers browse restaurants, build a cart, try a test checkout, and follow their order from one Django app.',
    detail: 'The administration screens cover restaurants, menus, and incoming orders. Razorpay’s test flow lets the entire checkout be exercised without charging a customer.',
    stack: ['Python', 'Django', 'SQLite', 'JavaScript', 'Razorpay']
  },
  {
    id: 'lms', name: 'Learning Management System', mark: 'LMS', category: 'AI',
    repo: 'LMS', tagline: 'Video courses and an AI study assistant',
    summary: 'A learning platform that pairs subject-based video lessons with an AI tutor.',
    detail: 'The Next.js lesson interface connects to an Express backend. Course management, student sign-in, AI assistance, and certificates each have their own service, with Prisma and MySQL handling the data.',
    stack: ['Next.js', 'Node.js', 'Prisma', 'MySQL']
  },
  {
    id: 'aquarius', name: 'Aquarius Home Health Care', mark: 'Aquarius', category: 'Websites',
    repo: 'Aquarius-Home-Health-Care-', demo: 'https://aquarius-home-health-care.vercel.app',
    image: 'aquarius', tagline: 'Home care assessment and staffing requests',
    summary: 'Families can explore care at home, while healthcare facilities have a separate path for urgent staffing requests.',
    detail: 'The site brings together a step-by-step care assessment, consultation requests, regional service information, and a careers flow. A mobile navigation bar keeps the contact options within reach.',
    stack: ['React', 'JavaScript', 'Vite', 'Nodemailer']
  },
  {
    id: 'erp', name: 'College ERP', category: 'Full stack',
    repo: 'ERP-', tagline: 'Academic administration and scheduling',
    summary: 'A campus management project covering admissions, attendance, course planning, and assessment.',
    detail: 'The project connects college administration screens with Genkit workflows for detecting schedule conflicts, identifying unusual attendance patterns, and drafting assessment questions.',
    stack: ['Next.js', 'TypeScript', 'Firebase', 'Genkit']
  },
  {
    id: 'aims', name: 'AIMS Healthcare College', mark: 'AIMS', category: 'Websites',
    repo: 'AIMS', image: 'aims', tagline: 'Healthcare program and admissions guide',
    summary: 'A college website that helps prospective healthcare students compare programs and plan an application.',
    detail: 'Reusable program, schedule, and career path components give each course a consistent structure. The admissions guide and application form help applicants check requirements before submitting their details.',
    stack: ['React', 'TypeScript', 'Vite', 'Zod']
  },
  {
    id: 'fees', name: 'Fee Management System', mark: 'Campus Fees', category: 'Full stack',
    repo: 'Fee-Management-System', image: 'fees', tagline: 'College payments and audit reporting',
    summary: 'A Django platform for issuing fee notices, recording payments, and reconciling student accounts across colleges.',
    detail: 'Staff can define fees by course and batch, generate payment slips, and follow each transaction through an audit log. The reporting tools produce spreadsheets and PDF receipts.',
    stack: ['Python', 'Django REST Framework', 'MySQL', 'Razorpay']
  },
  {
    id: 'invitation', name: 'Shubh Vivah', category: 'Websites',
    repo: 'wedding-invitation', demo: 'https://wedding-invitation-psi-roan.vercel.app',
    image: 'invite', tagline: 'Interactive wedding invitation',
    summary: 'A wedding invitation that opens like a keepsake book, with illustrated pages for the celebrations.',
    detail: 'The invitation uses page turns and touch interactions to lead guests through the events. It runs as a standalone HTML experience that guests can open directly from a link.',
    stack: ['HTML', 'CSS', 'JavaScript']
  },
  {
    id: 'hackfinity', name: 'HackFinity 2025', mark: 'HackFinity', category: 'Websites',
    repo: 'Hackfinity-2025', tagline: 'National hackathon registration site',
    summary: 'An event page for a 24-hour national hackathon at Tontadarya College of Engineering.',
    detail: 'The page brought the registration deadline, challenge tracks, prizes, accommodation information, and sign-up link into one place for teams planning their visit.',
    stack: ['HTML', 'CSS', 'JavaScript']
  },
  {
    id: 'nuage', name: 'Nu-Age Health Care', mark: 'Nu-Age', category: 'Websites',
    repo: 'Nu-Age-Health-Care', demo: 'https://nu-age-health-care.vercel.app',
    image: 'nuage', tagline: 'Clinical staffing and recruitment',
    summary: 'A recruitment and staffing site for healthcare facilities and professionals in Ontario.',
    detail: 'The site organizes services by facility and clinical role. Separate routes for employers and candidates lead to staffing inquiries and career applications, with form validation and accessible mobile navigation.',
    stack: ['React', 'JavaScript', 'React Hook Form', 'Zod']
  },
  {
    id: 'portfolio', name: '3D Portfolio', category: 'Websites',
    repo: 'Portfolio', tagline: 'An earlier interactive portfolio',
    summary: 'An earlier version of my personal site that explored how 3D objects could help tell the story of my work.',
    detail: 'React Three Fiber renders the 3D scenes and a star field, while a vertical timeline organizes education and experience. The project combines these scenes with animated cards and a contact form.',
    stack: ['React', 'Three.js', 'React Three Fiber', 'Framer Motion']
  },
  {
    id: 'venues', name: 'College Venue Booking', mark: 'Venue Booking', category: 'Full stack',
    repo: 'venues.php', image: 'venues', tagline: 'Event spaces and approval workflows',
    summary: 'A college booking system where event organizers can check rooms and reserve a date and time.',
    detail: 'The system routes requests to the principal and venue coordinator for approval. Confirmed slots become unavailable to other organizers so two departments cannot reserve the same venue at once.',
    stack: ['PHP', 'MySQL', 'Bootstrap', 'JavaScript']
  }
]
