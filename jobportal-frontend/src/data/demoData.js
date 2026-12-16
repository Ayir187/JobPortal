// Demonstration dataset strictly aligned with the 14 MySQL tables & 3 views of `jobportal`

export const DEMO_CATEGORIES = [
  {
    category_id: 1,
    category_name: 'Software Development',
    description: 'Full-stack architecture, distributed systems, frontend craft, and mobile engineering.',
    open_roles: 412,
  },
  {
    category_id: 2,
    category_name: 'Data Science',
    description: 'Applied machine learning, decision analytics, NLP pipelines, and quantitative modeling.',
    open_roles: 238,
  },
  {
    category_id: 3,
    category_name: 'Cloud Computing',
    description: 'Kubernetes orchestration, multi-region SRE, infrastructure as code, and FinOps.',
    open_roles: 194,
  },
  {
    category_id: 4,
    category_name: 'Design',
    description: 'Product design systems, editorial UX, design research, and brand typography.',
    open_roles: 165,
  },
  {
    category_id: 5,
    category_name: 'Cybersecurity',
    description: 'Zero-trust architecture, cloud threat intelligence, AppSec, and compliance engineering.',
    open_roles: 191,
  },
];

export const DEMO_COMPANIES = [
  {
    company_id: 1,
    company_name: 'Nexa Technologies',
    email: 'talent@nexatech.in',
    phone: '+91 80 4120 8890',
    website: 'https://nexatech.in',
    industry: 'Enterprise SaaS & Distributed Systems',
    company_size: '500–1,000 employees',
    address: 'Indiranagar 100ft Road, Bengaluru, Karnataka',
    company_description:
      'Nexa Technologies builds resilient workflow infrastructure for high-volume financial and commerce teams across Asia and Europe.',
    monogram: 'NT',
  },
  {
    company_id: 2,
    company_name: 'BluePeak Analytics',
    email: 'careers@bluepeak.io',
    phone: '+91 22 6814 3300',
    website: 'https://bluepeak.io',
    industry: 'Applied AI & Decision Intelligence',
    company_size: '200–500 employees',
    address: 'Bandra Kurla Complex, Mumbai, Maharashtra',
    company_description:
      'BluePeak Analytics turns multi-terabyte operational telemetry into predictive clarity for supply chains and retail leaders.',
    monogram: 'BP',
  },
  {
    company_id: 3,
    company_name: 'CloudBridge Systems',
    email: 'people@cloudbridge.dev',
    phone: '+91 40 2980 4512',
    website: 'https://cloudbridge.dev',
    industry: 'Cloud Infrastructure & Security',
    company_size: '200–500 employees',
    address: 'HITEC City, Hyderabad, Telangana',
    company_description:
      'CloudBridge Systems engineers zero-downtime Kubernetes control planes and automated compliance guardrails for regulated enterprises.',
    monogram: 'CB',
  },
  {
    company_id: 4,
    company_name: 'PixelForge Studio',
    email: 'studio@pixelforge.design',
    phone: '+91 11 4059 7721',
    website: 'https://pixelforge.design',
    industry: 'Digital Product & Brand Design',
    company_size: '50–200 employees',
    address: 'Mehrauli Design District, New Delhi',
    company_description:
      'PixelForge Studio crafts flagship digital products, editorial design systems, and tactile interactive web experiences.',
    monogram: 'PF',
  },
  {
    company_id: 5,
    company_name: 'GreenGrid Solutions',
    email: 'hiring@greengrid.co.in',
    phone: '+91 20 6722 9010',
    website: 'https://greengrid.co.in',
    industry: 'CleanTech & Energy Telemetry',
    company_size: '200–500 employees',
    address: 'Baner Road, Pune, Maharashtra',
    company_description:
      'GreenGrid Solutions optimizes renewable microgrids and industrial energy storage using real-time edge intelligence.',
    monogram: 'GG',
  },
];

export const DEMO_USERS = [
  {
    user_id: 1,
    username: 'aarav_mehta',
    email: 'aarav.mehta@example.com',
    phone: '+91 98204 51120',
    role: 'job_seeker',
    first_name: 'Aarav',
    last_name: 'Mehta',
    is_active: true,
    created_at: '2026-01-12T09:30:00Z',
  },
  {
    user_id: 2,
    username: 'ananya_kapoor',
    email: 'ananya@nexatech.in',
    phone: '+91 98450 22319',
    role: 'recruiter',
    first_name: 'Ananya',
    last_name: 'Kapoor',
    is_active: true,
    created_at: '2025-11-04T11:15:00Z',
  },
];

export const DEMO_JOB_SEEKERS = [
  {
    seeker_id: 1,
    user_id: 1,
    first_name: 'Aarav',
    last_name: 'Mehta',
    email: 'aarav.mehta@example.com',
    phone: '+91 98204 51120',
    date_of_birth: '1997-08-19',
    gender: 'Male',
    address: 'Koramangala 4th Block, Bengaluru, Karnataka',
    experience_years: 5,
    qualification: 'B.Tech in Computer Science, NIT Surathkal',
    headline: 'Senior Full-Stack & Design Systems Engineer',
    profile_visibility: 'public',
  },
  {
    seeker_id: 2,
    user_id: 102,
    first_name: 'Meera',
    last_name: 'Subramanian',
    email: 'meera.subramanian@example.com',
    phone: '+91 97909 44110',
    date_of_birth: '1996-03-11',
    gender: 'Female',
    address: 'Adyar, Chennai, Tamil Nadu',
    experience_years: 6,
    qualification: 'M.S. in Data Science, IIIT Hyderabad',
    headline: 'Lead Machine Learning & Forecasting Scientist',
    profile_visibility: 'public',
  },
  {
    seeker_id: 3,
    user_id: 103,
    first_name: 'Kabir',
    last_name: 'Deshmukh',
    email: 'kabir.deshmukh@example.com',
    phone: '+91 98231 66021',
    date_of_birth: '1995-11-27',
    gender: 'Male',
    address: 'Kothrud, Pune, Maharashtra',
    experience_years: 7,
    qualification: 'B.E. Information Technology, COEP Pune',
    headline: 'Principal Cloud & Kubernetes Security Architect',
    profile_visibility: 'public',
  },
  {
    seeker_id: 4,
    user_id: 104,
    first_name: 'Sana',
    last_name: 'Qureshi',
    email: 'sana.qureshi@example.com',
    phone: '+91 98112 73094',
    date_of_birth: '1998-05-04',
    gender: 'Female',
    address: 'Hauz Khas, New Delhi',
    experience_years: 4,
    qualification: 'B.Des Communication Design, NID Ahmedabad',
    headline: 'Staff Product Designer — Editorial & SaaS Systems',
    profile_visibility: 'public',
  },
];

export const DEMO_RECRUITERS = [
  {
    recruiter_id: 1,
    user_id: 2,
    company_id: 1,
    first_name: 'Ananya',
    last_name: 'Kapoor',
    email: 'ananya@nexatech.in',
    designation: 'Head of Talent & Engineering Hiring',
    experience_years: 8,
    linkedin_profile: 'https://linkedin.com/in/ananya-kapoor-talent',
    hiring_specialization: 'Staff Engineering, Cloud Architecture & Product Design',
  },
];

export const DEMO_RESUMES = [
  {
    resume_id: 1,
    seeker_id: 1,
    resume_title: 'Aarav Mehta — Senior Full-Stack Engineer (2026)',
    file_path: '/uploads/resumes/aarav_mehta_fullstack_2026.pdf',
    summary:
      '5+ years architecting React, Node.js, and MySQL 8 platforms handling 40M+ monthly requests with sub-50ms p95 API latency.',
    experience:
      'Senior Software Engineer at FinLedger (2023–Present) • Software Engineer II at CartScale (2021–2023)',
    education: 'B.Tech Computer Science, NIT Surathkal (CGPA 9.1/10)',
    is_default: true,
    uploaded_at: '2026-11-18T10:20:00Z',
  },
  {
    resume_id: 2,
    seeker_id: 1,
    resume_title: 'Aarav Mehta — Frontend & Design Systems Lead',
    file_path: '/uploads/resumes/aarav_mehta_frontend_lead.pdf',
    summary:
      'Focused on accessible component libraries, WCAG AA design tokens, Vite performance optimization, and editorial interfaces.',
    experience:
      'Lead UI Architect (Platform Team) at FinLedger (2024–Present) • Frontend Engineer at CartScale (2021–2023)',
    education: 'B.Tech Computer Science, NIT Surathkal',
    is_default: false,
    uploaded_at: '2026-10-05T14:00:00Z',
  },
  {
    resume_id: 3,
    seeker_id: 2,
    resume_title: 'Meera Subramanian — Lead ML Scientist',
    file_path: '/uploads/resumes/meera_subramanian_ml.pdf',
    summary:
      'Productionized time-series demand forecasting and LLM evaluation pipelines across 120M+ retail SKUs.',
    experience: 'Senior Data Scientist at RetailMind (2022–Present)',
    education: 'M.S. Data Science, IIIT Hyderabad',
    is_default: true,
    uploaded_at: '2026-11-10T09:00:00Z',
  },
  {
    resume_id: 4,
    seeker_id: 3,
    resume_title: 'Kabir Deshmukh — Principal Cloud Security Architect',
    file_path: '/uploads/resumes/kabir_deshmukh_cloudsec.pdf',
    summary:
      'Multi-cloud Kubernetes hardening, SOC2 Type II automation, and eBPF runtime threat detection.',
    experience: 'Staff Infrastructure Security Engineer at VaultNet (2021–Present)',
    education: 'B.E. IT, COEP Pune',
    is_default: true,
    uploaded_at: '2026-11-22T12:40:00Z',
  },
  {
    resume_id: 5,
    seeker_id: 4,
    resume_title: 'Sana Qureshi — Staff Product Designer',
    file_path: '/uploads/resumes/sana_qureshi_design.pdf',
    summary:
      'Editorial typography, multi-brand token architectures, and tactile enterprise workflow design.',
    experience: 'Senior Product Designer at CraftFlow (2022–Present)',
    education: 'B.Des Communication Design, NID Ahmedabad',
    is_default: true,
    uploaded_at: '2026-11-29T16:15:00Z',
  },
];

export const DEMO_CANDIDATE_SKILLS = [
  {
    skill_id: 1,
    seeker_id: 1,
    skill_name: 'React & JavaScript (ES2024)',
    proficiency_level: 'Expert',
    years_experience: 5,
    certification: 'Meta Frontend Architect Specialization',
    last_used: '2026-12-01',
    verified: true,
  },
  {
    skill_id: 2,
    seeker_id: 1,
    skill_name: 'Node.js & Express REST APIs',
    proficiency_level: 'Advanced',
    years_experience: 4,
    certification: 'OpenJS Node.js Application Developer',
    last_used: '2026-12-01',
    verified: true,
  },
  {
    skill_id: 3,
    seeker_id: 1,
    skill_name: 'MySQL 8 & Query Optimization',
    proficiency_level: 'Advanced',
    years_experience: 4,
    certification: 'Oracle MySQL 8 Database Developer',
    last_used: '2026-11-28',
    verified: true,
  },
  {
    skill_id: 4,
    seeker_id: 1,
    skill_name: 'Tailwind CSS & Design Systems',
    proficiency_level: 'Expert',
    years_experience: 4,
    certification: '',
    last_used: '2026-12-05',
    verified: false,
  },
  {
    skill_id: 5,
    seeker_id: 2,
    skill_name: 'PyTorch & Time-Series ML',
    proficiency_level: 'Expert',
    years_experience: 6,
    certification: 'AWS Certified Machine Learning',
    last_used: '2026-12-01',
    verified: true,
  },
  {
    skill_id: 6,
    seeker_id: 3,
    skill_name: 'Kubernetes & Zero-Trust IAM',
    proficiency_level: 'Expert',
    years_experience: 6,
    certification: 'CKS (Certified Kubernetes Security Specialist)',
    last_used: '2026-12-02',
    verified: true,
  },
  {
    skill_id: 7,
    seeker_id: 4,
    skill_name: 'Editorial UX & Figma Tokens',
    proficiency_level: 'Expert',
    years_experience: 4,
    certification: 'NN/g UX Certification',
    last_used: '2026-12-01',
    verified: true,
  },
];

export const DEMO_JOBS = [
  {
    job_id: 1,
    company_id: 1,
    recruiter_id: 1,
    category_id: 1,
    job_title: 'Staff Full-Stack Engineer (React & Node)',
    description:
      'Lead the core recruitment & workflow platform at Nexa Technologies. You will shape high-craft React interfaces backed by resilient Node.js/MySQL 8 services.',
    requirements:
      '5+ years with React, Node.js, Express, and relational schema design. Strong sensibility for performance, accessibility, and clean API contracts.',
    location: 'Bengaluru, Karnataka (Hybrid)',
    salary: '₹28 – 36 LPA',
    job_type: 'Full-Time',
    experience_required: '4–7 Years',
    status: 'Open',
    posted_date: '2026-12-01',
    deadline: '2027-01-15',
  },
  {
    job_id: 2,
    company_id: 2,
    recruiter_id: 1,
    category_id: 2,
    job_title: 'Principal Applied Data Scientist',
    description:
      'Architect predictive forecasting engines and causal inference models for BluePeak Analytics flagship retail & logistics clients.',
    requirements:
      '4+ years building production ML models in Python, SQL windowing, and Bayesian/time-series frameworks.',
    location: 'Mumbai, Maharashtra (Hybrid)',
    salary: '₹32 – 42 LPA',
    job_type: 'Full-Time',
    experience_required: '5+ Years',
    status: 'Open',
    posted_date: '2026-12-03',
    deadline: '2027-01-20',
  },
  {
    job_id: 3,
    company_id: 3,
    recruiter_id: 1,
    category_id: 3,
    job_title: 'Senior Cloud Platform & SRE Lead',
    description:
      'Own multi-region Kubernetes clusters, Terraform modules, and sub-minute observability pipelines across AWS and GCP.',
    requirements:
      '4+ years in Kubernetes, Terraform, Prometheus/Grafana, and automated incident response.',
    location: 'Hyderabad, Telangana (Remote-Friendly)',
    salary: '₹26 – 34 LPA',
    job_type: 'Remote',
    experience_required: '4–6 Years',
    status: 'Open',
    posted_date: '2026-12-04',
    deadline: '2027-01-25',
  },
  {
    job_id: 4,
    company_id: 4,
    recruiter_id: 1,
    category_id: 4,
    job_title: 'Lead Editorial Product Designer',
    description:
      'Define warm, human-centered digital interfaces and bespoke typography systems for global SaaS & fintech partners at PixelForge Studio.',
    requirements:
      '4+ years shipping design systems in Figma, mastery of visual hierarchy, motion choreography, and accessible contrast.',
    location: 'New Delhi (Hybrid)',
    salary: '₹22 – 30 LPA',
    job_type: 'Full-Time',
    experience_required: '3–6 Years',
    status: 'Open',
    posted_date: '2026-12-06',
    deadline: '2027-01-30',
  },
  {
    job_id: 5,
    company_id: 5,
    recruiter_id: 1,
    category_id: 5,
    job_title: 'Cloud Security & Zero-Trust Architect',
    description:
      'Safeguard GreenGrid Solutions smart-grid telemetry and IoT edge gateways with end-to-end encryption and automated posture audits.',
    requirements:
      '5+ years in AppSec, IAM architecture, SOC2/ISO-27001 controls, and container security.',
    location: 'Pune, Maharashtra (On-Site)',
    salary: '₹30 – 38 LPA',
    job_type: 'Full-Time',
    experience_required: '5–8 Years',
    status: 'Open',
    posted_date: '2026-12-08',
    deadline: '2027-02-05',
  },
  {
    job_id: 6,
    company_id: 1,
    recruiter_id: 1,
    category_id: 1,
    job_title: 'Senior Frontend Design Engineer',
    description:
      'Bridge visual craft and engineering rigor at Nexa Technologies by building our flagship React + Tailwind v4 component architecture.',
    requirements:
      '3+ years in modern React, Framer Motion, CSS architecture, and REST API integration.',
    location: 'Bengaluru, Karnataka (Remote)',
    salary: '₹20 – 28 LPA',
    job_type: 'Remote',
    experience_required: '3–5 Years',
    status: 'Open',
    posted_date: '2026-12-10',
    deadline: '2027-02-10',
  },
];

export const DEMO_SAVED_JOBS = [
  {
    saved_id: 1,
    seeker_id: 1,
    job_id: 4,
    saved_date: '2026-12-07',
    notes: 'Prepare portfolio case study on warm editorial design tokens before applying.',
    reminder_date: '2026-12-20',
  },
  {
    saved_id: 2,
    seeker_id: 1,
    job_id: 3,
    saved_date: '2026-12-09',
    notes: 'Check if Kubernetes CKA certification boosts shortlist odds.',
    reminder_date: '2026-12-22',
  },
];

export const DEMO_APPLICATIONS = [
  {
    application_id: 101,
    job_id: 1,
    seeker_id: 1,
    resume_id: 1,
    cover_letter:
      'Having architected high-throughput React and MySQL 8 platforms for 5 years, I am excited to help Nexa Technologies scale its core engineering workflows.',
    status: 'Shortlisted',
    applied_date: '2026-12-02',
    recruiter_notes: 'Strong MySQL 8 indexing depth and clean React portfolio. Advance to Technical Architecture round.',
  },
  {
    application_id: 102,
    job_id: 6,
    seeker_id: 1,
    resume_id: 2,
    cover_letter:
      'I specialize in tactile editorial design systems with React and Framer Motion while maintaining WCAG AA contrast and sub-second page loads.',
    status: 'Selected',
    applied_date: '2026-12-05',
    recruiter_notes: 'Unanimous hire recommendation from Frontend & Design panels. Formal offer issued.',
  },
  {
    application_id: 103,
    job_id: 2,
    seeker_id: 2,
    resume_id: 3,
    cover_letter:
      'Led Bayesian demand forecasting at scale; eager to drive decision intelligence initiatives at BluePeak Analytics.',
    status: 'Under Review',
    applied_date: '2026-12-08',
    recruiter_notes: 'Reviewing Kaggle/production benchmarks with Data Science lead.',
  },
  {
    application_id: 104,
    job_id: 5,
    seeker_id: 3,
    resume_id: 4,
    cover_letter:
      'Certified CKS architect with 7 years hardening distributed cloud & IoT control planes.',
    status: 'Applied',
    applied_date: '2026-12-11',
    recruiter_notes: '',
  },
];

export const DEMO_ASSESSMENTS = [
  {
    assessment_id: 1,
    job_id: 1,
    assessment_title: 'Distributed React & MySQL 8 Architecture Challenge',
    description:
      'Evaluate state modeling, REST contract clarity, and relational indexing trade-offs for high-volume recruitment queries.',
    assessment_type: 'Technical Coding & Schema Design',
    total_marks: 100,
    passing_marks: 70,
    duration_minutes: 60,
    candidate_status: 'Pending',
    score: null,
  },
  {
    assessment_id: 2,
    job_id: 6,
    assessment_title: 'Editorial Design System & Accessibility Audit',
    description:
      'Refactor an interactive card drawer with keyboard navigation, semantic landmarks, and warm-palette token consistency.',
    assessment_type: 'Practical UI Engineering',
    total_marks: 100,
    passing_marks: 75,
    duration_minutes: 45,
    candidate_status: 'Completed',
    score: 94,
  },
  {
    assessment_id: 3,
    job_id: 2,
    assessment_title: 'Forecasting Pipeline & SQL Analytical Case',
    description:
      'Analyze multi-region SKU seasonality and optimize cohort retention queries.',
    assessment_type: 'Data Science Case Study',
    total_marks: 100,
    passing_marks: 70,
    duration_minutes: 75,
    candidate_status: 'Pending',
    score: null,
  },
];

export const DEMO_INTERVIEWS = [
  {
    interview_id: 1,
    application_id: 101,
    interview_date: '2026-12-19T11:00',
    interview_type: 'Technical Architecture Round',
    interview_mode: 'Video Call',
    meeting_link: 'https://meet.nexatech.in/arch-aarav-101',
    interview_status: 'Scheduled',
    feedback: 'Focus on MySQL 8 composite indexing & React state resilience.',
  },
  {
    interview_id: 2,
    application_id: 102,
    interview_date: '2026-12-09T15:30',
    interview_type: 'Executive Culture & Craft Panel',
    interview_mode: 'Video Call',
    meeting_link: 'https://meet.nexatech.in/panel-aarav-102',
    interview_status: 'Completed',
    feedback: 'Exceptional craft clarity, strong ownership, clear communication. Proceed to offer.',
  },
];

export const DEMO_JOB_OFFERS = [
  {
    offer_id: 1,
    application_id: 102,
    offered_salary: '₹27.5 LPA (₹24.5L Fixed + ₹3L Performance Bonus)',
    joining_date: '2027-01-18',
    offer_expiry_date: '2026-12-28',
    offer_status: 'Pending',
  },
];

export const DEMO_NOTIFICATIONS = [
  {
    notification_id: 1,
    user_id: 1,
    title: 'Formal Job Offer Received',
    message: 'Nexa Technologies extended an offer of ₹27.5 LPA for Senior Frontend Design Engineer.',
    notification_type: 'offer',
    related_id: 1,
    is_read: false,
    created_at: '2026-12-12T10:15:00Z',
  },
  {
    notification_id: 2,
    user_id: 1,
    title: 'Technical Interview Scheduled',
    message: 'Your Technical Architecture Round for Staff Full-Stack Engineer is confirmed for Dec 19, 11:00 AM.',
    notification_type: 'interview',
    related_id: 1,
    is_read: false,
    created_at: '2026-12-11T16:40:00Z',
  },
  {
    notification_id: 3,
    user_id: 1,
    title: 'Assessment Assigned',
    message: 'Complete "Distributed React & MySQL 8 Architecture Challenge" (60 mins) before Dec 20.',
    notification_type: 'assessment',
    related_id: 1,
    is_read: true,
    created_at: '2026-12-09T09:00:00Z',
  },
  {
    notification_id: 4,
    user_id: 2,
    title: 'New Application Received',
    message: 'Kabir Deshmukh applied for Cloud Security & Zero-Trust Architect.',
    notification_type: 'application',
    related_id: 104,
    is_read: false,
    created_at: '2026-12-11T14:20:00Z',
  },
  {
    notification_id: 5,
    user_id: 2,
    title: 'Interview Feedback Logged',
    message: 'Executive Culture & Craft Panel feedback submitted for Aarav Mehta (Application #102).',
    notification_type: 'interview',
    related_id: 2,
    is_read: true,
    created_at: '2026-12-10T18:05:00Z',
  },
];

export const TRUSTED_COMPANIES = [
  { name: 'Nexa Technologies', monogram: 'NT', city: 'Bengaluru' },
  { name: 'BluePeak Analytics', monogram: 'BP', city: 'Mumbai' },
  { name: 'CloudBridge Systems', monogram: 'CB', city: 'Hyderabad' },
  { name: 'PixelForge Studio', monogram: 'PF', city: 'New Delhi' },
  { name: 'GreenGrid Solutions', monogram: 'GG', city: 'Pune' },
];

export const TESTIMONIALS = [
  {
    quote:
      'Every touchpoint felt intentional—from submitting my tailored design-systems resume to tracking each interview milestone without endless email threads.',
    author: 'Aarav Mehta',
    role: 'Staff Frontend & Systems Engineer',
    company: 'Placed at Nexa Technologies',
  },
  {
    quote:
      'Our engineering managers love seeing verified candidate skills paired directly with structured recruiter notes and interview feedback in one calm workspace.',
    author: 'Ananya Kapoor',
    role: 'Head of Talent & Engineering Hiring',
    company: 'Nexa Technologies',
  },
  {
    quote:
      'JobPortal replaced three disconnected spreadsheets for us. Posting roles, running technical assessments, and issuing offers takes minutes.',
    author: 'Rohan Malhotra',
    role: 'VP of Infrastructure',
    company: 'CloudBridge Systems',
  },
];
