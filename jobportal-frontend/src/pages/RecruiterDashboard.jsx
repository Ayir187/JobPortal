import { useState, useMemo, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  LayoutDashboard,
  Briefcase,
  PlusCircle,
  Users,
  Inbox,
  CalendarClock,
  ClipboardList,
  Bell,
  Building2,
  Settings,
  Pencil,
  Trash2,
  ShieldCheck,
  FileText,
  Gift,
  Video,
  CheckCircle2,
  Lock,
  Unlock,
  MapPin,
  Clock,
} from 'lucide-react';
import DashboardShell from '../components/DashboardShell';
import StatusBadge from '../components/StatusBadge';
import TiltCard from '../components/TiltCard';
import MagneticButton from '../components/MagneticButton';
import AnimatedCounter from '../components/AnimatedCounter';
import { Modal } from '../components/Modal';
import RecruiterCompanyTab from '../components/recruiter/RecruiterCompanyTab';
import { useApp, isRecruiterRole } from '../context/AppContext';

const PIPELINE_STATES = ['Applied', 'Under Review', 'Shortlisted', 'Selected', 'Rejected'];

export default function RecruiterDashboard() {
  const navigate = useNavigate();
  const {
    isLiveApi,
    refreshRecruiterOverview,
    currentUser,
    activeRecruiter,
    activeCompany,
    categories,
    recruiterJobListingsView,
    jobSeekers,
    resumes,
    candidateSkills,
    candidateApplicationsView,
    interviews,
    assessments,
    notifications,
    recruitmentSummaryView,
    createJob,
    updateJob,
    deleteJob,
    updateApplication,
    scheduleInterview,
    updateInterview,
    createAssessment,
    sendJobOffer,
    markNotificationRead,
    markAllNotificationsRead,
    logoutUser,
    changeUserPassword,
    addToast,
  } = useApp();

  const [activeTab, setActiveTab] = useState('overview');

  // Manage Jobs filters & edit modal
  const [manageSearch, setManageSearch] = useState('');
  const [manageStatusFilter, setManageStatusFilter] = useState('All');
  const [manageCatFilter, setManageCatFilter] = useState('All');
  const [editingJob, setEditingJob] = useState(null);

  // Post New Job form
  const [newJobForm, setNewJobForm] = useState({
    job_title: '',
    category_id: 1,
    location: '',
    salary: '₹24 – 32 LPA',
    job_type: 'Full-Time',
    experience_required: '3–5 Years',
    deadline: '2027-02-15',
    description: '',
    requirements: '',
  });

  // Candidates directory search & preview
  const [candidateQuery, setCandidateQuery] = useState('');
  const [previewCandidate, setPreviewCandidate] = useState(null);

  // Applications filter, detail viewer & Send Offer modal
  const [appJobFilter, setAppJobFilter] = useState('All');
  const [selectedApp, setSelectedApp] = useState(null);
  const [notesDraft, setNotesDraft] = useState('');
  const [offerModalApp, setOfferModalApp] = useState(null);
  const [offerForm, setOfferForm] = useState({
    offered_salary: '₹28 LPA',
    joining_date: '2027-01-25',
    offer_expiry_date: '2027-01-05',
  });

  // Interviews scheduling & feedback
  const [interviewModalOpen, setInterviewModalOpen] = useState(false);
  const [interviewForm, setInterviewForm] = useState({
    application_id: '',
    interview_date: '2026-12-23T11:00',
    interview_type: 'Technical Deep Dive',
    interview_mode: 'Video Call',
    meeting_link: 'https://meet.nexatech.in/panel-session',
  });
  const [editingInterview, setEditingInterview] = useState(null);

  // Assessments builder
  const [assessmentModalOpen, setAssessmentModalOpen] = useState(false);
  const [assessmentForm, setAssessmentForm] = useState({
    job_id: recruiterJobListingsView[0]?.job_id || 1,
    assessment_title: '',
    description: '',
    assessment_type: 'Technical Case Study',
    total_marks: 100,
    passing_marks: 70,
    duration_minutes: 60,
  });

  // Notifications filter
  const [notifFilter, setNotifFilter] = useState('all');

  // Settings form
  const [settingsForm, setSettingsForm] = useState({
    digest_emails: true,
    auto_acknowledge: true,
    current_password: '',
    new_password: '',
  });

  const userId = currentUser?.user_id || activeRecruiter?.user_id || 2;
  const recruiterId = activeRecruiter?.recruiter_id || 1;
  const recruiterUserId =
    currentUser?.user_id && isRecruiterRole(currentUser.role)
      ? currentUser.user_id
      : null;

  useEffect(() => {
    if (isLiveApi) {
      refreshRecruiterOverview(
        recruiterUserId ? { userId: recruiterUserId } : { recruiterId }
      );
    }
  }, [isLiveApi, recruiterUserId, recruiterId, refreshRecruiterOverview]);
  const recruiterNotifications = useMemo(
    () => notifications.filter((n) => n.user_id === userId || n.user_id === 2),
    [notifications, userId]
  );
  const unreadCount = recruiterNotifications.filter((n) => !n.is_read).length;

  const filteredCandidates = useMemo(() => {
    const q = candidateQuery.trim().toLowerCase();
    return jobSeekers.filter((seeker) => {
      if (!q) return true;
      const skills = candidateSkills
        .filter((s) => s.seeker_id === seeker.seeker_id)
        .map((s) => s.skill_name.toLowerCase())
        .join(' ');
      return (
        `${seeker.first_name} ${seeker.last_name}`.toLowerCase().includes(q) ||
        (seeker.qualification || '').toLowerCase().includes(q) ||
        (seeker.headline || '').toLowerCase().includes(q) ||
        skills.includes(q)
      );
    });
  }, [jobSeekers, candidateSkills, candidateQuery]);

  const filteredManageJobs = useMemo(() => {
    const q = manageSearch.trim().toLowerCase();
    return recruiterJobListingsView.filter((job) => {
      const matchQ =
        !q ||
        job.job_title.toLowerCase().includes(q) ||
        job.location.toLowerCase().includes(q);
      const matchStatus =
        manageStatusFilter === 'All' || job.status === manageStatusFilter;
      const matchCat =
        manageCatFilter === 'All' || job.category_name === manageCatFilter;
      return matchQ && matchStatus && matchCat;
    });
  }, [recruiterJobListingsView, manageSearch, manageStatusFilter, manageCatFilter]);

  const filteredApplications = useMemo(() => {
    if (appJobFilter === 'All') return candidateApplicationsView;
    return candidateApplicationsView.filter(
      (a) => String(a.job_id) === String(appJobFilter)
    );
  }, [candidateApplicationsView, appJobFilter]);

  const handlePublishJob = async (e) => {
    e.preventDefault();
    await createJob({
      ...newJobForm,
      category_id: Number(newJobForm.category_id),
    });
    setNewJobForm({
      job_title: '',
      category_id: 1,
      location: '',
      salary: '₹24 – 32 LPA',
      job_type: 'Full-Time',
      experience_required: '3–5 Years',
      deadline: '2027-02-15',
      description: '',
      requirements: '',
    });
    setActiveTab('manage-jobs');
  };

  const handleCreateAssessment = async (e) => {
    e.preventDefault();
    await createAssessment({
      ...assessmentForm,
      job_id: Number(assessmentForm.job_id),
      total_marks: Number(assessmentForm.total_marks),
      passing_marks: Number(assessmentForm.passing_marks),
      duration_minutes: Number(assessmentForm.duration_minutes),
    });
    setAssessmentForm({
      job_id: recruiterJobListingsView[0]?.job_id || 1,
      assessment_title: '',
      description: '',
      assessment_type: 'Technical Case Study',
      total_marks: 100,
      passing_marks: 70,
      duration_minutes: 60,
    });
    setAssessmentModalOpen(false);
  };

  const handleSendOffer = async (e) => {
    e.preventDefault();
    if (!offerModalApp) return;
    await sendJobOffer({
      application_id: offerModalApp.application_id,
      ...offerForm,
    });
    setOfferModalApp(null);
  };

  const handlePasswordSave = async (e) => {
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
    { id: 'overview', label: 'Overview', subtitle: 'Hiring pipeline and recruitment metrics', icon: LayoutDashboard },
    {
      id: 'manage-jobs',
      label: 'Manage Jobs',
      subtitle: 'Edit, pause, reopen or delete roles',
      icon: Briefcase,
      badge: recruiterJobListingsView.length,
    },
    { id: 'post-job', label: 'Post New Job', subtitle: 'Publish a new role for candidates', icon: PlusCircle },
    { id: 'candidates', label: 'Candidates', subtitle: 'Search talent & verified skills', icon: Users },
    {
      id: 'applications',
      label: 'Applications',
      subtitle: 'Screen resumes, notes & send offers',
      icon: Inbox,
      badge: candidateApplicationsView.length,
    },
    {
      id: 'interviews',
      label: 'Interviews',
      subtitle: 'Schedule panels & log feedback',
      icon: CalendarClock,
    },
    {
      id: 'assessments',
      label: 'Assessments',
      subtitle: 'Create & manage job evaluations',
      icon: ClipboardList,
    },
    { id: 'notifications', label: 'Notifications', subtitle: 'Applicant & interview activity', icon: Bell },
    {
      id: 'company',
      label: 'Company & Profile',
      subtitle: 'Manage your organization and recruiter profile',
      icon: Building2,
    },
    { id: 'settings', label: 'Settings', subtitle: 'Preferences & account password', icon: Settings },
  ];

  return (
    <DashboardShell
      portalLabel="Recruiter"
      userDisplayName={
        `${activeRecruiter?.first_name || currentUser?.first_name || 'Recruiter'} ${activeRecruiter?.last_name || currentUser?.last_name || ''}`.trim()
      }
      userRoleLabel={`${activeRecruiter?.designation || 'Recruiter'} • ${activeCompany?.company_name || 'Hiring Workspace'}`}
      navItems={navItems}
      activeTab={activeTab}
      onSelectTab={setActiveTab}
      unreadNotificationsCount={unreadCount}
      onLogout={() => {
        logoutUser();
        navigate('/');
      }}
    >
      {/* 1. OVERVIEW (`vw_recruitment_summary`) */}
      {activeTab === 'overview' && (
        <div className="space-y-6">
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {[
              { label: 'Open Postings', value: recruitmentSummaryView.open_jobs, sub: `${recruitmentSummaryView.total_jobs} total roles` },
              { label: 'Total Applicants', value: recruitmentSummaryView.total_applications, sub: `${recruitmentSummaryView.shortlisted_count} shortlisted` },
              { label: 'Interviews Scheduled', value: recruitmentSummaryView.interviews_scheduled, sub: 'Upcoming panels' },
              { label: 'Offers Extended', value: recruitmentSummaryView.offers_sent, sub: `${recruitmentSummaryView.offers_accepted} accepted` },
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

          <div className="grid items-start gap-6 lg:grid-cols-12">
            {/* Recent Applicant Activity */}
            <TiltCard
              maxTilt={1.5}
              scale={1.004}
              className="h-fit self-start rounded-2xl border border-[#E4D5C7] bg-[#FFFDF9] p-6 lg:col-span-7"
            >
              <div className="mb-4 flex items-center justify-between">
                <h2 className="font-editorial text-lg font-semibold text-[#41261E]">
                  Recent Applicant Activity
                </h2>
                <button
                  type="button"
                  onClick={() => setActiveTab('applications')}
                  className="rounded-lg px-2.5 py-1 text-xs font-semibold text-[#926142]"
                >
                  Open Pipeline →
                </button>
              </div>
              {candidateApplicationsView.length === 0 ? (
                <p className="rounded-xl border border-[#E4D5C7] bg-[#F7F1E9]/60 p-4 text-xs text-[#88766A]">
                  No applicant activity yet. Publish a role to start receiving candidates.
                </p>
              ) : (
                <div className="space-y-3">
                  {candidateApplicationsView.slice(0, 4).map((app) => (
                    <div
                      key={app.application_id}
                      className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#E4D5C7] bg-[#F7F1E9]/60 p-4"
                    >
                      <div>
                        <p className="text-sm font-semibold text-[#41261E]">
                          {app.candidate_name}
                        </p>
                        <p className="text-xs text-[#59483E]">
                          {app.job_title} • Applied {app.applied_date}
                        </p>
                      </div>
                      <StatusBadge status={app.status} />
                    </div>
                  ))}
                </div>
              )}
            </TiltCard>

            {/* Active Postings & Scheduled Interviews */}
            <div className="space-y-4 lg:col-span-5">
              <TiltCard
                maxTilt={2}
                scale={1.006}
                className="rounded-2xl border border-[#E4D5C7] bg-[#FFFDF9] p-5"
              >
                <div className="flex items-center justify-between">
                  <h3 className="font-editorial text-lg font-semibold text-[#41261E]">
                    Active Postings
                  </h3>
                  <button
                    type="button"
                    onClick={() => setActiveTab('post-job')}
                    className="rounded-lg px-2.5 py-1 text-xs font-semibold text-[#926142]"
                  >
                    + Post Role
                  </button>
                </div>
                <div className="mt-3 space-y-2.5">
                  {recruiterJobListingsView.length === 0 ? (
                    <p className="rounded-xl bg-[#F7F1E9]/70 px-3.5 py-2.5 text-xs text-[#88766A]">
                      No active job postings yet.
                    </p>
                  ) : (
                    recruiterJobListingsView.slice(0, 3).map((job) => (
                      <div
                        key={job.job_id}
                        className="flex items-center justify-between rounded-xl bg-[#F7F1E9]/70 px-3.5 py-2.5 text-xs"
                      >
                        <div>
                          <p className="font-semibold text-[#41261E]">{job.job_title}</p>
                          <p className="text-[#88766A]">{job.applicant_count} applicants</p>
                        </div>
                        <StatusBadge status={job.status} />
                      </div>
                    ))
                  )}
                </div>
              </TiltCard>

              <TiltCard
                maxTilt={2}
                scale={1.006}
                className="rounded-2xl border border-[#E4D5C7] bg-[#FFFDF9] p-5"
              >
                <h3 className="font-editorial text-lg font-semibold text-[#41261E]">
                  Scheduled Interviews
                </h3>
                <div className="mt-3 space-y-2.5">
                  {interviews.length === 0 ? (
                    <p className="rounded-xl border border-[#E4D5C7] bg-[#F7F1E9]/65 p-3 text-xs text-[#88766A]">
                      No interviews scheduled yet.
                    </p>
                  ) : (
                    interviews.map((iv) => {
                      const app = candidateApplicationsView.find(
                        (a) => a.application_id === iv.application_id
                      );
                      return (
                        <div
                          key={iv.interview_id}
                          className="rounded-xl border border-[#E4D5C7] bg-[#F7F1E9]/65 p-3 text-xs"
                        >
                          <div className="flex items-center justify-between">
                            <span className="font-semibold text-[#41261E]">
                              {app?.candidate_name || `Candidate #${iv.application_id}`}
                            </span>
                            <StatusBadge status={iv.interview_status} />
                          </div>
                          <p className="mt-1 text-[#59483E]">
                            {iv.interview_type} • {iv.interview_date.replace('T', ' ')}
                          </p>
                        </div>
                      );
                    })
                  )}
                </div>
              </TiltCard>
            </div>
          </div>
        </div>
      )}

      {/* 2. MANAGE JOBS */}
      {activeTab === 'manage-jobs' && (
        <div className="space-y-6">
          {/* Summary Metric TiltCards */}
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {[
              { label: 'Total Mandates', value: recruiterJobListingsView.length, sub: 'Published roles' },
              {
                label: 'Open Roles',
                value: recruiterJobListingsView.filter((j) => j.status === 'Open').length,
                sub: 'Actively accepting applicants',
              },
              {
                label: 'Closed / Paused',
                value: recruiterJobListingsView.filter((j) => j.status !== 'Open').length,
                sub: 'Paused from public listing',
              },
              {
                label: 'Total Applicants',
                value: recruiterJobListingsView.reduce((sum, j) => sum + (j.applicant_count || 0), 0),
                sub: 'Across all mandates',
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
                  <AnimatedCounter target={stat.value} duration={650} />
                </p>
                <p className="mt-1 text-xs text-[#59483E]">{stat.sub}</p>
              </TiltCard>
            ))}
          </div>

          {/* Filter Bar TiltCard */}
          <TiltCard
            maxTilt={0}
            scale={1.002}
            sheenOpacity={0.55}
            className="rounded-2xl border border-[#E4D5C7] bg-[#FFFDF9] p-4"
          >
            <div className="grid gap-3 sm:grid-cols-12 sm:items-center">
              <input
                type="text"
                value={manageSearch}
                onChange={(e) => setManageSearch(e.target.value)}
                placeholder="Filter posted jobs by title or location..."
                className="rounded-xl border border-[#E4D5C7] bg-[#FFFDF9] px-3.5 py-2 text-sm text-[#41261E] focus:border-[#926142] focus:outline-none sm:col-span-4"
              />
              <select
                value={manageCatFilter}
                onChange={(e) => setManageCatFilter(e.target.value)}
                className="rounded-xl border border-[#E4D5C7] bg-[#FFFDF9] px-3.5 py-2 text-sm text-[#41261E] sm:col-span-3"
              >
                <option value="All">All Categories</option>
                {categories.map((c) => (
                  <option key={c.category_id} value={c.category_name}>
                    {c.category_name}
                  </option>
                ))}
              </select>
              <select
                value={manageStatusFilter}
                onChange={(e) => setManageStatusFilter(e.target.value)}
                className="rounded-xl border border-[#E4D5C7] bg-[#FFFDF9] px-3.5 py-2 text-sm text-[#41261E] sm:col-span-2"
              >
                <option value="All">All Statuses</option>
                <option value="Open">Open</option>
                <option value="Closed">Closed</option>
              </select>
              <div className="flex justify-end sm:col-span-3">
                <MagneticButton
                  onClick={() => setActiveTab('post-job')}
                  className="w-full rounded-xl bg-[#926142] px-4 py-2 text-xs font-semibold text-[#FFFDF9] hover:bg-[#6B412C] sm:w-auto"
                >
                  + Post New Job
                </MagneticButton>
              </div>
            </div>
          </TiltCard>

          {/* Job Posting Cards */}
          {recruiterJobListingsView.length === 0 ? (
            <TiltCard
              maxTilt={0}
              scale={1.002}
              className="rounded-2xl border border-[#E4D5C7] bg-[#FFFDF9] p-10 text-center text-sm text-[#88766A]"
            >
              No jobs posted yet. Click &apos;+ Post New Job&apos; to publish your first role.
            </TiltCard>
          ) : filteredManageJobs.length === 0 ? (
            <TiltCard
              maxTilt={0}
              scale={1.002}
              className="rounded-2xl border border-[#E4D5C7] bg-[#FFFDF9] p-10 text-center text-sm text-[#88766A]"
            >
              No job postings match your current filter.
            </TiltCard>
          ) : (
            <div className="grid gap-4 md:grid-cols-2">
              {filteredManageJobs.map((job, idx) => (
                <motion.div
                  key={job.job_id}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.3, delay: idx * 0.04 }}
                >
                  <TiltCard
                    maxTilt={2.5}
                    scale={1.006}
                    className="h-full rounded-2xl border border-[#E4D5C7] bg-[#FFFDF9] p-6"
                  >
                    <div className="flex h-full flex-col justify-between">
                      <div>
                        <div className="flex items-start justify-between gap-3">
                          <div>
                            <p className="text-xs font-semibold text-[#926142]">
                              {job.category_name} • Posted {job.posted_date}
                            </p>
                            <h3 className="mt-1 font-editorial text-xl font-semibold text-[#41261E]">
                              {job.job_title}
                            </h3>
                          </div>
                          <StatusBadge status={job.status} />
                        </div>

                        <div className="mt-3 flex flex-wrap gap-2 text-xs text-[#59483E]">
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
                          <span className="inline-flex items-center gap-1 rounded-lg bg-[#F7F1E9] px-2.5 py-1">
                            <Clock className="h-3.5 w-3.5 text-[#88766A]" />
                            Due {job.deadline}
                          </span>
                        </div>
                      </div>

                      <div className="mt-5 flex flex-wrap items-center justify-between gap-2 border-t border-[#E4D5C7] pt-4">
                        <button
                          type="button"
                          onClick={() => {
                            setAppJobFilter(String(job.job_id));
                            setActiveTab('applications');
                          }}
                          className="inline-flex items-center gap-1.5 rounded-xl border border-[#E4D5C7] bg-[#F7F1E9]/80 px-3 py-2 text-xs font-semibold text-[#926142]"
                        >
                          <Users className="h-3.5 w-3.5" />
                          <span>View Applicants ({job.applicant_count})</span>
                        </button>

                        <div className="flex flex-wrap items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => setEditingJob(job)}
                            className="inline-flex items-center gap-1 rounded-xl border border-[#E4D5C7] bg-[#FFFDF9] px-3 py-2 text-xs font-semibold text-[#41261E]"
                          >
                            <Pencil className="h-3.5 w-3.5" />
                            <span>Edit</span>
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              updateJob(job.job_id, {
                                status: job.status === 'Open' ? 'Closed' : 'Open',
                              })
                            }
                            className="inline-flex items-center gap-1 rounded-xl border border-[#E4D5C7] bg-[#FFFDF9] px-3 py-2 text-xs font-semibold text-[#926142]"
                          >
                            {job.status === 'Open' ? (
                              <>
                                <Lock className="h-3.5 w-3.5" />
                                <span>Close</span>
                              </>
                            ) : (
                              <>
                                <Unlock className="h-3.5 w-3.5" />
                                <span>Reopen</span>
                              </>
                            )}
                          </button>
                          <button
                            type="button"
                            data-variant="destructive"
                            onClick={() => deleteJob(job.job_id)}
                            className="inline-flex items-center gap-1 rounded-xl border border-[#E4D5C7] bg-[#FFFDF9] px-3 py-2 text-xs font-semibold text-[#6B412C]"
                            aria-label="Delete job"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                            <span>Delete</span>
                          </button>
                        </div>
                      </div>
                    </div>
                  </TiltCard>
                </motion.div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* 3. POST NEW JOB */}
      {activeTab === 'post-job' && (
        <TiltCard
          maxTilt={0}
          scale={1.002}
          sheenOpacity={0.55}
          className="rounded-2xl border border-[#E4D5C7] bg-[#FFFDF9] p-6"
        >
          <div className="mb-6 border-b border-[#E4D5C7] pb-4">
            <h2 className="font-editorial text-xl font-semibold text-[#41261E]">
              Publish New Role
            </h2>
            <p className="mt-1 text-xs text-[#88766A]">
              Posting under {activeCompany?.company_name || 'your organization'} ({`${activeRecruiter?.first_name || currentUser?.first_name || 'Recruiter'} ${activeRecruiter?.last_name || currentUser?.last_name || ''}`.trim()}).
            </p>
          </div>

          <form onSubmit={handlePublishJob} className="grid gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label className="mb-1 block text-xs font-semibold uppercase tracking-wider text-[#59483E]">
                Job Title
              </label>
              <input
                type="text"
                required
                value={newJobForm.job_title}
                onChange={(e) =>
                  setNewJobForm((p) => ({ ...p, job_title: e.target.value }))
                }
                placeholder="e.g., Senior Distributed Systems Engineer"
                className="w-full rounded-xl border border-[#E4D5C7] bg-[#FFFDF9] px-3.5 py-2.5 text-sm text-[#41261E]"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold uppercase tracking-wider text-[#59483E]">
                Category
              </label>
              <select
                value={newJobForm.category_id}
                onChange={(e) =>
                  setNewJobForm((p) => ({ ...p, category_id: e.target.value }))
                }
                className="w-full rounded-xl border border-[#E4D5C7] bg-[#FFFDF9] px-3.5 py-2.5 text-sm text-[#41261E]"
              >
                {categories.map((c) => (
                  <option key={c.category_id} value={c.category_id}>
                    {c.category_name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold uppercase tracking-wider text-[#59483E]">
                Job Type
              </label>
              <select
                value={newJobForm.job_type}
                onChange={(e) =>
                  setNewJobForm((p) => ({ ...p, job_type: e.target.value }))
                }
                className="w-full rounded-xl border border-[#E4D5C7] bg-[#FFFDF9] px-3.5 py-2.5 text-sm text-[#41261E]"
              >
                <option value="Full-Time">Full-Time</option>
                <option value="Remote">Remote</option>
                <option value="Contract">Contract</option>
                <option value="Internship">Internship</option>
              </select>
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold uppercase tracking-wider text-[#59483E]">
                Location (`location`)
              </label>
              <input
                type="text"
                required
                value={newJobForm.location}
                onChange={(e) =>
                  setNewJobForm((p) => ({ ...p, location: e.target.value }))
                }
                placeholder="Bengaluru, Karnataka (Hybrid)"
                className="w-full rounded-xl border border-[#E4D5C7] bg-[#FFFDF9] px-3.5 py-2.5 text-sm text-[#41261E]"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold uppercase tracking-wider text-[#59483E]">
                Compensation (₹ LPA)
              </label>
              <input
                type="text"
                required
                value={newJobForm.salary}
                onChange={(e) =>
                  setNewJobForm((p) => ({ ...p, salary: e.target.value }))
                }
                placeholder="₹24 – 32 LPA"
                className="w-full rounded-xl border border-[#E4D5C7] bg-[#FFFDF9] px-3.5 py-2.5 text-sm text-[#41261E]"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold uppercase tracking-wider text-[#59483E]">
                Experience Required
              </label>
              <input
                type="text"
                value={newJobForm.experience_required}
                onChange={(e) =>
                  setNewJobForm((p) => ({ ...p, experience_required: e.target.value }))
                }
                placeholder="3–5 Years"
                className="w-full rounded-xl border border-[#E4D5C7] bg-[#FFFDF9] px-3.5 py-2.5 text-sm text-[#41261E]"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold uppercase tracking-wider text-[#59483E]">
                Application Deadline
              </label>
              <input
                type="date"
                value={newJobForm.deadline}
                onChange={(e) =>
                  setNewJobForm((p) => ({ ...p, deadline: e.target.value }))
                }
                className="w-full rounded-xl border border-[#E4D5C7] bg-[#FFFDF9] px-3.5 py-2.5 text-sm text-[#41261E]"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="mb-1 block text-xs font-semibold uppercase tracking-wider text-[#59483E]">
                Role Description
              </label>
              <textarea
                rows={3}
                required
                value={newJobForm.description}
                onChange={(e) =>
                  setNewJobForm((p) => ({ ...p, description: e.target.value }))
                }
                className="w-full rounded-xl border border-[#E4D5C7] bg-[#FFFDF9] px-3.5 py-2.5 text-sm text-[#41261E]"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="mb-1 block text-xs font-semibold uppercase tracking-wider text-[#59483E]">
                Requirements
              </label>
              <textarea
                rows={2}
                required
                value={newJobForm.requirements}
                onChange={(e) =>
                  setNewJobForm((p) => ({ ...p, requirements: e.target.value }))
                }
                className="w-full rounded-xl border border-[#E4D5C7] bg-[#FFFDF9] px-3.5 py-2.5 text-sm text-[#41261E]"
              />
            </div>

            <div className="flex justify-end sm:col-span-2">
              <MagneticButton
                type="submit"
                className="rounded-xl bg-[#926142] px-6 py-2.5 text-sm font-semibold text-[#FFFDF9] hover:bg-[#6B412C]"
              >
                Publish Job Posting
              </MagneticButton>
            </div>
          </form>
        </TiltCard>
      )}

      {/* 4. CANDIDATES DIRECTORY */}
      {activeTab === 'candidates' && (
        <div className="space-y-5">
          <TiltCard
            maxTilt={0}
            scale={1.002}
            sheenOpacity={0.5}
            className="rounded-2xl border border-[#E4D5C7] bg-[#FFFDF9] p-4"
          >
            <input
              type="text"
              value={candidateQuery}
              onChange={(e) => setCandidateQuery(e.target.value)}
              placeholder="Search candidates by name, qualification, or verified skill..."
              className="w-full rounded-xl border border-[#E4D5C7] bg-[#FFFDF9] px-4 py-2.5 text-sm text-[#41261E] focus:border-[#926142] focus:outline-none"
            />
          </TiltCard>

          {filteredCandidates.length === 0 ? (
            <TiltCard
              maxTilt={0}
              scale={1.002}
              className="rounded-2xl border border-[#E4D5C7] bg-[#FFFDF9] p-10 text-center text-sm text-[#88766A]"
            >
              No registered candidates match your current search.
            </TiltCard>
          ) : (
          <div className="grid gap-4 md:grid-cols-2">
            {filteredCandidates.map((seeker) => {
              const skills = candidateSkills.filter(
                (s) => s.seeker_id === seeker.seeker_id
              );
              const defResume =
                resumes.find((r) => r.seeker_id === seeker.seeker_id && r.is_default) ||
                resumes.find((r) => r.seeker_id === seeker.seeker_id);
              const metaLine = [seeker.qualification, seeker.address]
                .filter(Boolean)
                .join(' • ');
              return (
                <TiltCard
                  key={seeker.seeker_id}
                  maxTilt={3}
                  scale={1.008}
                  className="rounded-2xl border border-[#E4D5C7] bg-[#FFFDF9] p-6"
                >
                  <div className="flex h-full flex-col justify-between">
                    <div>
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <h3 className="font-editorial text-xl font-semibold text-[#41261E]">
                            {seeker.first_name} {seeker.last_name}
                          </h3>
                          <p className="text-xs font-medium text-[#926142]">
                            {seeker.headline || 'Job Seeker'}
                          </p>
                        </div>
                        <span className="rounded-full bg-[#EDE2D6] px-3 py-1 text-xs font-semibold text-[#41261E]">
                          {seeker.experience_years ?? 0} yrs exp
                        </span>
                      </div>

                      <p className="mt-2 text-xs text-[#59483E]">
                        {metaLine || seeker.email || 'Candidate profile'}
                      </p>

                      <div className="mt-4 flex flex-wrap gap-1.5">
                        {skills.map((sk) => (
                          <span
                            key={sk.skill_id}
                            className="inline-flex items-center gap-1 rounded-full border border-[#E4D5C7] bg-[#F7F1E9] px-2.5 py-0.5 text-[11px] font-medium text-[#41261E]"
                          >
                            {sk.verified && (
                              <ShieldCheck className="h-3 w-3 text-[#879078]" />
                            )}
                            {sk.skill_name} ({sk.proficiency_level})
                          </span>
                        ))}
                      </div>
                    </div>

                    <div className="mt-5 flex items-center justify-between border-t border-[#E4D5C7] pt-4">
                      <span className="text-xs text-[#88766A]">
                        {defResume ? defResume.resume_title : 'No default resume'}
                      </span>
                      {defResume && (
                        <button
                          type="button"
                          onClick={() => setPreviewCandidate({ seeker, resume: defResume, skills })}
                          className="inline-flex items-center gap-1 rounded-xl border border-[#E4D5C7] px-3 py-1.5 text-xs font-semibold text-[#926142] hover:border-[#926142]"
                        >
                          <FileText className="h-3.5 w-3.5" />
                          Resume Preview
                        </button>
                      )}
                    </div>
                  </div>
                </TiltCard>
              );
            })}
          </div>
          )}
        </div>
      )}

      {/* 5. APPLICATIONS PIPELINE */}
      {activeTab === 'applications' && (
        <div className="space-y-5">
          <TiltCard
            maxTilt={0}
            scale={1.002}
            sheenOpacity={0.55}
            className="rounded-2xl border border-[#E4D5C7] bg-[#FFFDF9] p-4"
          >
            <div className="flex flex-wrap items-center justify-between gap-3">
              <span className="text-xs font-semibold uppercase tracking-wider text-[#59483E]">
                Filter by Job Posting
              </span>
              <select
                value={appJobFilter}
                onChange={(e) => setAppJobFilter(e.target.value)}
                className="rounded-xl border border-[#E4D5C7] bg-[#FFFDF9] px-3.5 py-2 text-sm text-[#41261E]"
              >
                <option value="All">All Posted Jobs</option>
                {recruiterJobListingsView.map((j) => (
                  <option key={j.job_id} value={j.job_id}>
                    {j.job_title}
                  </option>
                ))}
              </select>
            </div>
          </TiltCard>

          {candidateApplicationsView.length === 0 ? (
            <TiltCard
              maxTilt={0}
              scale={1.002}
              className="rounded-2xl border border-[#E4D5C7] bg-[#FFFDF9] p-10 text-center text-sm text-[#88766A]"
            >
              No applications received yet. Once candidates apply to your posted jobs, their resumes and profiles will appear here.
            </TiltCard>
          ) : filteredApplications.length === 0 ? (
            <TiltCard
              maxTilt={0}
              scale={1.002}
              className="rounded-2xl border border-[#E4D5C7] bg-[#FFFDF9] p-10 text-center text-sm text-[#88766A]"
            >
              No applications match the selected job posting filter.
            </TiltCard>
          ) : (
          <div className="space-y-4">
            {filteredApplications.map((app, idx) => (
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
                  <div className="flex flex-wrap items-start justify-between gap-4">
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="font-editorial text-xl font-semibold text-[#41261E]">
                          {app.candidate_name}
                        </h3>
                        <StatusBadge status={app.status} />
                      </div>
                      <p className="mt-1 text-xs text-[#926142]">
                        Applied for <strong>{app.job_title}</strong> on {app.applied_date}
                      </p>
                      <p className="mt-1 text-xs text-[#88766A]">
                        {app.candidate_qualification} • {app.candidate_experience} yrs exp • Resume: {app.resume_title}
                      </p>
                    </div>

                    {/* Pipeline Status Selector & Send Offer */}
                    <div className="flex flex-wrap items-center gap-2">
                      <select
                        value={app.status}
                        onChange={(e) =>
                          updateApplication(app.application_id, { status: e.target.value })
                        }
                        className="rounded-xl border border-[#E4D5C7] bg-[#F7F1E9] px-3 py-2 text-xs font-semibold text-[#41261E]"
                        aria-label="Application status"
                      >
                        {PIPELINE_STATES.map((st) => (
                          <option key={st} value={st}>
                            {st}
                          </option>
                        ))}
                      </select>
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedApp(app);
                          setNotesDraft(app.recruiter_notes || '');
                        }}
                        className="rounded-xl border border-[#E4D5C7] bg-[#FFFDF9] px-3 py-2 text-xs font-semibold text-[#41261E] hover:border-[#BE8352]"
                      >
                        View & Notes
                      </button>
                      <MagneticButton
                        onClick={() => {
                          setOfferModalApp(app);
                          setOfferForm({
                            offered_salary: app.salary || '₹28 LPA',
                            joining_date: '2027-01-25',
                            offer_expiry_date: '2027-01-05',
                          });
                        }}
                        className="rounded-xl bg-[#926142] px-3.5 py-2 text-xs font-semibold text-[#FFFDF9] hover:bg-[#6B412C]"
                      >
                        <Gift className="h-3.5 w-3.5" />
                        Send Job Offer
                      </MagneticButton>
                    </div>
                  </div>

                  {app.recruiter_notes && (
                    <p className="mt-3 rounded-xl bg-[#F7F1E9] px-4 py-2.5 text-xs text-[#59483E]">
                      <strong className="text-[#41261E]">Recruiter Notes:</strong>{' '}
                      {app.recruiter_notes}
                    </p>
                  )}
                </TiltCard>
              </motion.div>
            ))}
          </div>
          )}
        </div>
      )}

      {/* 6. INTERVIEWS */}
      {activeTab === 'interviews' && (
        <div className="space-y-5">
          <div className="flex items-center justify-between">
            <p className="text-sm text-[#59483E]">
              Coordinate candidate rounds and structured panel feedback.
            </p>
            <MagneticButton
              onClick={() => {
                const stillValid = candidateApplicationsView.some(
                  (a) => String(a.application_id) === String(interviewForm.application_id)
                );
                if (!stillValid) {
                  setInterviewForm((p) => ({
                    ...p,
                    application_id:
                      candidateApplicationsView.length > 0
                        ? String(candidateApplicationsView[0].application_id)
                        : '',
                  }));
                }
                setInterviewModalOpen(true);
              }}
              className="rounded-xl bg-[#926142] px-4 py-2 text-xs font-semibold text-[#FFFDF9] hover:bg-[#6B412C]"
            >
              + Schedule Interview
            </MagneticButton>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            {interviews.map((iv) => {
              const app = candidateApplicationsView.find(
                (a) => a.application_id === iv.application_id
              );
              return (
                <TiltCard
                  key={iv.interview_id}
                  maxTilt={3}
                  scale={1.008}
                  className="rounded-2xl border border-[#E4D5C7] bg-[#FFFDF9] p-6"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="text-xs font-semibold text-[#926142]">
                        {app?.job_title || `Application #${iv.application_id}`}
                      </p>
                      <h3 className="mt-1 font-editorial text-xl font-semibold text-[#41261E]">
                        {app?.candidate_name || 'Candidate'} — {iv.interview_type}
                      </h3>
                    </div>
                    <StatusBadge status={iv.interview_status} />
                  </div>

                  <div className="mt-3 space-y-1 text-xs text-[#59483E]">
                    <p>
                      <strong>Date & Time:</strong> {iv.interview_date.replace('T', ' • ')}
                    </p>
                    <p className="flex items-center gap-1.5">
                      <Video className="h-3.5 w-3.5 text-[#926142]" />
                      <span>{iv.interview_mode}:</span>
                      <a
                        href={iv.meeting_link}
                        target="_blank"
                        rel="noreferrer"
                        className="underline text-[#926142]"
                      >
                        {iv.meeting_link}
                      </a>
                    </p>
                  </div>

                  {iv.feedback && (
                    <div className="mt-3 rounded-xl bg-[#F7F1E9] p-3 text-xs text-[#59483E]">
                      <strong className="text-[#41261E]">Feedback:</strong> {iv.feedback}
                    </div>
                  )}

                  <div className="mt-4 flex justify-end border-t border-[#E4D5C7] pt-3">
                    <button
                      type="button"
                      onClick={() => setEditingInterview(iv)}
                      className="rounded-lg border border-[#E4D5C7] px-3 py-1.5 text-xs font-semibold text-[#926142] hover:border-[#926142]"
                    >
                      Update Status & Feedback
                    </button>
                  </div>
                </TiltCard>
              );
            })}
          </div>
        </div>
      )}

      {/* 7. ASSESSMENTS */}
      {activeTab === 'assessments' && (
        <div className="space-y-5">
          <div className="flex items-center justify-between">
            <p className="text-sm text-[#59483E]">
              Create role-linked technical or design assessments.
            </p>
            <MagneticButton
              onClick={() => {
                if (
                  recruiterJobListingsView.length > 0 &&
                  !recruiterJobListingsView.some(
                    (j) => String(j.job_id) === String(assessmentForm.job_id)
                  )
                ) {
                  setAssessmentForm((p) => ({
                    ...p,
                    job_id: recruiterJobListingsView[0].job_id,
                  }));
                }
                setAssessmentModalOpen(true);
              }}
              className="rounded-xl bg-[#926142] px-4 py-2 text-xs font-semibold text-[#FFFDF9] hover:bg-[#6B412C]"
            >
              + Create Assessment
            </MagneticButton>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            {assessments.map((a) => {
              const job = recruiterJobListingsView.find((j) => j.job_id === a.job_id);
              return (
                <TiltCard
                  key={a.assessment_id}
                  maxTilt={3}
                  scale={1.008}
                  className="rounded-2xl border border-[#E4D5C7] bg-[#FFFDF9] p-6"
                >
                  <span className="text-xs font-semibold text-[#926142]">
                    {job?.job_title || `Job #${a.job_id}`} • {a.assessment_type}
                  </span>
                  <h3 className="mt-1 font-editorial text-xl font-semibold text-[#41261E]">
                    {a.assessment_title}
                  </h3>
                  <p className="mt-2 text-sm text-[#59483E]">{a.description}</p>
                  <div className="mt-4 flex flex-wrap gap-2 text-xs text-[#41261E]">
                    <span className="rounded-lg bg-[#EDE2D6] px-2.5 py-1 font-semibold">
                      Duration: {a.duration_minutes} mins
                    </span>
                    <span className="rounded-lg bg-[#F7F1E9] px-2.5 py-1">
                      Passing: {a.passing_marks} / {a.total_marks}
                    </span>
                  </div>
                </TiltCard>
              );
            })}
          </div>
        </div>
      )}

      {/* 8. NOTIFICATIONS */}
      {activeTab === 'notifications' && (
        <div className="space-y-6">
          {/* Notification Summary Cards */}
          <div className="grid gap-4 sm:grid-cols-3">
            {[
              { label: 'Total Alerts', value: recruiterNotifications.length, sub: 'Pipeline notifications' },
              { label: 'Unread', value: unreadCount, sub: 'Requires review' },
              {
                label: 'Reviewed',
                value: recruiterNotifications.length - unreadCount,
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
            {recruiterNotifications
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
                        <span className="rounded-md bg-[#FFFDF9] px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[#926142] ring-1 ring-[#E4D5C7]">
                          {notif.notification_type}
                        </span>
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

      {/* 9. COMPANY PROFILE & RECRUITER INFO */}
      {activeTab === 'company' && <RecruiterCompanyTab />}

      {/* 10. SETTINGS */}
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
                Recruiter workspace identity and company association.
              </p>
              <div className="mt-5 space-y-3 text-xs">
                <div className="rounded-xl border border-[#E4D5C7] bg-[#F7F1E9]/60 px-4 py-3">
                  <span className="text-[#88766A]">Recruiter Account: </span>
                  <strong className="text-[#41261E]">
                    {currentUser?.email || activeRecruiter?.email || 'Not signed in'}
                  </strong>
                </div>
                <div className="rounded-xl border border-[#E4D5C7] bg-[#F7F1E9]/60 px-4 py-3">
                  <span className="text-[#88766A]">Organization: </span>
                  <strong className="text-[#41261E]">
                    {activeCompany?.company_name || 'Your Organization'}
                  </strong>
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
                  <span>Daily candidate pipeline email digest</span>
                  <input
                    type="checkbox"
                    checked={settingsForm.digest_emails}
                    onChange={(e) =>
                      setSettingsForm((p) => ({ ...p, digest_emails: e.target.checked }))
                    }
                    className="accent-[#926142]"
                  />
                </label>
                <label className="flex items-center justify-between rounded-xl border border-[#E4D5C7] bg-[#F7F1E9]/60 px-4 py-3">
                  <span>Auto-send receipt confirmation on new applications</span>
                  <input
                    type="checkbox"
                    checked={settingsForm.auto_acknowledge}
                    onChange={(e) =>
                      setSettingsForm((p) => ({
                        ...p,
                        auto_acknowledge: e.target.checked,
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
              Update Password
            </h2>
            <p className="mt-1 text-xs text-[#88766A]">
              Rotate credentials for your recruiter account.
            </p>
            <form onSubmit={handlePasswordSave} className="mt-5 space-y-4">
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

      {/* Edit Job Modal */}
      <Modal
        open={Boolean(editingJob)}
        onClose={() => setEditingJob(null)}
        title="Edit Job Posting"
      >
        {editingJob && (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              updateJob(editingJob.job_id, {
                job_title: editingJob.job_title,
                location: editingJob.location,
                salary: editingJob.salary,
                job_type: editingJob.job_type,
              });
              setEditingJob(null);
            }}
            className="space-y-4"
          >
            <div>
              <label className="mb-1 block text-xs font-semibold uppercase tracking-wider text-[#59483E]">
                Job Title
              </label>
              <input
                type="text"
                required
                value={editingJob.job_title}
                onChange={(e) =>
                  setEditingJob((p) => ({ ...p, job_title: e.target.value }))
                }
                className="w-full rounded-xl border border-[#E4D5C7] bg-[#FFFDF9] px-3.5 py-2.5 text-sm text-[#41261E]"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="mb-1 block text-xs font-semibold uppercase tracking-wider text-[#59483E]">
                  Location
                </label>
                <input
                  type="text"
                  required
                  value={editingJob.location}
                  onChange={(e) =>
                    setEditingJob((p) => ({ ...p, location: e.target.value }))
                  }
                  className="w-full rounded-xl border border-[#E4D5C7] bg-[#FFFDF9] px-3.5 py-2.5 text-sm text-[#41261E]"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold uppercase tracking-wider text-[#59483E]">
                  Salary
                </label>
                <input
                  type="text"
                  required
                  value={editingJob.salary}
                  onChange={(e) =>
                    setEditingJob((p) => ({ ...p, salary: e.target.value }))
                  }
                  className="w-full rounded-xl border border-[#E4D5C7] bg-[#FFFDF9] px-3.5 py-2.5 text-sm text-[#41261E]"
                />
              </div>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setEditingJob(null)}
                className="rounded-xl border border-[#E4D5C7] px-4 py-2 text-sm font-semibold"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="rounded-xl bg-[#926142] px-5 py-2 text-sm font-semibold text-[#FFFDF9]"
              >
                Save Changes
              </button>
            </div>
          </form>
        )}
      </Modal>

      {/* Candidate Resume Preview Modal */}
      <Modal
        open={Boolean(previewCandidate)}
        onClose={() => setPreviewCandidate(null)}
        title={
          previewCandidate
            ? `${previewCandidate.seeker.first_name} ${previewCandidate.seeker.last_name}`
            : ''
        }
        subtitle={previewCandidate?.resume?.resume_title}
      >
        {previewCandidate && (
          <div className="space-y-4 text-sm text-[#59483E]">
            <div className="rounded-xl bg-[#F7F1E9] p-4">
              <p className="text-xs font-semibold uppercase tracking-wider text-[#88766A]">
                Summary
              </p>
              <p className="mt-1 text-[#41261E]">{previewCandidate.resume.summary}</p>
            </div>
            <div className="rounded-xl bg-[#F7F1E9] p-4">
              <p className="text-xs font-semibold uppercase tracking-wider text-[#88766A]">
                Experience & Education
              </p>
              <p className="mt-1 text-[#41261E]">{previewCandidate.resume.experience}</p>
              <p className="mt-1 text-xs text-[#88766A]">
                {previewCandidate.resume.education}
              </p>
            </div>
          </div>
        )}
      </Modal>

      {/* Application Detail & Recruiter Notes Modal */}
      <Modal
        open={Boolean(selectedApp)}
        onClose={() => setSelectedApp(null)}
        title={selectedApp ? `${selectedApp.candidate_name} — Application` : ''}
        subtitle={selectedApp ? `${selectedApp.job_title} • ${selectedApp.resume_title}` : ''}
      >
        {selectedApp && (
          <div className="space-y-4 text-sm">
            <div className="rounded-xl bg-[#F7F1E9] p-4">
              <p className="text-xs font-semibold uppercase tracking-wider text-[#88766A]">
                Cover Letter
              </p>
              <p className="mt-1.5 whitespace-pre-line text-[#41261E]">
                {selectedApp.cover_letter}
              </p>
            </div>
            <div className="rounded-xl bg-[#F7F1E9] p-4">
              <p className="text-xs font-semibold uppercase tracking-wider text-[#88766A]">
                Resume Summary ({selectedApp.resume_file_path})
              </p>
              <p className="mt-1.5 text-[#41261E]">{selectedApp.resume_summary}</p>
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold uppercase tracking-wider text-[#59483E]">
                Recruiter Notes
              </label>
              <textarea
                rows={3}
                value={notesDraft}
                onChange={(e) => setNotesDraft(e.target.value)}
                className="w-full rounded-xl border border-[#E4D5C7] bg-[#FFFDF9] px-3.5 py-2.5 text-sm text-[#41261E]"
              />
            </div>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setSelectedApp(null)}
                className="rounded-xl border border-[#E4D5C7] px-4 py-2 text-sm font-semibold"
              >
                Close
              </button>
              <button
                type="button"
                onClick={() => {
                  updateApplication(selectedApp.application_id, {
                    recruiter_notes: notesDraft,
                  });
                  setSelectedApp(null);
                }}
                className="rounded-xl bg-[#926142] px-5 py-2 text-sm font-semibold text-[#FFFDF9]"
              >
                Save Recruiter Notes
              </button>
            </div>
          </div>
        )}
      </Modal>

      {/* Send Job Offer Modal (`job_offers`) */}
      <Modal
        open={Boolean(offerModalApp)}
        onClose={() => setOfferModalApp(null)}
        title="Send Formal Job Offer"
        subtitle={
          offerModalApp
            ? `To ${offerModalApp.candidate_name} for ${offerModalApp.job_title}`
            : ''
        }
        maxWidth="max-w-md"
      >
        <form onSubmit={handleSendOffer} className="space-y-4">
          <div>
            <label className="mb-1 block text-xs font-semibold uppercase tracking-wider text-[#59483E]">
              Offered Salary
            </label>
            <input
              type="text"
              required
              value={offerForm.offered_salary}
              onChange={(e) =>
                setOfferForm((p) => ({ ...p, offered_salary: e.target.value }))
              }
              className="w-full rounded-xl border border-[#E4D5C7] bg-[#FFFDF9] px-3.5 py-2.5 text-sm text-[#41261E]"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold uppercase tracking-wider text-[#59483E]">
              Joining Date
            </label>
            <input
              type="date"
              required
              value={offerForm.joining_date}
              onChange={(e) =>
                setOfferForm((p) => ({ ...p, joining_date: e.target.value }))
              }
              className="w-full rounded-xl border border-[#E4D5C7] bg-[#FFFDF9] px-3.5 py-2.5 text-sm text-[#41261E]"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold uppercase tracking-wider text-[#59483E]">
              Offer Expiry Date
            </label>
            <input
              type="date"
              required
              value={offerForm.offer_expiry_date}
              onChange={(e) =>
                setOfferForm((p) => ({ ...p, offer_expiry_date: e.target.value }))
              }
              className="w-full rounded-xl border border-[#E4D5C7] bg-[#FFFDF9] px-3.5 py-2.5 text-sm text-[#41261E]"
            />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setOfferModalApp(null)}
              className="rounded-xl border border-[#E4D5C7] px-4 py-2 text-sm font-semibold"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#926142] px-5 py-2 text-sm font-semibold text-[#FFFDF9]"
            >
              <CheckCircle2 className="h-4 w-4" />
              Dispatch Offer
            </button>
          </div>
        </form>
      </Modal>

      {/* Schedule Interview Modal (`interviews`) */}
      <Modal
        open={interviewModalOpen}
        onClose={() => setInterviewModalOpen(false)}
        title="Schedule Candidate Interview"
        maxWidth="max-w-md"
      >
        <form
          onSubmit={(e) => {
            e.preventDefault();
            scheduleInterview({
              ...interviewForm,
              application_id: Number(interviewForm.application_id),
            });
            setInterviewModalOpen(false);
          }}
          className="space-y-4"
        >
          <div>
            <label className="mb-1 block text-xs font-semibold uppercase tracking-wider text-[#59483E]">
              Application
            </label>
            <select
              required
              value={interviewForm.application_id}
              onChange={(e) =>
                setInterviewForm((p) => ({ ...p, application_id: e.target.value }))
              }
              className="w-full rounded-xl border border-[#E4D5C7] bg-[#FFFDF9] px-3.5 py-2.5 text-sm text-[#41261E] focus:border-[#926142] focus:outline-none"
            >
              <option value="" disabled>
                {candidateApplicationsView.length > 0
                  ? 'Select a candidate application...'
                  : 'No candidate applications yet — candidates must apply to your roles first'}
              </option>
              {candidateApplicationsView.map((a) => (
                <option key={a.application_id} value={a.application_id}>
                  #{a.application_id} — {a.candidate_name} ({a.job_title})
                </option>
              ))}
            </select>
            {candidateApplicationsView.length === 0 && (
              <p className="mt-1.5 text-xs text-[#88766A]">
                A candidate needs to apply to one of your posted roles before an interview can be scheduled.
              </p>
            )}
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold uppercase tracking-wider text-[#59483E]">
              Interview Date & Time
            </label>
            <input
              type="datetime-local"
              required
              value={interviewForm.interview_date}
              onChange={(e) =>
                setInterviewForm((p) => ({ ...p, interview_date: e.target.value }))
              }
              className="w-full rounded-xl border border-[#E4D5C7] bg-[#FFFDF9] px-3.5 py-2.5 text-sm text-[#41261E]"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block text-xs font-semibold uppercase tracking-wider text-[#59483E]">
                Interview Type
              </label>
              <input
                type="text"
                required
                value={interviewForm.interview_type}
                onChange={(e) =>
                  setInterviewForm((p) => ({ ...p, interview_type: e.target.value }))
                }
                className="w-full rounded-xl border border-[#E4D5C7] bg-[#FFFDF9] px-3 py-2.5 text-sm text-[#41261E]"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold uppercase tracking-wider text-[#59483E]">
                Mode
              </label>
              <select
                value={interviewForm.interview_mode}
                onChange={(e) =>
                  setInterviewForm((p) => ({ ...p, interview_mode: e.target.value }))
                }
                className="w-full rounded-xl border border-[#E4D5C7] bg-[#FFFDF9] px-3 py-2.5 text-sm text-[#41261E]"
              >
                <option value="Video Call">Video Call</option>
                <option value="In-Person">In-Person</option>
                <option value="Phone Screen">Phone Screen</option>
              </select>
            </div>
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold uppercase tracking-wider text-[#59483E]">
              Meeting Link
            </label>
            <input
              type="url"
              value={interviewForm.meeting_link}
              onChange={(e) =>
                setInterviewForm((p) => ({ ...p, meeting_link: e.target.value }))
              }
              className="w-full rounded-xl border border-[#E4D5C7] bg-[#FFFDF9] px-3.5 py-2.5 text-sm text-[#41261E]"
            />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setInterviewModalOpen(false)}
              className="rounded-xl border border-[#E4D5C7] px-4 py-2 text-sm font-semibold"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={!interviewForm.application_id || candidateApplicationsView.length === 0}
              className="rounded-xl bg-[#926142] px-5 py-2 text-sm font-semibold text-[#FFFDF9] hover:bg-[#6B412C] disabled:cursor-not-allowed disabled:opacity-50"
            >
              Confirm Interview
            </button>
          </div>
        </form>
      </Modal>

      {/* Update Interview Modal */}
      <Modal
        open={Boolean(editingInterview)}
        onClose={() => setEditingInterview(null)}
        title="Update Interview Feedback & Status"
        maxWidth="max-w-md"
      >
        {editingInterview && (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              updateInterview(editingInterview.interview_id, {
                interview_status: editingInterview.interview_status,
                feedback: editingInterview.feedback,
              });
              setEditingInterview(null);
            }}
            className="space-y-4"
          >
            <div>
              <label className="mb-1 block text-xs font-semibold uppercase tracking-wider text-[#59483E]">
                Interview Status
              </label>
              <select
                value={editingInterview.interview_status}
                onChange={(e) =>
                  setEditingInterview((p) => ({
                    ...p,
                    interview_status: e.target.value,
                  }))
                }
                className="w-full rounded-xl border border-[#E4D5C7] bg-[#FFFDF9] px-3.5 py-2.5 text-sm text-[#41261E]"
              >
                <option value="Scheduled">Scheduled</option>
                <option value="Completed">Completed</option>
                <option value="Cancelled">Cancelled</option>
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold uppercase tracking-wider text-[#59483E]">
                Panel Feedback
              </label>
              <textarea
                rows={3}
                value={editingInterview.feedback}
                onChange={(e) =>
                  setEditingInterview((p) => ({ ...p, feedback: e.target.value }))
                }
                className="w-full rounded-xl border border-[#E4D5C7] bg-[#FFFDF9] px-3.5 py-2.5 text-sm text-[#41261E]"
              />
            </div>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setEditingInterview(null)}
                className="rounded-xl border border-[#E4D5C7] px-4 py-2 text-sm font-semibold"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="rounded-xl bg-[#926142] px-5 py-2 text-sm font-semibold text-[#FFFDF9]"
              >
                Save Feedback
              </button>
            </div>
          </form>
        )}
      </Modal>

      {/* Create Assessment Modal (`assessments`) */}
      <Modal
        open={assessmentModalOpen}
        onClose={() => setAssessmentModalOpen(false)}
        title="Create Job Assessment"
      >
        <form onSubmit={handleCreateAssessment} className="space-y-4">
          <div>
            <label className="mb-1 block text-xs font-semibold uppercase tracking-wider text-[#59483E]">
              Target Job
            </label>
            <select
              value={assessmentForm.job_id}
              onChange={(e) =>
                setAssessmentForm((p) => ({ ...p, job_id: e.target.value }))
              }
              className="w-full rounded-xl border border-[#E4D5C7] bg-[#FFFDF9] px-3.5 py-2.5 text-sm text-[#41261E]"
            >
              {recruiterJobListingsView.map((j) => (
                <option key={j.job_id} value={j.job_id}>
                  {j.job_title}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold uppercase tracking-wider text-[#59483E]">
              Assessment Title
            </label>
            <input
              type="text"
              required
              value={assessmentForm.assessment_title}
              onChange={(e) =>
                setAssessmentForm((p) => ({ ...p, assessment_title: e.target.value }))
              }
              placeholder="e.g., Cloud Threat Modeling & IAM Lab"
              className="w-full rounded-xl border border-[#E4D5C7] bg-[#FFFDF9] px-3.5 py-2.5 text-sm text-[#41261E]"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold uppercase tracking-wider text-[#59483E]">
              Description
            </label>
            <textarea
              rows={2}
              required
              value={assessmentForm.description}
              onChange={(e) =>
                setAssessmentForm((p) => ({ ...p, description: e.target.value }))
              }
              className="w-full rounded-xl border border-[#E4D5C7] bg-[#FFFDF9] px-3.5 py-2.5 text-sm text-[#41261E]"
            />
          </div>
          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="mb-1 block text-xs font-semibold uppercase tracking-wider text-[#59483E]">
                Total Marks
              </label>
              <input
                type="number"
                required
                value={assessmentForm.total_marks}
                onChange={(e) =>
                  setAssessmentForm((p) => ({ ...p, total_marks: e.target.value }))
                }
                className="w-full rounded-xl border border-[#E4D5C7] bg-[#FFFDF9] px-3 py-2 text-sm text-[#41261E]"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold uppercase tracking-wider text-[#59483E]">
                Passing Marks
              </label>
              <input
                type="number"
                required
                value={assessmentForm.passing_marks}
                onChange={(e) =>
                  setAssessmentForm((p) => ({ ...p, passing_marks: e.target.value }))
                }
                className="w-full rounded-xl border border-[#E4D5C7] bg-[#FFFDF9] px-3 py-2 text-sm text-[#41261E]"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold uppercase tracking-wider text-[#59483E]">
                Duration (Mins)
              </label>
              <input
                type="number"
                required
                value={assessmentForm.duration_minutes}
                onChange={(e) =>
                  setAssessmentForm((p) => ({
                    ...p,
                    duration_minutes: e.target.value,
                  }))
                }
                className="w-full rounded-xl border border-[#E4D5C7] bg-[#FFFDF9] px-3 py-2 text-sm text-[#41261E]"
              />
            </div>
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setAssessmentModalOpen(false)}
              className="rounded-xl border border-[#E4D5C7] px-4 py-2 text-sm font-semibold"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="rounded-xl bg-[#926142] px-5 py-2 text-sm font-semibold text-[#FFFDF9]"
            >
              Create Assessment
            </button>
          </div>
        </form>
      </Modal>
    </DashboardShell>
  );
}
