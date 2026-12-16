import { useState, useMemo, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  LayoutDashboard,
  Search,
  FileCheck2,
  Bookmark,
  ClipboardCheck,
  Gift,
  Bell,
  UserCircle,
  Settings,
  MapPin,
  Briefcase,
  Calendar,
  Clock,
  CheckCircle2,
  XCircle,
  Play,
  Trash2,
  BookmarkCheck,
  Sparkles,
  Upload,
  X,
} from 'lucide-react';
import DashboardShell from '../components/DashboardShell';
import StatusBadge from '../components/StatusBadge';
import TiltCard from '../components/TiltCard';
import MagneticButton from '../components/MagneticButton';
import AnimatedCounter from '../components/AnimatedCounter';
import { Modal } from '../components/Modal';
import SeekerProfileTab from '../components/jobseeker/SeekerProfileTab';
import AssessmentRunnerModal, {
  ASSESSMENT_DURATION_MINUTES,
} from '../components/jobseeker/AssessmentRunnerModal';
import { useApp } from '../context/AppContext';

const APP_STATUSES = ['All', 'Applied', 'Under Review', 'Shortlisted', 'Selected', 'Rejected'];

export default function JobSeekerDashboard() {
  const navigate = useNavigate();
  const {
    isLiveApi,
    refreshSeekerOverview,
    currentUser,
    activeSeeker,
    categories,
    jobListingsView,
    savedJobs,
    resumes,
    candidateApplicationsView,
    assessments,
    interviews,
    jobOffers,
    notifications,
    toggleSaveJob,
    updateSavedJobNotes,
    submitApplication,
    uploadResume,
    submitAssessment,
    respondToOffer,
    markNotificationRead,
    markAllNotificationsRead,
    updateSeekerProfile,
    logoutUser,
    changeUserPassword,
    addToast,
  } = useApp();

  const [activeTab, setActiveTab] = useState('overview');

  // Find Jobs filters
  const [jobSearch, setJobSearch] = useState('');
  const [catFilter, setCatFilter] = useState('All');
  const [locFilter, setLocFilter] = useState('');
  const [typeFilter, setTypeFilter] = useState('All');

  // Apply Modal state
  const [applyJob, setApplyJob] = useState(null);
  const [selectedResumeId, setSelectedResumeId] = useState('');
  const [applyResumeFile, setApplyResumeFile] = useState(null);
  const [applySubmitting, setApplySubmitting] = useState(false);
  const [coverLetter, setCoverLetter] = useState('');

  // My Applications filter
  const [appStatusFilter, setAppStatusFilter] = useState('All');

  // Saved Jobs edit notes state
  const [editingSavedId, setEditingSavedId] = useState(null);
  const [savedNotesDraft, setSavedNotesDraft] = useState({ notes: '', reminder_date: '' });

  // Active Assessment runner
  const [runningAssessment, setRunningAssessment] = useState(null);

  // Notifications filter
  const [notifFilter, setNotifFilter] = useState('all');

  // Settings form
  const [settingsForm, setSettingsForm] = useState({
    profile_visibility: activeSeeker?.profile_visibility || 'public',
    email_alerts: true,
    interview_reminders: true,
    current_password: '',
    new_password: '',
  });

  const seekerId = activeSeeker?.seeker_id || 1;
  const userId = currentUser?.user_id || activeSeeker?.user_id || 1;

  useEffect(() => {
    if (isLiveApi) {
      refreshSeekerOverview(userId);
    }
  }, [isLiveApi, userId, refreshSeekerOverview]);

  const myResumes = useMemo(
    () => resumes.filter((r) => r.seeker_id === seekerId),
    [resumes, seekerId]
  );

  const myApplications = useMemo(
    () => candidateApplicationsView.filter((a) => a.seeker_id === seekerId),
    [candidateApplicationsView, seekerId]
  );

  const myAppIds = useMemo(
    () => new Set(myApplications.map((a) => a.application_id)),
    [myApplications]
  );

  const myJobIds = useMemo(
    () => new Set(myApplications.map((a) => a.job_id)),
    [myApplications]
  );

  const mySavedJobs = useMemo(() => {
    return savedJobs
      .filter((s) => s.seeker_id === seekerId)
      .map((s) => ({
        ...s,
        job:
          jobListingsView.find((j) => j.job_id === s.job_id) ||
          (s.job_title
            ? {
                job_id: s.job_id,
                job_title: s.job_title,
                company_name: s.company_name || 'Partner Company',
                location: s.location || '',
                salary: s.salary || '',
                job_type: s.job_type || '',
              }
            : null),
      }))
      .filter((s) => Boolean(s.job));
  }, [savedJobs, seekerId, jobListingsView]);

  const savedJobIdSet = useMemo(
    () => new Set(mySavedJobs.map((s) => s.job_id)),
    [mySavedJobs]
  );

  const myInterviews = useMemo(
    () => interviews.filter((i) => myAppIds.has(i.application_id)),
    [interviews, myAppIds]
  );

  const myOffers = useMemo(() => {
    return jobOffers
      .filter((o) => myAppIds.has(o.application_id))
      .map((o) => ({
        ...o,
        application: myApplications.find((a) => a.application_id === o.application_id),
      }));
  }, [jobOffers, myAppIds, myApplications]);

  const myAssessments = useMemo(() => {
    return assessments.filter((a) => myJobIds.has(a.job_id) || a.assessment_id <= 2);
  }, [assessments, myJobIds]);

  const myNotifications = useMemo(
    () => notifications.filter((n) => n.user_id === userId || n.user_id === 1),
    [notifications, userId]
  );

  const unreadCount = myNotifications.filter((n) => !n.is_read).length;

  const filteredOpenJobs = useMemo(() => {
    return jobListingsView.filter((job) => {
      if (job.status !== 'Open') return false;
      const q = jobSearch.trim().toLowerCase();
      const matchQ =
        !q ||
        job.job_title.toLowerCase().includes(q) ||
        job.company_name.toLowerCase().includes(q);
      const matchCat = catFilter === 'All' || job.category_name === catFilter;
      const matchLoc =
        !locFilter.trim() ||
        job.location.toLowerCase().includes(locFilter.trim().toLowerCase());
      const matchType =
        typeFilter === 'All' ||
        (job.job_type || '').toLowerCase().replace(/-/g, ' ') ===
          typeFilter.toLowerCase().replace(/-/g, ' ');
      return matchQ && matchCat && matchLoc && matchType;
    });
  }, [jobListingsView, jobSearch, catFilter, locFilter, typeFilter]);

  const filteredApplications = useMemo(() => {
    if (appStatusFilter === 'All') return myApplications;
    return myApplications.filter((a) => a.status === appStatusFilter);
  }, [myApplications, appStatusFilter]);

  const openApplyModal = (job) => {
    const def = myResumes.find((r) => r.is_default) || myResumes[0];
    setSelectedResumeId(def ? String(def.resume_id) : '');
    setApplyResumeFile(null);
    setCoverLetter(
      `Dear ${job.company_name} Hiring Team,\n\nI am enthusiastic about applying for the ${job.job_title} position.`
    );
    setApplyJob(job);
  };

  const handleApplySubmit = async (e) => {
    e.preventDefault();
    if (!applyJob) return;
    setApplySubmitting(true);
    try {
      let finalResumeId = Number(selectedResumeId) || myResumes[0]?.resume_id || 1;
      if (applyResumeFile) {
        const uploaded = await uploadResume(applyResumeFile, {
          resume_title: applyResumeFile.name,
        });
        if (uploaded?.resume_id) {
          finalResumeId = uploaded.resume_id;
          setSelectedResumeId(String(uploaded.resume_id));
        }
      }
      await submitApplication({
        job_id: applyJob.job_id,
        resume_id: finalResumeId,
        cover_letter: coverLetter,
      });
      setApplyResumeFile(null);
      setApplyJob(null);
    } finally {
      setApplySubmitting(false);
    }
  };

  const handlePasswordUpdate = async (e) => {
    e.preventDefault();
    try {
      await changeUserPassword({
        userId,
        currentPassword: settingsForm.current_password,
        newPassword: settingsForm.new_password,
      });
      setSettingsForm((p) => ({ ...p, current_password: '', new_password: '' }));
    } catch {
      // Error toast already shown by changeUserPassword
    }
  };

  const navItems = [
    { id: 'overview', label: 'Overview', subtitle: 'Your career activity at a glance', icon: LayoutDashboard },
    { id: 'find-jobs', label: 'Find Jobs', subtitle: 'Explore open mandates & apply cleanly', icon: Search },
    {
      id: 'applications',
      label: 'My Applications',
      subtitle: 'Track live status & recruiter feedback',
      icon: FileCheck2,
      badge: myApplications.length,
    },
    {
      id: 'saved',
      label: 'Saved Jobs',
      subtitle: 'Bookmarks, personal notes & reminders',
      icon: Bookmark,
      badge: mySavedJobs.length,
    },
    {
      id: 'assessments',
      label: 'Assessments',
      subtitle: 'Role-specific evaluations & scores',
      icon: ClipboardCheck,
    },
    {
      id: 'offers',
      label: 'Job Offers',
      subtitle: 'Review compensation & respond',
      icon: Gift,
      badge: myOffers.filter((o) => o.offer_status === 'Pending').length,
    },
    {
      id: 'notifications',
      label: 'Notifications',
      subtitle: 'Interviews, assessments & offer alerts',
      icon: Bell,
    },
    {
      id: 'profile',
      label: 'Profile & Resumes',
      subtitle: 'Personal info, resumes & verified skills',
      icon: UserCircle,
    },
    { id: 'settings', label: 'Settings', subtitle: 'Visibility, alerts & security', icon: Settings },
  ];

  // Pipeline counts for overview breakdown
  const pipelineCounts = ['Applied', 'Under Review', 'Shortlisted', 'Selected', 'Rejected'].map(
    (st) => ({
      status: st,
      count: myApplications.filter((a) => a.status === st).length,
    })
  );

  return (
    <DashboardShell
      portalLabel="Seeker"
      userDisplayName={`${activeSeeker?.first_name || 'Aarav'} ${activeSeeker?.last_name || 'Mehta'}`}
      userRoleLabel={activeSeeker?.headline || 'Job Seeker'}
      navItems={navItems}
      activeTab={activeTab}
      onSelectTab={setActiveTab}
      unreadNotificationsCount={unreadCount}
      onLogout={() => {
        logoutUser();
        navigate('/');
      }}
    >
      {/* 1. OVERVIEW */}
      {activeTab === 'overview' && (
        <div className="space-y-6">
          {/* KPI Cards */}
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {[
              { label: 'Active Applications', value: myApplications.length, sub: 'Tracked in pipeline' },
              { label: 'Saved Bookmarks', value: mySavedJobs.length, sub: 'With personal reminders' },
              {
                label: 'Scheduled Interviews',
                value: myInterviews.filter((i) => i.interview_status === 'Scheduled').length,
                sub: 'Upcoming panels',
              },
              {
                label: 'Active Offers',
                value: myOffers.filter((o) => o.offer_status === 'Pending').length,
                sub: 'Awaiting your decision',
              },
            ].map((kpi) => (
              <TiltCard
                key={kpi.label}
                maxTilt={3}
                scale={1.01}
                sheenOpacity={0.85}
                className="rounded-2xl border border-[#E4D5C7] bg-[#FFFDF9] p-5 shadow-xs"
              >
                <p className="text-xs font-semibold uppercase tracking-wider text-[#88766A]">
                  {kpi.label}
                </p>
                <p className="mt-2 font-editorial text-3xl font-bold text-[#41261E]">
                  <AnimatedCounter target={kpi.value} duration={700} />
                </p>
                <p className="mt-1 text-xs text-[#59483E]">{kpi.sub}</p>
              </TiltCard>
            ))}
          </div>

          {/* Pipeline Breakdown + Upcoming Interviews/Assessments */}
          <div className="grid gap-6 lg:grid-cols-12">
            <TiltCard
              maxTilt={1.5}
              scale={1.004}
              className="rounded-2xl border border-[#E4D5C7] bg-[#FFFDF9] p-6 lg:col-span-7"
            >
              <h2 className="font-editorial text-lg font-semibold text-[#41261E]">
                Application Pipeline Breakdown
              </h2>
              <p className="mt-1 text-xs text-[#88766A]">
                Real-time distribution across recruitment stages.
              </p>

              <div className="mt-5 space-y-3">
                {pipelineCounts.map((item) => {
                  const pct = myApplications.length
                    ? Math.round((item.count / myApplications.length) * 100)
                    : 0;
                  return (
                    <div key={item.status}>
                      <div className="mb-1 flex items-center justify-between text-xs">
                        <span className="font-semibold text-[#41261E]">{item.status}</span>
                        <span className="text-[#88766A]">
                          {item.count} ({pct}%)
                        </span>
                      </div>
                      <div className="h-2.5 overflow-hidden rounded-full bg-[#EDE2D6]">
                        <div
                          className="h-full rounded-full bg-[#926142] transition-all"
                          style={{ width: `${Math.max(pct, item.count > 0 ? 12 : 0)}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </TiltCard>

            <div className="space-y-4 lg:col-span-5">
              {/* Active Offers */}
              <TiltCard
                maxTilt={2}
                scale={1.006}
                className="rounded-2xl border border-[#BE8352]/45 bg-[#FFFDF9] p-5"
              >
                <div className="flex items-center justify-between">
                  <h3 className="font-editorial text-lg font-semibold text-[#41261E]">
                    Active Job Offers
                  </h3>
                  <button
                    type="button"
                    onClick={() => setActiveTab('offers')}
                    className="rounded-lg px-2.5 py-1 text-xs font-semibold text-[#926142]"
                  >
                    Manage →
                  </button>
                </div>
                {myOffers.length === 0 ? (
                  <p className="mt-2 text-xs text-[#88766A]">No offers extended yet.</p>
                ) : (
                  myOffers.map((offer) => (
                    <div
                      key={offer.offer_id}
                      className="mt-3 rounded-xl bg-[#EDE2D6]/60 p-3.5 text-xs"
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-semibold text-[#41261E]">
                          {offer.application?.job_title || offer.job_title}
                        </span>
                        <StatusBadge status={offer.offer_status} />
                      </div>
                      <p className="mt-1 font-semibold text-[#926142]">
                        {offer.offered_salary}
                      </p>
                      <p className="mt-0.5 text-[#88766A]">
                        Expires: {offer.offer_expiry_date}
                      </p>
                    </div>
                  ))
                )}
              </TiltCard>

              {/* Upcoming Interviews & Assessments */}
              <TiltCard
                maxTilt={2}
                scale={1.006}
                className="rounded-2xl border border-[#E4D5C7] bg-[#FFFDF9] p-5"
              >
                <h3 className="font-editorial text-lg font-semibold text-[#41261E]">
                  Upcoming Milestones
                </h3>
                <div className="mt-3 space-y-2.5">
                  {myInterviews.map((iv) => (
                    <div
                      key={iv.interview_id}
                      className="rounded-xl border border-[#E4D5C7] bg-[#F7F1E9]/65 p-3 text-xs"
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-semibold text-[#41261E]">
                          {iv.interview_type}
                        </span>
                        <StatusBadge status={iv.interview_status} />
                      </div>
                      <p className="mt-1 text-[#59483E]">
                        {iv.interview_date.replace('T', ' • ')} ({iv.interview_mode})
                      </p>
                    </div>
                  ))}
                  {myAssessments
                    .filter((a) => a.candidate_status === 'Pending')
                    .map((a) => (
                      <div
                        key={a.assessment_id}
                        className="flex items-center justify-between rounded-xl border border-[#E4D5C7] bg-[#F7F1E9]/65 p-3 text-xs"
                      >
                        <div>
                          <p className="font-semibold text-[#41261E]">
                            {a.assessment_title}
                          </p>
                          <p className="text-[#88766A]">{ASSESSMENT_DURATION_MINUTES} mins • 10 questions</p>
                        </div>
                        <button
                          type="button"
                          onClick={() => setRunningAssessment(a)}
                          className="rounded-lg bg-[#926142] px-2.5 py-1 font-semibold text-[#FFFDF9]"
                        >
                          Start
                        </button>
                      </div>
                    ))}
                </div>
              </TiltCard>
            </div>
          </div>

          {/* Recommended Jobs */}
          <TiltCard
            maxTilt={0}
            scale={1.002}
            sheenOpacity={0.65}
            className="rounded-2xl border border-[#E4D5C7] bg-[#FFFDF9] p-6"
          >
            <div className="mb-4 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Sparkles className="h-4 w-4 text-[#BE8352]" />
                <h2 className="font-editorial text-lg font-semibold text-[#41261E]">
                  Recommended Roles for You
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setActiveTab('find-jobs')}
                className="rounded-lg px-2.5 py-1 text-xs font-semibold text-[#926142]"
              >
                Browse All →
              </button>
            </div>
            <div className="grid gap-4 md:grid-cols-3">
              {jobListingsView.slice(0, 3).map((job) => (
                <TiltCard
                  key={job.job_id}
                  maxTilt={3}
                  scale={1.01}
                  className="rounded-xl border border-[#E4D5C7] bg-[#F7F1E9]/65 p-4"
                >
                  <div className="flex h-full flex-col justify-between">
                    <div>
                      <p className="text-xs font-semibold text-[#926142]">
                        {job.company_name}
                      </p>
                      <h3 className="mt-1 font-editorial text-base font-semibold text-[#41261E]">
                        {job.job_title}
                      </h3>
                      <p className="mt-1 text-xs text-[#88766A]">{job.location}</p>
                    </div>
                    <div className="mt-4 flex items-center justify-between border-t border-[#E4D5C7] pt-3">
                      <span className="text-xs font-semibold text-[#41261E]">{job.salary}</span>
                      <MagneticButton
                        onClick={() => openApplyModal(job)}
                        className="rounded-lg bg-[#926142] px-3 py-1.5 text-xs font-semibold text-[#FFFDF9] hover:bg-[#6B412C]"
                      >
                        {myJobIds.has(job.job_id) ? 'Applied' : 'Apply'}
                      </MagneticButton>
                    </div>
                  </div>
                </TiltCard>
              ))}
            </div>
          </TiltCard>
        </div>
      )}

      {/* 2. FIND JOBS */}
      {activeTab === 'find-jobs' && (
        <div className="space-y-6">
          <TiltCard
            maxTilt={0}
            scale={1.002}
            sheenOpacity={0.55}
            className="rounded-2xl border border-[#E4D5C7] bg-[#FFFDF9] p-4"
          >
            <div className="grid gap-3 sm:grid-cols-4">
            <input
              type="text"
              value={jobSearch}
              onChange={(e) => setJobSearch(e.target.value)}
              placeholder="Search role or company..."
              className="rounded-xl border border-[#E4D5C7] bg-[#FFFDF9] px-3.5 py-2 text-sm text-[#41261E] focus:border-[#926142] focus:outline-none"
            />
            <select
              value={catFilter}
              onChange={(e) => setCatFilter(e.target.value)}
              className="rounded-xl border border-[#E4D5C7] bg-[#FFFDF9] px-3.5 py-2 text-sm text-[#41261E] focus:border-[#926142] focus:outline-none"
            >
              <option value="All">All Categories</option>
              {categories.map((c) => (
                <option key={c.category_id} value={c.category_name}>
                  {c.category_name}
                </option>
              ))}
            </select>
            <input
              type="text"
              value={locFilter}
              onChange={(e) => setLocFilter(e.target.value)}
              placeholder="Filter location..."
              className="rounded-xl border border-[#E4D5C7] bg-[#FFFDF9] px-3.5 py-2 text-sm text-[#41261E] focus:border-[#926142] focus:outline-none"
            />
            <select
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value)}
              className="rounded-xl border border-[#E4D5C7] bg-[#FFFDF9] px-3.5 py-2 text-sm text-[#41261E] focus:border-[#926142] focus:outline-none"
            >
              <option value="All">All Job Types</option>
              <option value="Full-Time">Full-Time</option>
              <option value="Remote">Remote</option>
              <option value="Contract">Contract</option>
            </select>
            </div>
          </TiltCard>

          <div className="grid gap-4 md:grid-cols-2">
            {filteredOpenJobs.map((job) => {
              const isSaved = savedJobIdSet.has(job.job_id);
              const isApplied = myJobIds.has(job.job_id);
              return (
                <TiltCard
                  key={job.job_id}
                  maxTilt={3}
                  scale={1.008}
                  className="rounded-2xl border border-[#E4D5C7] bg-[#FFFDF9] p-6"
                >
                  <div className="flex h-full flex-col justify-between">
                    <div>
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <p className="text-xs font-semibold text-[#926142]">
                            {job.company_name} • {job.category_name}
                          </p>
                          <h3 className="mt-1 font-editorial text-xl font-semibold text-[#41261E]">
                            {job.job_title}
                          </h3>
                        </div>
                        <button
                          type="button"
                          onClick={() => toggleSaveJob(job.job_id)}
                          className={`rounded-lg border p-2 transition ${
                            isSaved
                              ? 'border-[#926142] bg-[#926142]/10 text-[#926142]'
                              : 'border-[#E4D5C7] text-[#88766A]'
                          }`}
                          aria-label="Toggle save job"
                        >
                          {isSaved ? (
                            <BookmarkCheck className="h-4 w-4" />
                          ) : (
                            <Bookmark className="h-4 w-4" />
                          )}
                        </button>
                      </div>
                      <p className="mt-2 text-sm text-[#59483E]">{job.description}</p>
                      <div className="mt-4 flex flex-wrap gap-2 text-xs text-[#59483E]">
                        <span className="inline-flex items-center gap-1 rounded-lg bg-[#F7F1E9] px-2.5 py-1">
                          <MapPin className="h-3.5 w-3.5 text-[#926142]" />
                          {job.location}
                        </span>
                        <span className="inline-flex items-center gap-1 rounded-lg bg-[#F7F1E9] px-2.5 py-1">
                          <Briefcase className="h-3.5 w-3.5 text-[#BE8352]" />
                          {job.job_type}
                        </span>
                        <span className="rounded-lg bg-[#EDE2D6] px-2.5 py-1 font-semibold text-[#41261E]">
                          {job.salary}
                        </span>
                      </div>
                    </div>
                    <div className="mt-5 flex items-center justify-between border-t border-[#E4D5C7] pt-4">
                      <span className="text-xs text-[#88766A]">
                        Deadline: {job.deadline}
                      </span>
                      {isApplied ? (
                        <button
                          type="button"
                          disabled
                          className="rounded-xl border border-[#879078] bg-[#879078]/15 px-4 py-2 text-xs font-semibold text-[#41261E]"
                        >
                          Applied ✓
                        </button>
                      ) : (
                        <MagneticButton
                          onClick={() => openApplyModal(job)}
                          className="rounded-xl bg-[#926142] px-4 py-2 text-xs font-semibold text-[#FFFDF9] hover:bg-[#6B412C]"
                        >
                          Apply Now
                        </MagneticButton>
                      )}
                    </div>
                  </div>
                </TiltCard>
              );
            })}
          </div>
        </div>
      )}

      {/* 3. MY APPLICATIONS */}
      {activeTab === 'applications' && (
        <div className="space-y-5">
          <TiltCard
            maxTilt={0}
            scale={1.002}
            sheenOpacity={0.55}
            className="rounded-2xl border border-[#E4D5C7] bg-[#FFFDF9] p-4"
          >
            <div className="flex flex-wrap items-center gap-2">
              {APP_STATUSES.map((st) => (
                <button
                  key={st}
                  type="button"
                  onClick={() => setAppStatusFilter(st)}
                  className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                    appStatusFilter === st
                      ? 'bg-[#926142] text-[#FFFDF9] shadow-xs'
                      : 'border border-[#E4D5C7] bg-[#F7F1E9]/60 text-[#59483E] hover:border-[#BE8352]'
                  }`}
                >
                  {st}
                </button>
              ))}
            </div>
          </TiltCard>

          <div className="space-y-4">
            {filteredApplications.length === 0 ? (
              <TiltCard
                maxTilt={0}
                scale={1.002}
                className="rounded-2xl border border-[#E4D5C7] bg-[#FFFDF9] p-10 text-center text-sm text-[#88766A]"
              >
                No applications matching status "{appStatusFilter}".
              </TiltCard>
            ) : (
              filteredApplications.map((app, idx) => (
                <motion.div
                  key={app.application_id}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.3, delay: idx * 0.04 }}
                >
                  <TiltCard
                    maxTilt={2.5}
                    scale={1.006}
                    className="rounded-2xl border border-[#E4D5C7] bg-[#FFFDF9] p-6"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div>
                        <p className="text-xs font-semibold text-[#926142]">
                          {app.company_name} • {app.job_location}
                        </p>
                        <h3 className="mt-1 font-editorial text-xl font-semibold text-[#41261E]">
                          {app.job_title}
                        </h3>
                        <p className="mt-1 text-xs text-[#88766A]">
                          Applied on {app.applied_date} • Resume: {app.resume_title}
                        </p>
                      </div>
                      <StatusBadge status={app.status} />
                    </div>

                    {app.recruiter_notes && (
                      <div className="mt-4 rounded-xl border border-[#E4D5C7] bg-[#F7F1E9]/70 p-3.5 text-xs text-[#59483E]">
                        <span className="font-semibold text-[#41261E]">
                          Recruiter Update:{' '}
                        </span>
                        {app.recruiter_notes}
                      </div>
                    )}
                  </TiltCard>
                </motion.div>
              ))
            )}
          </div>
        </div>
      )}

      {/* 4. SAVED JOBS */}
      {activeTab === 'saved' && (
        <div className="space-y-4">
          {mySavedJobs.length === 0 ? (
            <div className="rounded-2xl border border-[#E4D5C7] bg-[#FFFDF9] p-10 text-center text-sm text-[#88766A]">
              You have no bookmarked roles yet. Explore Find Jobs to save roles with personal reminders.
            </div>
          ) : (
            mySavedJobs.map((saved) => (
              <TiltCard
                key={saved.saved_id}
                maxTilt={0}
                scale={1.005}
                className="rounded-2xl border border-[#E4D5C7] bg-[#FFFDF9] p-6"
              >
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div>
                    <p className="text-xs font-semibold text-[#926142]">
                      {saved.job.company_name} • Saved {saved.saved_date}
                    </p>
                    <h3 className="mt-1 font-editorial text-xl font-semibold text-[#41261E]">
                      {saved.job.job_title}
                    </h3>
                    <p className="mt-1 text-xs text-[#59483E]">
                      {saved.job.location} • {saved.job.salary}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => openApplyModal(saved.job)}
                      disabled={myJobIds.has(saved.job_id)}
                      className="rounded-xl bg-[#926142] px-4 py-2 text-xs font-semibold text-[#FFFDF9] disabled:opacity-50"
                    >
                      {myJobIds.has(saved.job_id) ? 'Applied' : 'Apply Directly'}
                    </button>
                    <button
                      type="button"
                      data-variant="destructive"
                      onClick={() => toggleSaveJob(saved.job_id)}
                      className="rounded-xl border border-[#E4D5C7] p-2 text-[#88766A]"
                      aria-label="Remove saved job"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>

                {editingSavedId === saved.saved_id ? (
                  <div className="mt-4 space-y-3 rounded-xl border border-[#E4D5C7] bg-[#F7F1E9] p-4">
                    <textarea
                      rows={2}
                      value={savedNotesDraft.notes}
                      onChange={(e) =>
                        setSavedNotesDraft((p) => ({ ...p, notes: e.target.value }))
                      }
                      placeholder="Personal notes..."
                      className="w-full rounded-lg border border-[#E4D5C7] bg-[#FFFDF9] px-3 py-2 text-xs text-[#41261E]"
                    />
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div className="flex items-center gap-2 text-xs">
                        <Calendar className="h-4 w-4 text-[#926142]" />
                        <span>Reminder:</span>
                        <input
                          type="date"
                          value={savedNotesDraft.reminder_date}
                          onChange={(e) =>
                            setSavedNotesDraft((p) => ({
                              ...p,
                              reminder_date: e.target.value,
                            }))
                          }
                          className="rounded-lg border border-[#E4D5C7] bg-[#FFFDF9] px-2.5 py-1 text-xs"
                        />
                      </div>
                      <div className="flex gap-2">
                        <button
                          type="button"
                          onClick={() => setEditingSavedId(null)}
                          className="rounded-lg border border-[#E4D5C7] bg-[#FFFDF9] px-3 py-1.5 text-xs font-semibold"
                        >
                          Cancel
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            updateSavedJobNotes(saved.saved_id, savedNotesDraft);
                            setEditingSavedId(null);
                          }}
                          className="rounded-lg bg-[#926142] px-3 py-1.5 text-xs font-semibold text-[#FFFDF9]"
                        >
                          Save Notes
                        </button>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-xl bg-[#F7F1E9]/70 px-4 py-3 text-xs">
                    <div className="space-y-1">
                      <p className="text-[#59483E]">
                        <strong className="text-[#41261E]">Notes:</strong>{' '}
                        {saved.notes || 'No personal notes added.'}
                      </p>
                      {saved.reminder_date && (
                        <p className="text-[#926142]">
                          Reminder set for {saved.reminder_date}
                        </p>
                      )}
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setEditingSavedId(saved.saved_id);
                        setSavedNotesDraft({
                          notes: saved.notes || '',
                          reminder_date: saved.reminder_date || '',
                        });
                      }}
                      className="rounded-lg border border-[#E4D5C7] bg-[#FFFDF9] px-3 py-1.5 text-xs font-semibold text-[#926142]"
                    >
                      Edit Notes / Reminder
                    </button>
                  </div>
                )}
              </TiltCard>
            ))
          )}
        </div>
      )}

      {/* 5. ASSESSMENTS */}
      {activeTab === 'assessments' && (
        <div className="grid gap-4 md:grid-cols-2">
          {myAssessments.map((assessment) => {
            const job = jobListingsView.find((j) => j.job_id === assessment.job_id);
            const completed = assessment.candidate_status === 'Completed';
            return (
              <TiltCard
                key={assessment.assessment_id}
                maxTilt={3}
                scale={1.008}
                className="rounded-2xl border border-[#E4D5C7] bg-[#FFFDF9] p-6"
              >
                <div className="flex h-full flex-col justify-between">
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <span className="text-xs font-semibold text-[#926142]">
                        {assessment.job_title || job?.job_title || 'Assigned Assessment'}
                      </span>
                      <StatusBadge status={assessment.candidate_status} />
                    </div>
                    <h3 className="mt-2 font-editorial text-xl font-semibold text-[#41261E]">
                      {assessment.assessment_title}
                    </h3>
                    <p className="mt-2 text-sm text-[#59483E]">{assessment.description}</p>
                    <div className="mt-4 flex flex-wrap gap-3 text-xs text-[#59483E]">
                      <span className="inline-flex items-center gap-1 rounded-lg bg-[#F7F1E9] px-2.5 py-1">
                        <Clock className="h-3.5 w-3.5 text-[#926142]" />
                        {ASSESSMENT_DURATION_MINUTES} mins • 10 questions
                      </span>
                      <span className="rounded-lg bg-[#F7F1E9] px-2.5 py-1">
                        Total Marks: {assessment.total_marks} (Pass: {assessment.passing_marks})
                      </span>
                    </div>
                  </div>

                  <div className="mt-5 flex items-center justify-between border-t border-[#E4D5C7] pt-4">
                    {completed ? (
                      <span className="text-sm font-semibold text-[#879078]">
                        Score Recorded: {assessment.score} / {assessment.total_marks}
                      </span>
                    ) : (
                      <span className="text-xs text-[#88766A]">{assessment.assessment_type}</span>
                    )}
                    <MagneticButton
                      onClick={() => setRunningAssessment(assessment)}
                      className="rounded-xl bg-[#926142] px-4 py-2 text-xs font-semibold text-[#FFFDF9] hover:bg-[#6B412C]"
                    >
                      <Play className="h-3.5 w-3.5" />
                      {completed ? 'Review / Retake' : 'Launch Assessment'}
                    </MagneticButton>
                  </div>
                </div>
              </TiltCard>
            );
          })}
        </div>
      )}

      {/* 6. JOB OFFERS */}
      {activeTab === 'offers' && (
        <div className="space-y-6">
          {/* Offer Summary Stat Cards */}
          <div className="grid gap-4 sm:grid-cols-3">
            {[
              { label: 'Total Offers', value: myOffers.length, sub: 'Extended via JobPortal' },
              {
                label: 'Pending Decision',
                value: myOffers.filter((o) => o.offer_status === 'Pending').length,
                sub: 'Awaiting your response',
              },
              {
                label: 'Accepted Offers',
                value: myOffers.filter((o) => o.offer_status === 'Accepted').length,
                sub: 'Confirmed placements',
              },
            ].map((stat) => (
              <TiltCard
                key={stat.label}
                maxTilt={3}
                scale={1.01}
                className="rounded-2xl border border-[#E4D5C7] bg-[#FFFDF9] p-5 shadow-xs"
              >
                <p className="text-xs font-semibold uppercase tracking-wider text-[#88766A]">
                  {stat.label}
                </p>
                <p className="mt-2 font-editorial text-3xl font-bold text-[#41261E]">
                  <AnimatedCounter target={stat.value} duration={600} />
                </p>
                <p className="mt-1 text-xs text-[#59483E]">{stat.sub}</p>
              </TiltCard>
            ))}
          </div>

          {myOffers.length === 0 ? (
            <TiltCard
              maxTilt={0}
              scale={1.002}
              className="rounded-2xl border border-[#E4D5C7] bg-[#FFFDF9] p-10 text-center text-sm text-[#88766A]"
            >
              No formal job offers received yet.
            </TiltCard>
          ) : (
            <div className="space-y-4">
              {myOffers.map((offer, idx) => (
                <motion.div
                  key={offer.offer_id}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.3, delay: idx * 0.05 }}
                >
                  <TiltCard
                    maxTilt={3}
                    scale={1.008}
                    className="rounded-2xl border border-[#BE8352]/45 bg-[#FFFDF9] p-6"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-4">
                      <div>
                        <p className="text-xs font-semibold uppercase tracking-wider text-[#926142]">
                          {offer.application?.company_name || offer.company_name}
                        </p>
                        <h3 className="mt-1 font-editorial text-2xl font-semibold text-[#41261E]">
                          {offer.application?.job_title || offer.job_title}
                        </h3>
                        <p className="mt-2 text-lg font-bold text-[#926142]">
                          {offer.offered_salary}
                        </p>
                      </div>
                      <StatusBadge status={offer.offer_status} />
                    </div>

                    <div className="mt-4 grid gap-3 rounded-xl bg-[#F7F1E9] p-4 text-xs sm:grid-cols-2">
                      <div>
                        <span className="text-[#88766A]">Proposed Joining Date:</span>{' '}
                        <strong className="text-[#41261E]">{offer.joining_date}</strong>
                      </div>
                      <div>
                        <span className="text-[#88766A]">Offer Expiry Date:</span>{' '}
                        <strong className="text-[#41261E]">{offer.offer_expiry_date}</strong>
                      </div>
                    </div>

                    {offer.offer_status === 'Pending' && (
                      <div className="mt-5 flex flex-wrap gap-3">
                        <MagneticButton
                          data-variant="accept"
                          onClick={() => respondToOffer(offer.offer_id, 'Accepted')}
                          className="rounded-xl bg-[#879078] px-5 py-2.5 text-xs font-semibold text-[#FFFDF9]"
                        >
                          <CheckCircle2 className="h-4 w-4" />
                          Accept Offer
                        </MagneticButton>
                        <button
                          type="button"
                          data-variant="destructive"
                          onClick={() => respondToOffer(offer.offer_id, 'Declined')}
                          className="inline-flex items-center gap-1.5 rounded-xl border border-[#E4D5C7] bg-[#FFFDF9] px-5 py-2.5 text-xs font-semibold text-[#6B412C]"
                        >
                          <XCircle className="h-4 w-4" />
                          Decline Offer
                        </button>
                      </div>
                    )}
                  </TiltCard>
                </motion.div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* 7. NOTIFICATIONS */}
      {activeTab === 'notifications' && (
        <div className="space-y-6">
          {/* Notification Summary Cards */}
          <div className="grid gap-4 sm:grid-cols-3">
            {[
              { label: 'Total Alerts', value: myNotifications.length, sub: 'All activity updates' },
              { label: 'Unread', value: unreadCount, sub: 'Requires attention' },
              {
                label: 'Reviewed',
                value: myNotifications.length - unreadCount,
                sub: 'Marked as read',
              },
            ].map((stat) => (
              <TiltCard
                key={stat.label}
                maxTilt={3}
                scale={1.01}
                className="rounded-2xl border border-[#E4D5C7] bg-[#FFFDF9] p-5 shadow-xs"
              >
                <p className="text-xs font-semibold uppercase tracking-wider text-[#88766A]">
                  {stat.label}
                </p>
                <p className="mt-2 font-editorial text-3xl font-bold text-[#41261E]">
                  <AnimatedCounter target={stat.value} duration={600} />
                </p>
                <p className="mt-1 text-xs text-[#59483E]">{stat.sub}</p>
              </TiltCard>
            ))}
          </div>

          <TiltCard
            maxTilt={0}
            scale={1.002}
            sheenOpacity={0.5}
            className="rounded-2xl border border-[#E4D5C7] bg-[#FFFDF9] p-4"
          >
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex gap-2">
                {['all', 'unread'].map((f) => (
                  <button
                    key={f}
                    type="button"
                    onClick={() => setNotifFilter(f)}
                    className={`rounded-full px-3.5 py-1.5 text-xs font-semibold capitalize transition ${
                      notifFilter === f
                        ? 'bg-[#926142] text-[#FFFDF9]'
                        : 'border border-[#E4D5C7] bg-[#F7F1E9]/60 text-[#59483E]'
                    }`}
                  >
                    {f}
                  </button>
                ))}
              </div>
              <button
                type="button"
                onClick={() => markAllNotificationsRead(userId)}
                className="rounded-xl border border-[#E4D5C7] bg-[#FFFDF9] px-3 py-1.5 text-xs font-semibold text-[#926142]"
              >
                Mark All Read
              </button>
            </div>
          </TiltCard>

          <div className="space-y-3">
            {myNotifications
              .filter((n) => (notifFilter === 'unread' ? !n.is_read : true))
              .map((notif, idx) => (
                <motion.div
                  key={notif.notification_id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.28, delay: idx * 0.04 }}
                >
                  <TiltCard
                    maxTilt={2}
                    scale={1.005}
                    className={`rounded-2xl border p-5 ${
                      notif.is_read
                        ? 'border-[#E4D5C7] bg-[#FFFDF9]'
                        : 'border-[#BE8352] bg-[#EDE2D6]/45'
                    }`}
                  >
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="rounded-md bg-[#FFFDF9] px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[#926142] ring-1 ring-[#E4D5C7]">
                            {notif.notification_type}
                          </span>
                          <span className="text-xs text-[#88766A]">
                            Ref #{notif.related_id}
                          </span>
                        </div>
                        <h4 className="mt-2 text-sm font-semibold text-[#41261E]">
                          {notif.title}
                        </h4>
                        <p className="mt-1 text-xs text-[#59483E]">{notif.message}</p>
                      </div>
                      {!notif.is_read && (
                        <button
                          type="button"
                          onClick={() => markNotificationRead(notif.notification_id)}
                          className="rounded-lg border border-[#E4D5C7] bg-[#FFFDF9] px-3 py-1.5 text-xs font-semibold text-[#926142] hover:border-[#926142]"
                        >
                          Mark as Read
                        </button>
                      )}
                    </div>
                  </TiltCard>
                </motion.div>
              ))}
          </div>
        </div>
      )}

      {/* 8. PROFILE, RESUMES & SKILLS */}
      {activeTab === 'profile' && <SeekerProfileTab />}

      {/* 9. SETTINGS */}
      {activeTab === 'settings' && (
        <div className="grid gap-6 lg:grid-cols-2">
          <div className="space-y-6">
            <TiltCard
              maxTilt={0}
              scale={1.003}
              sheenOpacity={0.65}
              className="rounded-2xl border border-[#E4D5C7] bg-[#FFFDF9] p-6"
            >
              <h2 className="font-editorial text-xl font-semibold text-[#41261E]">
                Account Preferences
              </h2>
              <p className="mt-1 text-xs text-[#88766A]">
                Control recruiter discoverability for your candidate profile.
              </p>
              <div className="mt-5 space-y-3 text-sm">
                <div className="rounded-xl border border-[#E4D5C7] bg-[#F7F1E9]/60 px-4 py-3 text-xs">
                  <span className="text-[#88766A]">Signed-in Account: </span>
                  <strong className="text-[#41261E]">
                    {currentUser?.email || activeSeeker?.email || 'Not signed in'}
                  </strong>
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[#59483E]">
                    Profile Visibility
                  </label>
                  <select
                    value={settingsForm.profile_visibility}
                    onChange={(e) => {
                      const val = e.target.value;
                      setSettingsForm((p) => ({ ...p, profile_visibility: val }));
                      updateSeekerProfile({ profile_visibility: val });
                    }}
                    className="w-full rounded-xl border border-[#E4D5C7] bg-[#FFFDF9] px-3.5 py-2.5 text-sm text-[#41261E]"
                  >
                    <option value="public">Visible to Verified Recruiters</option>
                    <option value="applied_only">Visible Only When I Apply</option>
                    <option value="hidden">Private / Paused</option>
                  </select>
                </div>
              </div>
            </TiltCard>

            <TiltCard
              maxTilt={0}
              scale={1.003}
              sheenOpacity={0.65}
              className="rounded-2xl border border-[#E4D5C7] bg-[#FFFDF9] p-6"
            >
              <h2 className="font-editorial text-xl font-semibold text-[#41261E]">
                Notification Preferences
              </h2>
              <div className="mt-5 space-y-3 text-sm">
                <label className="flex items-center justify-between rounded-xl border border-[#E4D5C7] bg-[#F7F1E9]/60 px-4 py-3">
                  <span>Email alerts for application status changes</span>
                  <input
                    type="checkbox"
                    checked={settingsForm.email_alerts}
                    onChange={(e) =>
                      setSettingsForm((p) => ({ ...p, email_alerts: e.target.checked }))
                    }
                    className="accent-[#926142]"
                  />
                </label>
                <label className="flex items-center justify-between rounded-xl border border-[#E4D5C7] bg-[#F7F1E9]/60 px-4 py-3">
                  <span>Interview & assessment deadline reminders</span>
                  <input
                    type="checkbox"
                    checked={settingsForm.interview_reminders}
                    onChange={(e) =>
                      setSettingsForm((p) => ({
                        ...p,
                        interview_reminders: e.target.checked,
                      }))
                    }
                    className="accent-[#926142]"
                  />
                </label>
              </div>
            </TiltCard>
          </div>

          <TiltCard
            maxTilt={0}
            scale={1.003}
            sheenOpacity={0.65}
            className="h-fit rounded-2xl border border-[#E4D5C7] bg-[#FFFDF9] p-6"
          >
            <h2 className="font-editorial text-xl font-semibold text-[#41261E]">
              Change Password
            </h2>
            <p className="mt-1 text-xs text-[#88766A]">
              Keep your JobPortal credentials secure.
            </p>
            <form onSubmit={handlePasswordUpdate} className="mt-5 space-y-4">
              <div>
                <label className="mb-1 block text-xs font-semibold uppercase tracking-wider text-[#59483E]">
                  Current Password
                </label>
                <input
                  type="password"
                  required
                  value={settingsForm.current_password}
                  onChange={(e) =>
                    setSettingsForm((p) => ({
                      ...p,
                      current_password: e.target.value,
                    }))
                  }
                  className="w-full rounded-xl border border-[#E4D5C7] bg-[#FFFDF9] px-3.5 py-2.5 text-sm text-[#41261E]"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold uppercase tracking-wider text-[#59483E]">
                  New Password
                </label>
                <input
                  type="password"
                  required
                  minLength={6}
                  value={settingsForm.new_password}
                  onChange={(e) =>
                    setSettingsForm((p) => ({ ...p, new_password: e.target.value }))
                  }
                  className="w-full rounded-xl border border-[#E4D5C7] bg-[#FFFDF9] px-3.5 py-2.5 text-sm text-[#41261E]"
                />
              </div>
              <MagneticButton
                type="submit"
                className="rounded-xl bg-[#926142] px-5 py-2.5 text-sm font-semibold text-[#FFFDF9] hover:bg-[#6B412C]"
              >
                Update Password
              </MagneticButton>
            </form>
          </TiltCard>
        </div>
      )}

      {/* Apply Modal */}
      <Modal
        open={Boolean(applyJob)}
        onClose={() => setApplyJob(null)}
        title={`Apply to ${applyJob?.job_title || ''}`}
        subtitle={applyJob ? `${applyJob.company_name} • ${applyJob.salary}` : ''}
      >
        <form onSubmit={handleApplySubmit} className="space-y-4">
          <div>
            <label className="mb-1 block text-xs font-semibold uppercase tracking-wider text-[#59483E]">
              Select or Upload Resume
            </label>
            <div className="relative w-full">
              {applyResumeFile ? (
                <div className="flex w-full items-center justify-between gap-2 rounded-xl border border-[#BE8352] bg-[#EDE2D6]/50 px-3.5 py-2.5 pr-11 text-sm text-[#41261E]">
                  <span className="truncate font-medium">{applyResumeFile.name}</span>
                  <button
                    type="button"
                    data-icon-toggle="true"
                    onClick={() => setApplyResumeFile(null)}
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
                  {myResumes.map((r) => (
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
                  onChange={(e) => setApplyResumeFile(e.target.files?.[0] || null)}
                  className="sr-only"
                />
              </label>
            </div>
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold uppercase tracking-wider text-[#59483E]">
              Cover Letter
            </label>
            <textarea
              rows={4}
              required
              value={coverLetter}
              onChange={(e) => setCoverLetter(e.target.value)}
              className="w-full rounded-xl border border-[#E4D5C7] bg-[#FFFDF9] px-3.5 py-2.5 text-sm text-[#41261E]"
            />
          </div>
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setApplyJob(null)}
              className="rounded-xl border border-[#E4D5C7] px-4 py-2 text-sm font-semibold text-[#59483E]"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={applySubmitting}
              className="rounded-xl bg-[#926142] px-5 py-2 text-sm font-semibold text-[#FFFDF9] hover:bg-[#6B412C] disabled:opacity-60"
            >
              {applySubmitting ? 'Submitting...' : 'Submit Application'}
            </button>
          </div>
        </form>
      </Modal>

      {/* Interactive Assessment Timer Modal */}
      <AssessmentRunnerModal
        assessment={runningAssessment}
        onClose={() => setRunningAssessment(null)}
        onSubmitScore={submitAssessment}
      />
    </DashboardShell>
  );
}
