import { useState, useMemo, useRef, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  Search,
  MapPin,
  Bookmark,
  BookmarkCheck,
  ArrowUpRight,
  Briefcase,
  Building2,
  ShieldCheck,
  Sparkles,
  CheckCircle2,
  Clock,
  FileText,
  Layers,
  Users,
  Award,
  Compass,
  Menu,
  X,
  Upload,
} from 'lucide-react';
import { useApp, isRecruiterRole } from '../context/AppContext';
import { TRUSTED_COMPANIES, TESTIMONIALS } from '../data/demoData';
import HeroVfxCanvas from '../components/HeroVfxCanvas';
import WarmAmbientBackdrop from '../components/WarmAmbientBackdrop';
import TiltCard from '../components/TiltCard';
import MagneticButton from '../components/MagneticButton';
import KineticText from '../components/KineticText';
import AnimatedCounter from '../components/AnimatedCounter';
import DemoBanner from '../components/DemoBanner';
import { Drawer } from '../components/Modal';
import StatusBadge from '../components/StatusBadge';

const POPULAR_ROLES = [
  'Full-Stack Engineer',
  'Data Scientist',
  'Cloud Architect',
  'Product Designer',
  'Security Lead',
];

const HERO_HEADLINE_SEGMENTS = [
  'Find',
  'work',
  'crafted',
  'for',
  'your',
  { text: 'depth,', className: 'italic text-[#926142]' },
  'not',
  'just',
  'your',
  'keywords.',
];

const REVEAL_EASE = [0.22, 1, 0.36, 1];

export default function LandingPage() {
  const navigate = useNavigate();
  const heroSectionRef = useRef(null);

  const {
    isLiveApi,
    refreshPublicJobs,
    currentUser,
    activeSeeker,
    categories,
    jobListingsView,
    savedJobs,
    resumes,
    applications,
    toggleSaveJob,
    submitApplication,
    uploadResume,
  } = useApp();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Hero & Featured search/filter state
  const [searchQuery, setSearchQuery] = useState('');
  const [locationQuery, setLocationQuery] = useState('');
  const [searchFocused, setSearchFocused] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState('All');

  // Slide-over Job Details & Quick Apply Drawer
  const [drawerJob, setDrawerJob] = useState(null);
  const [selectedResumeId, setSelectedResumeId] = useState('');
  const [selectedResumeFile, setSelectedResumeFile] = useState(null);
  const [coverLetter, setCoverLetter] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const seekerId = activeSeeker?.seeker_id || 1;
  const seekerResumes = useMemo(
    () => resumes.filter((r) => r.seeker_id === seekerId),
    [resumes, seekerId]
  );

  const savedJobIds = useMemo(
    () => new Set(savedJobs.filter((s) => s.seeker_id === seekerId).map((s) => s.job_id)),
    [savedJobs, seekerId]
  );

  const appliedJobIds = useMemo(
    () => new Set(applications.filter((a) => a.seeker_id === seekerId).map((a) => a.job_id)),
    [applications, seekerId]
  );

  useEffect(() => {
    if (isLiveApi) {
      refreshPublicJobs();
    }
  }, [isLiveApi, refreshPublicJobs]);

  const filteredJobs = useMemo(() => {
    return jobListingsView.filter((job) => {
      const normalizedStatus = String(job.status || 'Open').toLowerCase();
      if (normalizedStatus !== 'open' && normalizedStatus !== 'active') return false;
      const matchesCat =
        selectedCategory === 'All' || job.category_name === selectedCategory;
      const q = searchQuery.trim().toLowerCase();
      const matchesQuery =
        !q ||
        (job.job_title || '').toLowerCase().includes(q) ||
        (job.company_name || '').toLowerCase().includes(q) ||
        (job.category_name || '').toLowerCase().includes(q);
      const loc = locationQuery.trim().toLowerCase();
      const matchesLocation = !loc || (job.location || '').toLowerCase().includes(loc);
      return matchesCat && matchesQuery && matchesLocation;
    });
  }, [jobListingsView, selectedCategory, searchQuery, locationQuery]);

  const openJobDrawer = (job) => {
    setDrawerJob(job);
    const defaultResume =
      seekerResumes.find((r) => r.is_default) || seekerResumes[0];
    setSelectedResumeId(defaultResume ? String(defaultResume.resume_id) : '');
    setSelectedResumeFile(null);
    setCoverLetter(
      `Dear ${job.company_name} Hiring Team,\n\nI am excited to apply for the ${job.job_title} role. My background aligns strongly with your engineering and craft standards.`
    );
  };

  const handleQuickApply = async (e) => {
    e.preventDefault();
    if (!drawerJob) return;
    setSubmitting(true);
    try {
      let finalResumeId = selectedResumeId
        ? Number(selectedResumeId)
        : seekerResumes[0]?.resume_id || 1;
      if (selectedResumeFile) {
        const uploaded = await uploadResume(selectedResumeFile, {
          resume_title: selectedResumeFile.name,
        });
        if (uploaded?.resume_id) {
          finalResumeId = uploaded.resume_id;
          setSelectedResumeId(String(uploaded.resume_id));
        }
      }
      await submitApplication({
        job_id: drawerJob.job_id,
        resume_id: finalResumeId,
        cover_letter: coverLetter,
      });
      setSelectedResumeFile(null);
      setDrawerJob(null);
    } finally {
      setSubmitting(false);
    }
  };

  const scrollToOpportunities = () => {
    const el = document.getElementById('opportunities');
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  const dashboardRoute =
    isRecruiterRole(currentUser?.role)
      ? '/recruiter/dashboard'
      : '/jobseeker/dashboard';

  return (
    <div className="min-h-screen bg-[#F7F1E9] text-[#59483E]">
      {/* 1. Top Navigation */}
      <header className="sticky top-0 z-40 border-b border-[#E4D5C7] bg-[#F7F1E9]/88 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3.5 sm:px-8">
          <Link to="/" className="flex items-baseline gap-1">
            <span className="font-editorial text-2xl font-bold tracking-tight text-[#41261E]">
              JobPortal<span className="text-[#926142]">.</span>
            </span>
          </Link>

          <nav className="hidden items-center gap-2 text-sm font-medium text-[#59483E] md:flex">
            <a
              href="#opportunities"
              className="warm-btn rounded-xl px-3.5 py-2 text-sm font-semibold text-[#59483E]"
            >
              <span>Opportunities</span>
            </a>
            <a
              href="#categories"
              className="warm-btn rounded-xl px-3.5 py-2 text-sm font-semibold text-[#59483E]"
            >
              <span>Disciplines</span>
            </a>
            <a
              href="#why-jobportal"
              className="warm-btn rounded-xl px-3.5 py-2 text-sm font-semibold text-[#59483E]"
            >
              <span>Platform</span>
            </a>
            <a
              href="#dual-track"
              className="warm-btn rounded-xl px-3.5 py-2 text-sm font-semibold text-[#59483E]"
            >
              <span>For Teams</span>
            </a>
          </nav>

          <div className="hidden items-center gap-3 md:flex">
            {currentUser ? (
              <MagneticButton
                onClick={() => navigate(dashboardRoute)}
                className="rounded-xl bg-[#926142] px-4 py-2 text-sm font-semibold text-[#FFFDF9] shadow-sm hover:bg-[#6B412C]"
              >
                Open Workspace
                <ArrowUpRight className="h-4 w-4" />
              </MagneticButton>
            ) : (
              <>
                <Link
                  to="/login"
                  className="warm-btn rounded-xl border border-[#E4D5C7] bg-[#FFFDF9]/85 px-4 py-2 text-sm font-semibold text-[#41261E]"
                >
                  <span>Sign In</span>
                </Link>
                <MagneticButton
                  onClick={() => navigate('/register')}
                  className="rounded-xl bg-[#926142] px-4 py-2 text-sm font-semibold text-[#FFFDF9] shadow-sm hover:bg-[#6B412C]"
                >
                  Get Started
                  <ArrowUpRight className="h-4 w-4" />
                </MagneticButton>
              </>
            )}
          </div>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((v) => !v)}
            className="rounded-xl border border-[#E4D5C7] bg-[#FFFDF9] p-2 text-[#41261E] md:hidden"
            aria-label="Toggle navigation menu"
          >
            {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>

        {/* Mobile Nav Menu */}
        {mobileMenuOpen && (
          <div className="border-t border-[#E4D5C7] bg-[#FFFDF9] px-4 py-4 md:hidden">
            <div className="flex flex-col gap-3 text-sm font-medium">
              <a href="#opportunities" onClick={() => setMobileMenuOpen(false)}>
                Opportunities
              </a>
              <a href="#categories" onClick={() => setMobileMenuOpen(false)}>
                Disciplines
              </a>
              <a href="#why-jobportal" onClick={() => setMobileMenuOpen(false)}>
                Platform
              </a>
              <a href="#dual-track" onClick={() => setMobileMenuOpen(false)}>
                For Teams
              </a>
              <div className="mt-2 flex gap-2 border-t border-[#E4D5C7] pt-3">
                <Link
                  to="/login"
                  className="warm-btn flex-1 rounded-xl border border-[#E4D5C7] bg-[#FFFDF9] py-2 text-center font-semibold text-[#41261E]"
                >
                  <span>Sign In</span>
                </Link>
                <Link
                  to="/register"
                  className="warm-btn flex-1 rounded-xl bg-[#926142] py-2 text-center font-semibold text-[#FFFDF9]"
                >
                  <span>Get Started</span>
                </Link>
              </div>
            </div>
          </div>
        )}
      </header>

      {/* 2. Asymmetric Editorial Hero with Interactive Silk Ribbon & Dust Mote VFX */}
      <section
        ref={heroSectionRef}
        className="relative overflow-hidden border-b border-[#E4D5C7] editorial-grain"
      >
        <HeroVfxCanvas containerRef={heroSectionRef} />

        <div className="relative z-10 mx-auto max-w-7xl px-4 pb-16 pt-10 sm:px-8 lg:pb-24 lg:pt-16">
          {!isLiveApi && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, ease: REVEAL_EASE }}
              className="mb-6 flex justify-start"
            >
              <DemoBanner compact />
            </motion.div>
          )}

          <div className="grid items-center gap-12 lg:grid-cols-12">
            {/* Left Editorial Kinetic Headline & Elevated Search Bar */}
            <div className="lg:col-span-7">
              <motion.span
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, ease: REVEAL_EASE }}
                className="inline-flex items-center gap-2 rounded-full border border-[#BE8352]/40 bg-[#FFFDF9]/90 px-3.5 py-1 text-xs font-semibold uppercase tracking-widest text-[#926142] backdrop-blur-sm"
              >
                <Sparkles className="h-3.5 w-3.5 text-[#BE8352]" />
                Curated Career Architecture
              </motion.span>

              <h1 className="mt-5 font-editorial text-4xl font-semibold leading-[1.1] tracking-tight text-[#41261E] sm:text-5xl xl:text-[3.5rem]">
                <KineticText segments={HERO_HEADLINE_SEGMENTS} />
              </h1>

              <motion.p
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.65, delay: 0.42, ease: REVEAL_EASE }}
                className="mt-5 max-w-xl text-base leading-relaxed text-[#59483E] sm:text-lg"
              >
                Connect directly with engineering, data, cloud, design, and security teams. Track every resume, assessment, interview, and offer in one serene workspace.
              </motion.p>

              {/* Interactive Search Bar with Warm Copper Ambient Glow & Focus Expansion */}
              <motion.form
                initial={{ opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.65, delay: 0.52, ease: REVEAL_EASE }}
                onSubmit={(e) => {
                  e.preventDefault();
                  scrollToOpportunities();
                }}
                onFocus={() => setSearchFocused(true)}
                onBlur={(e) => {
                  if (!e.currentTarget.contains(e.relatedTarget)) {
                    setSearchFocused(false);
                  }
                }}
                style={{
                  boxShadow: searchFocused
                    ? '0 20px 44px -12px rgba(190, 131, 82, 0.34), 0 0 0 3px rgba(190, 131, 82, 0.22)'
                    : '0 14px 34px -14px rgba(146, 97, 66, 0.22)',
                }}
                className={`mt-8 flex flex-col gap-2 rounded-2xl border bg-[#FFFDF9]/95 p-2 backdrop-blur-md transition-all duration-300 ease-out sm:flex-row sm:items-center ${
                  searchFocused
                    ? 'scale-[1.015] border-[#BE8352]'
                    : 'border-[#E4D5C7] hover:border-[#C0A592]'
                }`}
              >
                <div className="flex flex-1 items-center gap-2.5 px-3 py-2">
                  <Search
                    className={`h-4 w-4 shrink-0 transition-colors ${
                      searchFocused ? 'text-[#BE8352]' : 'text-[#926142]'
                    }`}
                  />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Role title, skill, or company..."
                    className="w-full bg-transparent text-sm text-[#41261E] placeholder-[#88766A] focus:outline-none"
                  />
                </div>
                <div className="hidden h-7 w-px bg-[#E4D5C7] sm:block" />
                <div className="flex flex-1 items-center gap-2.5 border-t border-[#E4D5C7] px-3 py-2 sm:border-t-0">
                  <MapPin className="h-4 w-4 shrink-0 text-[#BE8352]" />
                  <input
                    type="text"
                    value={locationQuery}
                    onChange={(e) => setLocationQuery(e.target.value)}
                    placeholder="Bengaluru, Remote, Pune..."
                    className="w-full bg-transparent text-sm text-[#41261E] placeholder-[#88766A] focus:outline-none"
                  />
                </div>
                <MagneticButton
                  type="submit"
                  className="rounded-xl bg-[#926142] px-6 py-3 text-sm font-semibold text-[#FFFDF9] hover:bg-[#6B412C]"
                >
                  Explore Roles
                </MagneticButton>
              </motion.form>

              {/* Popular Role Pills */}
              <motion.div
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.62, ease: REVEAL_EASE }}
                className="mt-5 flex flex-wrap items-center gap-2"
              >
                <span className="text-xs font-semibold uppercase tracking-wider text-[#88766A]">
                  Popular:
                </span>
                {POPULAR_ROLES.map((role) => (
                  <button
                    key={role}
                    type="button"
                    onClick={() => {
                      setSearchQuery(role);
                      scrollToOpportunities();
                    }}
                    className="rounded-full border border-[#E4D5C7] bg-[#FFFDF9]/88 px-3 py-1 text-xs font-medium text-[#59483E] backdrop-blur-xs transition hover:-translate-y-0.5 hover:border-[#BE8352] hover:text-[#41261E] hover:shadow-xs"
                  >
                    {role}
                  </button>
                ))}
              </motion.div>
            </div>

            {/* Right-Hand Stationary Diagonal Layered Hero Showcase */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.65, delay: 0.2, ease: REVEAL_EASE }}
              className="relative py-4 sm:py-8 lg:col-span-5"
            >
              <div className="relative mx-auto max-w-md lg:max-w-none">
                {/* Center Main Card: FEATURED MANDATE — Nexa Technologies / Staff Full-Stack Engineer */}
                <TiltCard
                  maxTilt={5}
                  scale={1.012}
                  className="relative z-10 rounded-3xl border border-[#E4D5C7] bg-[#FFFDF9]/94 p-6 pt-8 pb-8 shadow-xl shadow-[#41261E]/10 backdrop-blur-md"
                >
                  <div className="flex items-center justify-between gap-3 border-b border-[#E4D5C7] pb-4">
                    <div className="flex items-center gap-3">
                      <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#EDE2D6] font-editorial text-lg font-bold text-[#926142]">
                        NT
                      </div>
                      <div>
                        <p className="text-xs font-semibold uppercase tracking-wider text-[#88766A]">
                          Featured Mandate
                        </p>
                        <p className="font-semibold text-[#41261E]">Nexa Technologies</p>
                      </div>
                    </div>
                    <StatusBadge status="Open" />
                  </div>

                  <div className="mt-5">
                    <h3 className="font-editorial text-2xl font-semibold text-[#41261E]">
                      Staff Full-Stack Engineer
                    </h3>
                    <p className="mt-1.5 text-sm text-[#59483E]">
                      Bengaluru (Hybrid) • React, Node.js & Distributed Systems
                    </p>
                    <div className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-[#EDE2D6]/65 px-4 py-3">
                      <div>
                        <p className="text-[11px] font-semibold uppercase tracking-wider text-[#88766A]">
                          Compensation
                        </p>
                        <p className="font-editorial text-lg font-bold text-[#41261E]">
                          ₹28 – 36 LPA
                        </p>
                      </div>
                      <MagneticButton
                        onClick={() => jobListingsView[0] && openJobDrawer(jobListingsView[0])}
                        className="rounded-xl bg-[#926142] px-4 py-2 text-xs font-semibold text-[#FFFDF9] hover:bg-[#6B412C]"
                      >
                        Quick Apply
                      </MagneticButton>
                    </div>
                  </div>
                </TiltCard>

                {/* Top-Right Diagonally Overlapping Card (Stationary — No Floating/Bobbing) */}
                <div className="mt-4 sm:absolute sm:-right-5 sm:-top-8 sm:z-20 sm:mt-0 sm:w-64">
                  <TiltCard
                    maxTilt={7}
                    scale={1.02}
                    onClick={() => jobListingsView[1] && openJobDrawer(jobListingsView[1])}
                    className="cursor-pointer rounded-2xl border border-[#BE8352]/45 bg-[#FFFDF9]/95 p-4 shadow-xl shadow-[#41261E]/10 backdrop-blur-md"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[11px] font-semibold uppercase tracking-wider text-[#926142]">
                        Data Science
                      </span>
                      <span className="rounded-full bg-[#879078]/18 px-2 py-0.5 text-[11px] font-semibold text-[#41261E]">
                        ₹32–42 LPA
                      </span>
                    </div>
                    <p className="mt-1.5 text-sm font-semibold text-[#41261E]">
                      Principal Applied Data Scientist
                    </p>
                    <p className="text-xs text-[#88766A]">BluePeak Analytics • Mumbai</p>
                  </TiltCard>
                </div>

                {/* Bottom-Left Diagonally Overlapping Card (Stationary — No Floating/Bobbing) */}
                <div className="mt-3 sm:absolute sm:-bottom-8 sm:-left-6 sm:z-20 sm:mt-0 sm:w-68">
                  <TiltCard
                    maxTilt={7}
                    scale={1.02}
                    className="rounded-2xl border border-[#E4D5C7] bg-[#FFFDF9]/95 p-4 shadow-xl shadow-[#41261E]/10 backdrop-blur-md"
                  >
                    <div className="flex items-center gap-3">
                      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#879078]/20 text-[#879078]">
                        <ShieldCheck className="h-5 w-5" />
                      </div>
                      <div>
                        <p className="text-xs font-semibold text-[#41261E]">
                          Offer Accepted • 24h Turnaround
                        </p>
                        <p className="text-[11px] text-[#88766A]">
                          Verified Skills + Structured Rubric
                        </p>
                      </div>
                    </div>
                  </TiltCard>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* 3. Trusted Companies Strip — Continuous Infinite Marquee with Hover-Pause */}
      <motion.section
        initial={{ opacity: 0, y: 18 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: '-40px' }}
        transition={{ duration: 0.6, ease: REVEAL_EASE }}
        className="overflow-hidden border-b border-[#E4D5C7] bg-[#EDE2D6]/55 py-7"
      >
        <div className="mx-auto mb-3 max-w-7xl px-4 sm:px-8">
          <p className="text-center text-xs font-semibold uppercase tracking-[0.2em] text-[#88766A]">
            Trusted by Engineering & Design-Led Teams
          </p>
        </div>
        <div className="relative flex overflow-hidden">
          <div className="animate-marquee flex shrink-0 items-center gap-8 whitespace-nowrap px-4 will-change-transform">
            {[...TRUSTED_COMPANIES, ...TRUSTED_COMPANIES, ...TRUSTED_COMPANIES, ...TRUSTED_COMPANIES].map(
              (company, index) => (
                <div
                  key={`${company.name}-${index}`}
                  className="flex items-center gap-3 rounded-full border border-[#E4D5C7] bg-[#FFFDF9]/92 px-5 py-2.5 shadow-xs transition hover:border-[#BE8352]"
                >
                  <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#EDE2D6] font-editorial text-xs font-bold text-[#926142]">
                    {company.monogram}
                  </span>
                  <span className="font-editorial text-base font-semibold text-[#41261E]">
                    {company.name}
                  </span>
                  <span className="text-xs text-[#88766A]">• {company.city}</span>
                </div>
              )
            )}
          </div>
        </div>
      </motion.section>

      {/* 4. Featured Opportunities with 3D Tilt Cards */}
      <section id="opportunities" className="mx-auto max-w-7xl px-4 py-16 sm:px-8 lg:py-20">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-50px' }}
          transition={{ duration: 0.6, ease: REVEAL_EASE }}
          className="flex flex-col justify-between gap-6 border-b border-[#E4D5C7] pb-8 md:flex-row md:items-end"
        >
          <div>
            <span className="text-xs font-semibold uppercase tracking-widest text-[#926142]">
              Live Mandates
            </span>
            <h2 className="mt-2 font-editorial text-3xl font-semibold text-[#41261E] sm:text-4xl">
              Featured Opportunities
            </h2>
            <p className="mt-2 max-w-xl text-sm text-[#59483E]">
              Every role is linked to verified company profiles, transparent compensation bands in ₹ LPA, and direct recruiter pipelines.
            </p>
          </div>

          {/* Category Filter Pills */}
          <div className="flex flex-wrap gap-2">
            {['All', ...categories.map((c) => c.category_name)].map((cat) => {
              const active = selectedCategory === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setSelectedCategory(cat)}
                  className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                    active
                      ? 'bg-[#926142] text-[#FFFDF9] shadow-xs'
                      : 'border border-[#E4D5C7] bg-[#FFFDF9] text-[#59483E] hover:border-[#BE8352] hover:text-[#41261E]'
                  }`}
                >
                  {cat}
                </button>
              );
            })}
          </div>
        </motion.div>

        {/* Job Cards Grid */}
        {filteredJobs.length === 0 ? (
          <div className="mt-10 rounded-2xl border border-[#E4D5C7] bg-[#FFFDF9] p-12 text-center">
            <p className="font-editorial text-xl font-semibold text-[#41261E]">
              No matching roles found
            </p>
            <p className="mt-2 text-sm text-[#88766A]">
              Try clearing your search filter or exploring all disciplines.
            </p>
            <MagneticButton
              onClick={() => {
                setSearchQuery('');
                setLocationQuery('');
                setSelectedCategory('All');
              }}
              className="mt-4 rounded-xl bg-[#926142] px-5 py-2.5 text-sm font-semibold text-[#FFFDF9] hover:bg-[#6B412C]"
            >
              Reset Filters
            </MagneticButton>
          </div>
        ) : (
          <div className="mt-8 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {filteredJobs.map((job, idx) => {
              const isSaved = savedJobIds.has(job.job_id);
              const isApplied = appliedJobIds.has(job.job_id);
              return (
                <motion.div
                  key={job.job_id}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.05 }}
                  transition={{
                    duration: 0.45,
                    delay: Math.min(idx * 0.04, 0.28),
                    ease: REVEAL_EASE,
                  }}
                  className="h-full"
                >
                  <TiltCard
                    as="article"
                    maxTilt={7}
                    scale={1.015}
                    className="group h-full rounded-2xl border border-[#E4D5C7] bg-[#FFFDF9]/95 p-6 shadow-sm transition-colors duration-200 hover:border-[#BE8352] hover:shadow-xl hover:shadow-[#41261E]/8"
                  >
                    <div className="flex h-full flex-col justify-between">
                      <div>
                        <div className="flex items-start justify-between gap-3">
                          <div className="flex items-center gap-3">
                            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#EDE2D6] font-editorial text-sm font-bold text-[#926142]">
                              {job.company_monogram}
                            </div>
                            <div>
                              <p className="text-sm font-semibold text-[#41261E]">
                                {job.company_name}
                              </p>
                              <p className="text-xs text-[#88766A]">{job.category_name}</p>
                            </div>
                          </div>
                          <button
                            type="button"
                            onClick={() => toggleSaveJob(job.job_id)}
                            className={`rounded-lg border p-2 transition ${
                              isSaved
                                ? 'border-[#926142] bg-[#926142]/10 text-[#926142]'
                                : 'border-[#E4D5C7] text-[#88766A] hover:border-[#BE8352] hover:text-[#41261E]'
                            }`}
                            aria-label={isSaved ? 'Remove bookmark' : 'Save job'}
                          >
                            {isSaved ? (
                              <BookmarkCheck className="h-4 w-4" />
                            ) : (
                              <Bookmark className="h-4 w-4" />
                            )}
                          </button>
                        </div>

                        <h3 className="mt-5 font-editorial text-xl font-semibold text-[#41261E] transition-colors group-hover:text-[#926142]">
                          {job.job_title}
                        </h3>
                        <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-[#59483E]">
                          {job.description}
                        </p>

                        <div className="mt-4 flex flex-wrap gap-2 text-xs text-[#59483E]">
                          <span className="inline-flex items-center gap-1 rounded-lg bg-[#F7F1E9] px-2.5 py-1">
                            <MapPin className="h-3.5 w-3.5 text-[#926142]" />
                            {job.location}
                          </span>
                          <span className="inline-flex items-center gap-1 rounded-lg bg-[#F7F1E9] px-2.5 py-1">
                            <Briefcase className="h-3.5 w-3.5 text-[#BE8352]" />
                            {job.job_type}
                          </span>
                        </div>
                      </div>

                      <div className="mt-6 flex items-center justify-between border-t border-[#E4D5C7] pt-4">
                        <div>
                          <p className="text-[11px] font-semibold uppercase tracking-wider text-[#88766A]">
                            Salary Band
                          </p>
                          <p className="font-semibold text-[#41261E]">{job.salary}</p>
                        </div>
                        {isApplied ? (
                          <button
                            type="button"
                            onClick={() => openJobDrawer(job)}
                            className="rounded-xl border border-[#879078] bg-[#879078]/15 px-4 py-2 text-xs font-semibold text-[#41261E]"
                          >
                            Applied ✓
                          </button>
                        ) : (
                          <MagneticButton
                            onClick={() => openJobDrawer(job)}
                            className="rounded-xl bg-[#926142] px-4 py-2 text-xs font-semibold text-[#FFFDF9] hover:bg-[#6B412C]"
                          >
                            View & Apply
                          </MagneticButton>
                        )}
                      </div>
                    </div>
                  </TiltCard>
                </motion.div>
              );
            })}
          </div>
        )}
      </section>

      {/* 5. Categories Bento / Asymmetric Editorial Index with 3D Tilt */}
      <section id="categories" className="border-y border-[#E4D5C7] bg-[#EDE2D6]/45 py-16 lg:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-8">
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-50px' }}
            transition={{ duration: 0.55, ease: REVEAL_EASE }}
            className="mb-10 max-w-2xl"
          >
            <span className="text-xs font-semibold uppercase tracking-widest text-[#926142]">
              Disciplines Index
            </span>
            <h2 className="mt-2 font-editorial text-3xl font-semibold text-[#41261E] sm:text-4xl">
              Explore domains built for specialists.
            </h2>
          </motion.div>

          <div className="grid gap-5 md:grid-cols-12">
            {categories.map((cat, idx) => {
              const colSpan =
                idx === 0
                  ? 'md:col-span-7'
                  : idx === 1
                  ? 'md:col-span-5'
                  : 'md:col-span-4';
              return (
                <motion.div
                  key={cat.category_id}
                  initial={{ opacity: 0, y: 22 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, margin: '-40px' }}
                  transition={{ duration: 0.5, delay: idx * 0.07, ease: REVEAL_EASE }}
                  className={colSpan}
                >
                  <TiltCard
                    maxTilt={6}
                    scale={1.015}
                    onClick={() => {
                      setSelectedCategory(cat.category_name);
                      scrollToOpportunities();
                    }}
                    className="h-full cursor-pointer rounded-2xl border border-[#E4D5C7] bg-[#FFFDF9]/95 p-6 shadow-xs transition-colors hover:border-[#BE8352] hover:shadow-lg hover:shadow-[#41261E]/8"
                  >
                    <div className="flex h-full flex-col justify-between">
                      <div>
                        <div className="flex items-center justify-between">
                          <span className="font-editorial text-xs font-bold uppercase tracking-widest text-[#BE8352]">
                            0{idx + 1}
                          </span>
                          <span className="rounded-full bg-[#EDE2D6] px-3 py-1 text-xs font-semibold text-[#41261E]">
                            {cat.open_roles} open roles
                          </span>
                        </div>
                        <h3 className="mt-4 font-editorial text-2xl font-semibold text-[#41261E]">
                          {cat.category_name}
                        </h3>
                        <p className="mt-2 text-sm leading-relaxed text-[#59483E]">
                          {cat.description}
                        </p>
                      </div>
                      <div className="mt-5 inline-flex items-center gap-1.5 text-xs font-semibold text-[#926142]">
                        Filter {cat.category_name} roles
                        <ArrowUpRight className="h-3.5 w-3.5" />
                      </div>
                    </div>
                  </TiltCard>
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 6. Platform Metrics & Why JobPortal */}
      <section id="why-jobportal" className="relative overflow-hidden mx-auto max-w-7xl px-4 py-16 sm:px-8 lg:py-20">
        <WarmAmbientBackdrop variant="dashboard" />
        <div className="relative z-10 grid gap-12 lg:grid-cols-12 lg:items-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-50px' }}
            transition={{ duration: 0.6, ease: REVEAL_EASE }}
            className="lg:col-span-5"
          >
            <span className="text-xs font-semibold uppercase tracking-widest text-[#926142]">
              Why JobPortal
            </span>
            <h2 className="mt-2 font-editorial text-3xl font-semibold text-[#41261E] sm:text-4xl">
              Precision recruitment without the noise.
            </h2>
            <p className="mt-4 text-sm leading-relaxed text-[#59483E] sm:text-base">
              JobPortal pairs clean editorial clarity with a normalized relational backbone—so candidates never lose track of a resume version and recruiters never lose context on a shortlist.
            </p>

            <div className="mt-8 grid grid-cols-2 gap-5">
              {[
                { target: 1200, suffix: '+', label: 'Active Roles', accent: 'text-[#41261E]' },
                { target: 350, suffix: '+', label: 'Partner Companies', accent: 'text-[#41261E]' },
                { target: 8500, suffix: '+', label: 'Professionals', accent: 'text-[#41261E]' },
                { target: 92, suffix: '%', label: 'Placement Rate', accent: 'text-[#879078]' },
              ].map((stat, i) => (
                <motion.div
                  key={stat.label}
                  initial={{ opacity: 0, y: 14 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.45, delay: i * 0.08, ease: REVEAL_EASE }}
                  className="rounded-2xl border border-[#E4D5C7] bg-[#FFFDF9] p-5 shadow-xs"
                >
                  <p className={`font-editorial text-3xl font-bold ${stat.accent}`}>
                    <AnimatedCounter target={stat.target} suffix={stat.suffix} />
                  </p>
                  <p className="mt-1 text-xs font-medium text-[#88766A]">{stat.label}</p>
                </motion.div>
              ))}
            </div>
          </motion.div>

          <div className="grid gap-5 sm:grid-cols-2 lg:col-span-7">
            {[
              {
                icon: ShieldCheck,
                title: 'Verified Candidate Skills',
                desc: 'Proficiency levels, years of experience, and certifications verified directly on candidate profiles.',
              },
              {
                icon: FileText,
                title: 'Multi-Resume Library',
                desc: 'Tailor resumes per discipline, mark a default profile, and attach the exact PDF version to every application.',
              },
              {
                icon: Layers,
                title: 'Integrated Assessments',
                desc: 'Timed role-specific technical and design challenges with transparent passing marks and score tracking.',
              },
              {
                icon: Compass,
                title: 'Milestone Transparency',
                desc: 'Real-time updates from Applied through Shortlisted, Interview Scheduled, and Formal Job Offer.',
              },
            ].map((pillar, idx) => {
              const Icon = pillar.icon;
              return (
                <motion.div
                  key={pillar.title}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, margin: '-40px' }}
                  transition={{ duration: 0.5, delay: idx * 0.08, ease: REVEAL_EASE }}
                >
                  <TiltCard
                    maxTilt={5}
                    scale={1.015}
                    className="h-full rounded-2xl border border-[#E4D5C7] bg-[#FFFDF9] p-6 hover:border-[#BE8352]"
                  >
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#EDE2D6] text-[#926142]">
                      <Icon className="h-5 w-5" />
                    </div>
                    <h3 className="mt-4 font-editorial text-lg font-semibold text-[#41261E]">
                      {pillar.title}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-[#59483E]">
                      {pillar.desc}
                    </p>
                  </TiltCard>
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 7. Dual-Track Showcase: Candidates vs Hiring Teams */}
      <section id="dual-track" className="border-y border-[#E4D5C7] bg-[#EDE2D6]/50 py-16 lg:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-8">
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-50px' }}
            transition={{ duration: 0.55, ease: REVEAL_EASE }}
            className="mb-10 text-center"
          >
            <span className="text-xs font-semibold uppercase tracking-widest text-[#926142]">
              Two Tailored Workspaces
            </span>
            <h2 className="mt-2 font-editorial text-3xl font-semibold text-[#41261E] sm:text-4xl">
              Built for both sides of the table.
            </h2>
          </motion.div>

          <div className="grid gap-6 lg:grid-cols-2">
            {/* Candidate Track */}
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true, margin: '-40px' }}
              transition={{ duration: 0.6, ease: REVEAL_EASE }}
            >
              <TiltCard
                maxTilt={4}
                scale={1.01}
                className="h-full rounded-3xl border border-[#E4D5C7] bg-[#FFFDF9] p-8 shadow-sm"
              >
                <div className="flex h-full flex-col justify-between">
                  <div>
                    <div className="inline-flex items-center gap-2 rounded-full bg-[#EDE2D6] px-3 py-1 text-xs font-semibold text-[#926142]">
                      <Award className="h-3.5 w-3.5" />
                      For Candidates
                    </div>
                    <h3 className="mt-4 font-editorial text-2xl font-semibold text-[#41261E]">
                      Job Seeker Workspace
                    </h3>
                    <p className="mt-2 text-sm text-[#59483E]">
                      Manage tailored resumes, bookmark roles with personal reminders, complete timed assessments, and accept offers cleanly.
                    </p>
                    <ul className="mt-5 space-y-2.5 text-sm text-[#59483E]">
                      {[
                        'Live application status pipeline & recruiter updates',
                        'Verified skill matrix with certifications & proficiency',
                        'Interactive assessment timer & formal offer acceptance',
                      ].map((item) => (
                        <li key={item} className="flex items-center gap-2.5">
                          <CheckCircle2 className="h-4 w-4 shrink-0 text-[#879078]" />
                          {item}
                        </li>
                      ))}
                    </ul>
                  </div>
                  <div className="mt-8 flex flex-wrap gap-3">
                    <MagneticButton
                      onClick={() => navigate('/jobseeker/dashboard')}
                      className="rounded-xl bg-[#926142] px-5 py-2.5 text-sm font-semibold text-[#FFFDF9] hover:bg-[#6B412C]"
                    >
                      Preview Candidate Dashboard
                    </MagneticButton>
                    <Link
                      to="/register"
                      className="warm-btn rounded-xl border border-[#E4D5C7] bg-[#FFFDF9] px-5 py-2.5 text-sm font-semibold text-[#41261E]"
                    >
                      <span>Create Seeker Account</span>
                    </Link>
                  </div>
                </div>
              </TiltCard>
            </motion.div>

            {/* Recruiter Track */}
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true, margin: '-40px' }}
              transition={{ duration: 0.6, delay: 0.08, ease: REVEAL_EASE }}
            >
              <TiltCard
                maxTilt={4}
                scale={1.01}
                className="h-full rounded-3xl border border-[#BE8352]/45 bg-[#FFFDF9] p-8 shadow-sm"
              >
                <div className="flex h-full flex-col justify-between">
                  <div>
                    <div className="inline-flex items-center gap-2 rounded-full bg-[#BE8352]/18 px-3 py-1 text-xs font-semibold text-[#6B412C]">
                      <Users className="h-3.5 w-3.5" />
                      For Hiring Teams & Recruiters
                    </div>
                    <h3 className="mt-4 font-editorial text-2xl font-semibold text-[#41261E]">
                      Recruiter Workspace
                    </h3>
                    <p className="mt-2 text-sm text-[#59483E]">
                      Publish openings, screen verified talent, record structured recruiter notes, schedule interviews, and issue formal offers.
                    </p>
                    <ul className="mt-5 space-y-2.5 text-sm text-[#59483E]">
                      {[
                        'Recruitment summary funnel & role management',
                        'Applicant pipeline transitions with one-click Send Offer',
                        'Company & recruiter profile management + assessment builder',
                      ].map((item) => (
                        <li key={item} className="flex items-center gap-2.5">
                          <CheckCircle2 className="h-4 w-4 shrink-0 text-[#879078]" />
                          {item}
                        </li>
                      ))}
                    </ul>
                  </div>
                  <div className="mt-8 flex flex-wrap gap-3">
                    <MagneticButton
                      onClick={() => navigate('/recruiter/dashboard')}
                      className="rounded-xl bg-[#926142] px-5 py-2.5 text-sm font-semibold text-[#FFFDF9] hover:bg-[#6B412C]"
                    >
                      Preview Recruiter Dashboard
                    </MagneticButton>
                    <Link
                      to="/register"
                      className="warm-btn rounded-xl border border-[#E4D5C7] bg-[#FFFDF9] px-5 py-2.5 text-sm font-semibold text-[#41261E]"
                    >
                      <span>Join as Recruiter</span>
                    </Link>
                  </div>
                </div>
              </TiltCard>
            </motion.div>
          </div>
        </div>
      </section>

      {/* 8. Testimonials & Editorial Footer */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-8 lg:py-20">
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-50px' }}
          transition={{ duration: 0.55, ease: REVEAL_EASE }}
          className="mb-10"
        >
          <span className="text-xs font-semibold uppercase tracking-widest text-[#926142]">
            Voices from the Network
          </span>
          <h2 className="mt-2 font-editorial text-3xl font-semibold text-[#41261E] sm:text-4xl">
            Quiet confidence, measurable outcomes.
          </h2>
        </motion.div>

        <div className="grid gap-6 md:grid-cols-3">
          {TESTIMONIALS.map((t, idx) => (
            <motion.blockquote
              key={t.author}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-40px' }}
              transition={{ duration: 0.5, delay: idx * 0.08, ease: REVEAL_EASE }}
              className="flex flex-col justify-between rounded-2xl border border-[#E4D5C7] bg-[#FFFDF9] p-6 transition hover:border-[#BE8352]"
            >
              <p className="font-editorial text-lg italic leading-relaxed text-[#41261E]">
                “{t.quote}”
              </p>
              <footer className="mt-6 border-t border-[#E4D5C7] pt-4">
                <p className="text-sm font-semibold text-[#41261E]">{t.author}</p>
                <p className="text-xs text-[#88766A]">
                  {t.role} • {t.company}
                </p>
              </footer>
            </motion.blockquote>
          ))}
        </div>
      </section>

      <footer className="border-t border-[#E4D5C7] bg-[#EDE2D6]/60 py-12">
        <div className="mx-auto flex max-w-7xl flex-col justify-between gap-8 px-4 sm:px-8 md:flex-row md:items-center">
          <div>
            <span className="font-editorial text-2xl font-bold text-[#41261E]">
              JobPortal<span className="text-[#926142]">.</span>
            </span>
            <p className="mt-2 max-w-sm text-xs leading-relaxed text-[#59483E]">
              Editorial recruitment platform crafted for modern engineering, data, and design teams.
            </p>
          </div>
          <div className="flex flex-wrap lg:flex-nowrap items-center gap-3 xl:gap-6 whitespace-nowrap text-sm font-medium text-[#59483E]">
            <Link to="/login" className="warm-btn shrink-0 rounded-xl px-3.5 py-2">
              <span>Sign In</span>
            </Link>
            <Link to="/register" className="warm-btn shrink-0 rounded-xl px-3.5 py-2">
              <span>Create Account</span>
            </Link>
            <Link to="/jobseeker/dashboard" className="warm-btn shrink-0 rounded-xl px-3.5 py-2">
              <span>Candidate Workspace</span>
            </Link>
            <Link to="/recruiter/dashboard" className="warm-btn shrink-0 rounded-xl px-3.5 py-2">
              <span>Recruiter Workspace</span>
            </Link>
          </div>
          <p className="shrink-0 text-xs whitespace-nowrap text-[#88766A]">
            © {new Date().getFullYear()} JobPortal. Warm Editorial Edition.
          </p>
        </div>
      </footer>

      {/* Slide-Over Job Details & Quick Apply Drawer */}
      <Drawer
        open={Boolean(drawerJob)}
        onClose={() => setDrawerJob(null)}
        title={drawerJob?.job_title || 'Role Details'}
        subtitle={drawerJob ? `${drawerJob.company_name} • ${drawerJob.location}` : ''}
      >
        {drawerJob && (
          <div className="space-y-6">
            <div className="flex flex-wrap items-center gap-2">
              <StatusBadge status={drawerJob.status} />
              <span className="rounded-full border border-[#E4D5C7] bg-[#F7F1E9] px-3 py-0.5 text-xs font-semibold text-[#41261E]">
                {drawerJob.salary}
              </span>
              <span className="rounded-full border border-[#E4D5C7] bg-[#F7F1E9] px-3 py-0.5 text-xs font-medium text-[#59483E]">
                {drawerJob.job_type}
              </span>
              <span className="rounded-full border border-[#E4D5C7] bg-[#F7F1E9] px-3 py-0.5 text-xs font-medium text-[#59483E]">
                {drawerJob.experience_required}
              </span>
            </div>

            <div className="rounded-2xl border border-[#E4D5C7] bg-[#F7F1E9]/65 p-4 text-sm">
              <div className="flex items-center gap-2 font-semibold text-[#41261E]">
                <Building2 className="h-4 w-4 text-[#926142]" />
                About the Role
              </div>
              <p className="mt-2 leading-relaxed text-[#59483E]">{drawerJob.description}</p>

              <div className="mt-4 flex items-center gap-2 font-semibold text-[#41261E]">
                <Clock className="h-4 w-4 text-[#BE8352]" />
                Requirements & Deadline
              </div>
              <p className="mt-1.5 leading-relaxed text-[#59483E]">{drawerJob.requirements}</p>
              <p className="mt-2 text-xs text-[#88766A]">
                Apply by {drawerJob.deadline} • {drawerJob.applicant_count} applicants so far
              </p>
            </div>

            {appliedJobIds.has(drawerJob.job_id) ? (
              <div className="rounded-2xl border border-[#879078]/50 bg-[#879078]/12 p-5 text-center">
                <CheckCircle2 className="mx-auto h-7 w-7 text-[#879078]" />
                <p className="mt-2 font-editorial text-lg font-semibold text-[#41261E]">
                  Application Already Submitted
                </p>
                <p className="mt-1 text-xs text-[#59483E]">
                  Track recruiter notes and interview updates in your Candidate Workspace.
                </p>
                <MagneticButton
                  onClick={() => {
                    setDrawerJob(null);
                    navigate('/jobseeker/dashboard');
                  }}
                  className="mt-4 rounded-xl bg-[#926142] px-4 py-2 text-xs font-semibold text-[#FFFDF9] hover:bg-[#6B412C]"
                >
                  View My Applications
                </MagneticButton>
              </div>
            ) : (
              <form onSubmit={handleQuickApply} className="space-y-4">
                <h4 className="font-editorial text-lg font-semibold text-[#41261E]">
                  Quick Apply
                </h4>

                <div>
                  <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[#59483E]">
                    Select or Upload Resume
                  </label>
                  <div className="relative w-full">
                    {selectedResumeFile ? (
                      <div className="flex w-full items-center justify-between gap-2 rounded-xl border border-[#BE8352] bg-[#EDE2D6]/50 px-3.5 py-2.5 pr-11 text-sm text-[#41261E]">
                        <span className="truncate font-medium">{selectedResumeFile.name}</span>
                        <button
                          type="button"
                          data-icon-toggle="true"
                          onClick={() => setSelectedResumeFile(null)}
                          title="Remove selected file"
                          aria-label="Remove selected file"
                          className="shrink-0 rounded p-0.5 text-[#926142] transition hover:text-[#6B412C]"
                        >
                          <X className="h-4 w-4" />
                        </button>
                      </div>
                    ) : (
                      <select
                        value={selectedResumeId}
                        onChange={(e) => setSelectedResumeId(e.target.value)}
                        className="w-full appearance-none rounded-xl border border-[#E4D5C7] bg-[#FFFDF9] px-3.5 py-2.5 pr-11 text-sm text-[#41261E] focus:border-[#926142] focus:outline-none"
                        required
                      >
                        {seekerResumes.map((r) => (
                          <option key={r.resume_id} value={r.resume_id}>
                            {r.resume_title} {r.is_default ? '(Default)' : ''}
                          </option>
                        ))}
                      </select>
                    )}
                    <label
                      title="Upload from computer (PDF, DOC, DOCX)"
                      aria-label="Upload from computer"
                      className="absolute right-3.5 top-1/2 -translate-y-1/2 flex cursor-pointer items-center justify-center rounded p-1 text-[#926142] transition hover:text-[#6B412C]"
                    >
                      <Upload className="h-4 w-4" />
                      <input
                        type="file"
                        accept=".pdf,.doc,.docx"
                        onChange={(e) => setSelectedResumeFile(e.target.files?.[0] || null)}
                        className="sr-only"
                      />
                    </label>
                  </div>
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[#59483E]">
                    Cover Letter
                  </label>
                  <textarea
                    rows={4}
                    value={coverLetter}
                    onChange={(e) => setCoverLetter(e.target.value)}
                    required
                    placeholder="Share why your experience fits this mandate..."
                    className="w-full rounded-xl border border-[#E4D5C7] bg-[#FFFDF9] px-3.5 py-2.5 text-sm text-[#41261E] focus:border-[#926142] focus:outline-none"
                  />
                </div>

                <div className="flex items-center gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => toggleSaveJob(drawerJob.job_id)}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-[#E4D5C7] px-4 py-2.5 text-sm font-semibold text-[#41261E] transition hover:border-[#BE8352]"
                  >
                    <Bookmark className="h-4 w-4 text-[#926142]" />
                    {savedJobIds.has(drawerJob.job_id) ? 'Saved' : 'Save Role'}
                  </button>
                  <MagneticButton
                    type="submit"
                    disabled={submitting}
                    className="flex-1 rounded-xl bg-[#926142] px-5 py-2.5 text-sm font-semibold text-[#FFFDF9] hover:bg-[#6B412C] disabled:opacity-60"
                  >
                    {submitting ? 'Submitting...' : 'Submit Application'}
                  </MagneticButton>
                </div>
              </form>
            )}
          </div>
        )}
      </Drawer>
    </div>
  );
}
