import { createContext, useContext, useState, useEffect, useCallback, useMemo } from 'react';
import api, {
  getStoredToken,
  getStoredUser,
  setStoredAuth,
  clearStoredAuth,
} from '../services/api';
import {
  DEMO_CATEGORIES,
  DEMO_COMPANIES,
  DEMO_USERS,
  DEMO_JOB_SEEKERS,
  DEMO_RECRUITERS,
  DEMO_RESUMES,
  DEMO_CANDIDATE_SKILLS,
  DEMO_JOBS,
  DEMO_SAVED_JOBS,
  DEMO_APPLICATIONS,
  DEMO_ASSESSMENTS,
  DEMO_INTERVIEWS,
  DEMO_JOB_OFFERS,
  DEMO_NOTIFICATIONS,
} from '../data/demoData';

const AppContext = createContext(null);

export function isRecruiterRole(role) {
  return typeof role === 'string' && role.toLowerCase() === 'recruiter';
}

export function toBackendRole(role) {
  return isRecruiterRole(role) ? 'Recruiter' : 'Job Seeker';
}

function normalizeWebsiteUrl(raw) {
  const trimmed = String(raw || '').trim();
  if (!trimmed) return '';
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  return `https://${trimmed}`;
}

function toDateOnly(val) {
  if (!val) return '';
  return String(val).slice(0, 10);
}

function makeMonogram(name) {
  if (!name || typeof name !== 'string') return 'JP';
  const parts = name.trim().split(/\s+/);
  if (parts.length >= 2) {
    return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
  }
  return name.slice(0, 2).toUpperCase();
}

export function formatSalaryDisplay(raw) {
  if (raw === null || raw === undefined || raw === '') return '';
  const str = String(raw).trim();
  if (str.includes('₹') || /lpa/i.test(str)) return str;
  const num = Number(str);
  if (!Number.isNaN(num) && num > 0) {
    if (num >= 100000) {
      const lpa = (num / 100000).toFixed(2).replace(/\.?0+$/, '');
      return `₹${lpa} LPA`;
    }
    return `₹${num.toLocaleString('en-IN')}`;
  }
  return str;
}

function parseNumericSalary(raw) {
  if (typeof raw === 'number' && !Number.isNaN(raw)) return raw;
  const str = String(raw || '').trim();
  const match = str.match(/[\d,.]+/);
  if (!match) return 0;
  const base = parseFloat(match[0].replace(/,/g, ''));
  if (Number.isNaN(base)) return 0;
  if (/lpa/i.test(str) && base < 1000) {
    return Math.round(base * 100000);
  }
  return base;
}

function normalizeJob(job) {
  return {
    ...job,
    description: job.description ?? job.job_description ?? '',
    job_description: job.job_description ?? job.description ?? '',
    salary: formatSalaryDisplay(job.salary),
    raw_salary: job.salary,
    status: job.status || 'Open',
    posted_date: job.posted_date ? toDateOnly(job.posted_date) : 'Active',
    deadline: job.deadline ? toDateOnly(job.deadline) : 'Open until filled',
    requirements: job.requirements || '',
    experience_required: job.experience_required || job.job_type || 'Full Time',
    company_monogram: job.company_monogram || makeMonogram(job.company_name),
  };
}

function normalizeApplication(app) {
  const status = app.status || app.application_status || 'Applied';
  return {
    ...app,
    status,
    application_status: status,
    applied_date: app.applied_date || toDateOnly(app.applied_at),
    recruiter_notes: app.recruiter_notes || '',
    candidate_name:
      app.candidate_name || `${app.first_name || ''} ${app.last_name || ''}`.trim(),
    candidate_experience: app.candidate_experience ?? app.experience_years ?? 0,
    candidate_qualification: app.candidate_qualification ?? app.qualification ?? '',
    resume_file_path: app.resume_file_path ?? app.file_path ?? '',
  };
}

function normalizeSavedJob(saved) {
  const id = saved.saved_id ?? saved.saved_job_id;
  return {
    ...saved,
    saved_id: id,
    saved_job_id: saved.saved_job_id ?? id,
    saved_date: saved.saved_date || toDateOnly(saved.saved_at),
    reminder_date: toDateOnly(saved.reminder_date),
    notes: saved.notes || '',
    salary: formatSalaryDisplay(saved.salary),
  };
}

function normalizeResume(resume) {
  return {
    ...resume,
    is_default: Boolean(resume.is_default),
  };
}

function normalizeSkill(skill) {
  return {
    ...skill,
    years_experience: Number(skill.years_experience ?? 0),
    experience_months: Number(skill.experience_months ?? 0),
    verified: Boolean(skill.verified),
    certification: skill.certification || '',
    last_used: toDateOnly(skill.last_used),
  };
}

function normalizeOffer(offer) {
  return {
    ...offer,
    offered_salary: formatSalaryDisplay(offer.offered_salary),
    joining_date: toDateOnly(offer.joining_date),
    offer_expiry_date: toDateOnly(offer.offer_expiry_date),
  };
}

function normalizeAssessment(assessment) {
  return {
    ...assessment,
    candidate_status: assessment.candidate_status || 'Pending',
    score: assessment.score ?? null,
  };
}

function normalizeInterview(interview) {
  return {
    ...interview,
    interview_date: interview.interview_date
      ? String(interview.interview_date).slice(0, 16)
      : '',
    feedback: interview.feedback || '',
    meeting_link: interview.meeting_link || '',
  };
}

function normalizeNotification(notif) {
  return {
    ...notif,
    is_read: Boolean(notif.is_read),
  };
}

export function AppProvider({ children }) {
  // Backend live vs Demo Preview Data state
  const [isLiveApi, setIsLiveApi] = useState(false);
  const [apiChecking, setApiChecking] = useState(true);

  // Auth state
  const [currentUser, setCurrentUser] = useState(() => getStoredUser());

  // Schema-aligned tables state (initialized with demo fallback data)
  const [users, setUsers] = useState(DEMO_USERS);
  const [categories, setCategories] = useState(DEMO_CATEGORIES);
  const [companies, setCompanies] = useState(DEMO_COMPANIES);
  const [jobSeekers, setJobSeekers] = useState(DEMO_JOB_SEEKERS);
  const [recruiters, setRecruiters] = useState(DEMO_RECRUITERS);
  const [resumes, setResumes] = useState(DEMO_RESUMES);
  const [candidateSkills, setCandidateSkills] = useState(DEMO_CANDIDATE_SKILLS);
  const [jobs, setJobs] = useState(DEMO_JOBS);
  const [recruiterJobs, setRecruiterJobs] = useState(null);
  const [savedJobs, setSavedJobs] = useState(DEMO_SAVED_JOBS);
  const [applications, setApplications] = useState(DEMO_APPLICATIONS);
  const [assessments, setAssessments] = useState(DEMO_ASSESSMENTS);
  const [interviews, setInterviews] = useState(DEMO_INTERVIEWS);
  const [jobOffers, setJobOffers] = useState(DEMO_JOB_OFFERS);
  const [notifications, setNotifications] = useState(DEMO_NOTIFICATIONS);

  // Toast notifications
  const [toasts, setToasts] = useState([]);

  const addToast = useCallback((message, type = 'success') => {
    const id = Date.now() + Math.random();
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4200);
  }, []);

  const dismissToast = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const refreshPublicJobs = useCallback(async (params = {}) => {
    const [jobsRes, catRes] = await Promise.allSettled([
      api.jobs.list(params),
      api.jobs.categories(),
    ]);

    if (jobsRes.status === 'fulfilled' && Array.isArray(jobsRes.value?.data?.jobs)) {
      setJobs(jobsRes.value.data.jobs.map(normalizeJob));
    }

    if (
      catRes.status === 'fulfilled' &&
      Array.isArray(catRes.value?.data?.categories)
    ) {
      setCategories(catRes.value.data.categories);
    }
  }, []);

  const refreshSeekerOverview = useCallback(async (userId = 1) => {
    try {
      const res = await api.seeker.overview(userId);
      const data = res?.data;
      if (!data) return false;

      if (data.seeker) {
        const normalizedSeeker = {
          ...data.seeker,
          date_of_birth: toDateOnly(data.seeker.date_of_birth),
          headline: data.seeker.headline || 'Job Seeker on JobPortal',
          profile_visibility: data.seeker.profile_visibility || 'public',
        };
        setJobSeekers((prev) => {
          const others = prev.filter(
            (s) =>
              s.seeker_id !== normalizedSeeker.seeker_id &&
              s.user_id !== normalizedSeeker.user_id
          );
          return [normalizedSeeker, ...others];
        });
      }

      if (Array.isArray(data.applications)) {
        setApplications(data.applications.map(normalizeApplication));
      }
      if (Array.isArray(data.savedJobs)) {
        setSavedJobs(data.savedJobs.map(normalizeSavedJob));
      }
      if (Array.isArray(data.resumes)) {
        setResumes(data.resumes.map(normalizeResume));
      }
      if (Array.isArray(data.skills)) {
        setCandidateSkills(data.skills.map(normalizeSkill));
      }
      if (Array.isArray(data.offers)) {
        setJobOffers(data.offers.map(normalizeOffer));
      }
      if (Array.isArray(data.assessments)) {
        setAssessments(data.assessments.map(normalizeAssessment));
      }
      if (Array.isArray(data.notifications)) {
        setNotifications(data.notifications.map(normalizeNotification));
      }

      return true;
    } catch {
      return false;
    }
  }, []);

  const refreshRecruiterOverview = useCallback(async (params = {}) => {
    const opts =
      typeof params === 'number' || typeof params === 'string'
        ? { recruiterId: params }
        : params || {};
    try {
      const res = await api.recruiter.overview(opts);
      const data = res?.data;
      if (!data) return false;

      if (data.recruiter) {
        const rec = {
          ...data.recruiter,
          designation: data.recruiter.designation || 'Recruiter',
        };
        setRecruiters((prev) => {
          const others = prev.filter(
            (r) =>
              r.recruiter_id !== rec.recruiter_id &&
              (!rec.user_id || r.user_id !== rec.user_id)
          );
          return [rec, ...others];
        });

        if (rec.company_id) {
          const companyRecord = {
            company_id: rec.company_id,
            company_name: rec.company_name || 'Your Organization',
            email: rec.company_email || rec.email || '',
            phone: rec.company_phone || rec.phone || '',
            website: rec.website || '',
            industry: rec.industry || '',
            company_size: rec.company_size || '',
            address: rec.address || '',
            company_description: rec.company_description || '',
            monogram: makeMonogram(rec.company_name),
          };
          setCompanies((prev) => {
            const others = prev.filter((c) => c.company_id !== companyRecord.company_id);
            return [companyRecord, ...others];
          });
        }
      }

      if (Array.isArray(data.jobs)) {
        const normalizedRecJobs = data.jobs.map(normalizeJob);
        setRecruiterJobs(normalizedRecJobs);
        if (normalizedRecJobs.length > 0) {
          setJobs((prev) => {
            const existingMap = new Map(prev.map((j) => [j.job_id, j]));
            normalizedRecJobs.forEach((j) => existingMap.set(j.job_id, j));
            return Array.from(existingMap.values()).sort(
              (a, b) => (b.job_id || 0) - (a.job_id || 0)
            );
          });
        }
      }
      if (Array.isArray(data.candidates)) {
        setJobSeekers(
          data.candidates.map((c) => ({
            ...c,
            experience_years: c.experience_years ?? 0,
            qualification: c.qualification || '',
            headline: c.headline || c.qualification || 'Job Seeker',
            address: c.address || '',
          }))
        );
      }
      if (Array.isArray(data.candidateSkills)) {
        setCandidateSkills(data.candidateSkills.map(normalizeSkill));
      }
      if (Array.isArray(data.candidateResumes)) {
        setResumes(data.candidateResumes.map(normalizeResume));
      }

      if (Array.isArray(data.applications)) {
        const normalizedApps = data.applications.map(normalizeApplication);
        setApplications(normalizedApps);

        // Fallback if backend did not include a dedicated candidates list
        if (!Array.isArray(data.candidates)) {
          const seekerMap = new Map();
          const resumeMap = new Map();
          normalizedApps.forEach((a) => {
            if (a.seeker_id && !seekerMap.has(a.seeker_id)) {
              seekerMap.set(a.seeker_id, {
                seeker_id: a.seeker_id,
                user_id: a.seeker_id,
                first_name: a.first_name || a.candidate_name.split(' ')[0] || 'Candidate',
                last_name:
                  a.last_name || a.candidate_name.split(' ').slice(1).join(' ') || '',
                email: a.candidate_email || '',
                experience_years: a.experience_years ?? 0,
                qualification: a.qualification || '',
                headline: a.job_title ? `Applicant • ${a.job_title}` : 'Job Seeker',
                address: 'India',
              });
            }
            if (a.resume_id && !resumeMap.has(a.resume_id)) {
              resumeMap.set(a.resume_id, {
                resume_id: a.resume_id,
                seeker_id: a.seeker_id,
                resume_title: a.resume_title || `Resume #${a.resume_id}`,
                file_path: a.file_path || '',
                summary: a.cover_letter || 'Submitted application resume',
                experience: `${a.experience_years ?? 0} years experience`,
                education: a.qualification || '',
                is_default: true,
              });
            }
          });
          setJobSeekers(Array.from(seekerMap.values()));
          setResumes(Array.from(resumeMap.values()));
        }
      }
      if (Array.isArray(data.interviews)) {
        setInterviews(data.interviews.map(normalizeInterview));
      }
      if (Array.isArray(data.assessments)) {
        setAssessments(data.assessments.map(normalizeAssessment));
      }
      if (Array.isArray(data.offers)) {
        setJobOffers(data.offers.map(normalizeOffer));
      }

      return true;
    } catch {
      return false;
    }
  }, []);

  // Probe backend connectivity on mount and when user clicks "Retry API"
  const checkBackendConnection = useCallback(async () => {
    setApiChecking(true);
    try {
      const res = await api.dbTest();
      const connected =
        res?.status === 200 ||
        res?.data?.message === 'MySQL connected successfully!' ||
        res?.data?.result?.[0]?.connected === 1;

      if (!connected) {
        setIsLiveApi(false);
        return false;
      }

      setIsLiveApi(true);

      // Fresh data fetch on connect / retry
      await refreshPublicJobs();

      const storedUser = getStoredUser();
      const path = typeof window !== 'undefined' ? window.location.pathname : '';
      if (isRecruiterRole(storedUser?.role)) {
        await refreshRecruiterOverview({ userId: storedUser.user_id });
      } else if (path.startsWith('/recruiter')) {
        await refreshRecruiterOverview({ recruiterId: 1 });
      } else if (path.startsWith('/jobseeker') || storedUser) {
        await refreshSeekerOverview(storedUser?.user_id || 1);
      }

      return true;
    } catch {
      setIsLiveApi(false);
      return false;
    } finally {
      setApiChecking(false);
    }
  }, [refreshPublicJobs, refreshRecruiterOverview, refreshSeekerOverview]);

  useEffect(() => {
    checkBackendConnection();
  }, [checkBackendConnection]);

  // Derived active profile records
  const activeSeeker = useMemo(() => {
    if (!currentUser || isRecruiterRole(currentUser.role)) return jobSeekers[0];
    return (
      jobSeekers.find((s) => s.user_id === currentUser.user_id) || jobSeekers[0]
    );
  }, [currentUser, jobSeekers]);

  const activeRecruiter = useMemo(() => {
    if (!currentUser || !isRecruiterRole(currentUser.role)) return recruiters[0];
    return (
      recruiters.find((r) => r.user_id === currentUser.user_id) || {
        recruiter_id: currentUser.recruiter_id || null,
        user_id: currentUser.user_id,
        company_id: currentUser.company_id || null,
        first_name: currentUser.first_name || currentUser.username || 'Recruiter',
        last_name: currentUser.last_name || '',
        email: currentUser.email || '',
        designation: 'Recruiter',
      }
    );
  }, [currentUser, recruiters]);

  const activeCompany = useMemo(() => {
    return (
      companies.find((c) => c.company_id === activeRecruiter?.company_id) ||
      companies[0]
    );
  }, [companies, activeRecruiter]);

  // Categories enriched with live open_roles count
  const enrichedCategories = useMemo(() => {
    return categories.map((cat) => ({
      ...cat,
      open_roles:
        cat.open_roles ??
        jobs.filter((j) => Number(j.category_id) === Number(cat.category_id)).length,
    }));
  }, [categories, jobs]);

  // View: vw_job_listings (all public jobs)
  const jobListingsView = useMemo(() => {
    return jobs.map((job) => {
      const company = companies.find((c) => c.company_id === job.company_id) || {};
      const category = categories.find((c) => c.category_id === job.category_id) || {};
      const applicantCount =
        job.applicant_count ??
        applications.filter((a) => a.job_id === job.job_id).length;
      const companyName = company.company_name || job.company_name || 'Partner Company';
      return {
        ...job,
        company_name: companyName,
        company_monogram:
          company.monogram || job.company_monogram || makeMonogram(companyName),
        industry: company.industry || job.industry || '',
        company_website: company.website || '',
        category_name: category.category_name || job.category_name || 'General',
        applicant_count: applicantCount,
      };
    });
  }, [jobs, companies, categories, applications]);

  // Scoped job listings for the logged-in recruiter
  const recruiterJobListingsView = useMemo(() => {
    const source =
      recruiterJobs !== null
        ? recruiterJobs
        : isLiveApi || currentUser
        ? jobs.filter(
            (j) =>
              (activeRecruiter?.recruiter_id &&
                j.recruiter_id === activeRecruiter.recruiter_id) ||
              (activeCompany?.company_id && j.company_id === activeCompany.company_id)
          )
        : jobs;
    return source.map((job) => {
      const company = companies.find((c) => c.company_id === job.company_id) || {};
      const category = categories.find((c) => c.category_id === job.category_id) || {};
      const applicantCount =
        job.applicant_count ??
        applications.filter((a) => a.job_id === job.job_id).length;
      const companyName = company.company_name || job.company_name || 'Partner Company';
      return {
        ...job,
        company_name: companyName,
        company_monogram:
          company.monogram || job.company_monogram || makeMonogram(companyName),
        industry: company.industry || job.industry || '',
        company_website: company.website || '',
        category_name: category.category_name || job.category_name || 'General',
        applicant_count: applicantCount,
      };
    });
  }, [recruiterJobs, jobs, companies, categories, applications, isLiveApi, currentUser, activeRecruiter, activeCompany]);

  // View: vw_candidate_applications
  const candidateApplicationsView = useMemo(() => {
    return applications.map((app) => {
      const job = jobs.find((j) => j.job_id === app.job_id) || {};
      const company = companies.find((c) => c.company_id === job.company_id) || {};
      const seeker = jobSeekers.find((s) => s.seeker_id === app.seeker_id) || {};
      const resume = resumes.find((r) => r.resume_id === app.resume_id) || {};
      const interview =
        interviews.find((i) => i.application_id === app.application_id) || null;
      const offer =
        jobOffers.find((o) => o.application_id === app.application_id) || null;
      return {
        ...app,
        status: app.status || app.application_status || 'Applied',
        applied_date: app.applied_date || toDateOnly(app.applied_at),
        job_title: app.job_title || job.job_title || 'Role',
        job_location: app.location || job.location || '',
        salary: formatSalaryDisplay(app.salary || job.salary || ''),
        job_type: app.job_type || job.job_type || '',
        company_id: job.company_id,
        company_name:
          app.company_name || company.company_name || 'Partner Company',
        candidate_name:
          app.candidate_name ||
          `${app.first_name || seeker.first_name || ''} ${app.last_name || seeker.last_name || ''}`.trim(),
        candidate_email: app.candidate_email || seeker.email || '',
        candidate_experience:
          app.candidate_experience ?? app.experience_years ?? seeker.experience_years ?? 0,
        candidate_qualification:
          app.candidate_qualification || app.qualification || seeker.qualification || '',
        resume_title: app.resume_title || resume.resume_title || 'Default Resume',
        resume_file_path: app.resume_file_path || app.file_path || resume.file_path || '',
        resume_summary: resume.summary || '',
        interview,
        offer,
      };
    });
  }, [applications, jobs, companies, jobSeekers, resumes, interviews, jobOffers]);

  // View: vw_recruitment_summary
  const recruitmentSummaryView = useMemo(() => {
    const scopedJobs = recruiterJobListingsView;
    const jobIds = new Set(scopedJobs.map((j) => j.job_id));
    const relevantApps = applications.filter((a) => jobIds.has(a.job_id));
    const appsToSummarize =
      isLiveApi || currentUser
        ? relevantApps
        : relevantApps.length > 0
        ? relevantApps
        : applications;
    const appIds = new Set(appsToSummarize.map((a) => a.application_id));
    const relevantInterviews = interviews.filter((i) => appIds.has(i.application_id));
    const relevantOffers = jobOffers.filter((o) => appIds.has(o.application_id));

    return {
      total_jobs: scopedJobs.length,
      open_jobs: scopedJobs.filter((j) =>
        ['open', 'active'].includes(String(j.status || 'Open').toLowerCase())
      ).length,
      total_applications: appsToSummarize.length,
      shortlisted_count: appsToSummarize.filter(
        (a) => (a.status || a.application_status) === 'Shortlisted'
      ).length,
      selected_count: appsToSummarize.filter(
        (a) => (a.status || a.application_status) === 'Selected'
      ).length,
      interviews_scheduled: relevantInterviews.filter(
        (i) => i.interview_status === 'Scheduled'
      ).length,
      offers_sent: relevantOffers.length,
      offers_accepted: relevantOffers.filter((o) => o.offer_status === 'Accepted')
        .length,
    };
  }, [recruiterJobListingsView, applications, interviews, jobOffers, isLiveApi, currentUser]);

  // Auth Actions
  const registerUser = async (formData) => {
    const backendPayload = {
      ...formData,
      role: toBackendRole(formData.role),
    };
    try {
      const res = await api.auth.register(backendPayload);
      const { token, user, message } = res.data;
      setStoredAuth(token, user, true);
      setCurrentUser(user);
      setIsLiveApi(true);
      if (isRecruiterRole(user.role)) {
        await refreshRecruiterOverview({ userId: user.user_id });
      } else {
        await refreshSeekerOverview(user.user_id);
      }
      addToast(message || 'Account created and connected to JobPortal.', 'success');
      return user;
    } catch (err) {
      if (!err.isOffline) throw err;

      // Offline Demo Fallback strictly mirroring `users` + `job_seekers`/`recruiters`
      const newUserId = Date.now();
      const newUser = {
        user_id: newUserId,
        username: formData.username,
        email: formData.email,
        phone: formData.phone,
        role: formData.role,
        first_name: formData.first_name,
        last_name: formData.last_name,
        is_active: true,
        created_at: new Date().toISOString(),
      };
      setUsers((prev) => [...prev, newUser]);

      if (!isRecruiterRole(formData.role)) {
        const newSeeker = {
          seeker_id: newUserId,
          user_id: newUserId,
          first_name: formData.first_name,
          last_name: formData.last_name,
          email: formData.email,
          phone: formData.phone,
          date_of_birth: '',
          gender: '',
          address: '',
          experience_years: 0,
          qualification: '',
          headline: 'Job Seeker on JobPortal',
          profile_visibility: 'public',
        };
        setJobSeekers((prev) => [...prev, newSeeker]);
      } else {
        const newRecruiter = {
          recruiter_id: newUserId,
          user_id: newUserId,
          company_id: 1,
          first_name: formData.first_name,
          last_name: formData.last_name,
          email: formData.email,
          designation: 'Talent Acquisition Partner',
          experience_years: 2,
          linkedin_profile: '',
          hiring_specialization: 'Technology & Product Hiring',
        };
        setRecruiters((prev) => [...prev, newRecruiter]);
      }

      setStoredAuth('demo-jwt-token', newUser, true);
      setCurrentUser(newUser);
      addToast('Demo account created! Redirecting to your workspace.', 'success');
      return newUser;
    }
  };

  const loginUser = async ({ identifier, password, remember = true, forceRole }) => {
    try {
      const res = await api.auth.login({ identifier, password });
      const { token, user } = res.data;
      setStoredAuth(token, user, remember);
      setCurrentUser(user);
      setIsLiveApi(true);
      if (isRecruiterRole(user.role)) {
        await refreshRecruiterOverview({ userId: user.user_id });
      } else {
        await refreshSeekerOverview(user.user_id);
      }
      addToast(`Welcome back, ${user.first_name || user.username}!`, 'success');
      return user;
    } catch (err) {
      // Only fall back to demo credentials when backend is offline or quick-demo button was clicked
      if (!err.isOffline && !forceRole) throw err;

      const normalized = identifier.trim().toLowerCase();
      let matched = users.find(
        (u) =>
          u.email.toLowerCase() === normalized ||
          u.username.toLowerCase() === normalized
      );

      if (!matched) {
        if (
          isRecruiterRole(forceRole) ||
          normalized.includes('recruiter') ||
          normalized.includes('ananya')
        ) {
          matched = users.find((u) => isRecruiterRole(u.role)) || DEMO_USERS[1];
        } else {
          matched = users.find((u) => !isRecruiterRole(u.role)) || DEMO_USERS[0];
        }
      }

      setStoredAuth('demo-jwt-token', matched, remember);
      setCurrentUser(matched);
      addToast(
        `Signed in as ${matched.first_name} ${matched.last_name} (Demo Mode).`,
        'success'
      );
      return matched;
    }
  };

  const logoutUser = () => {
    clearStoredAuth();
    setCurrentUser(null);
    addToast('Signed out cleanly.', 'info');
  };

  const changeUserPassword = async ({ userId, currentPassword, newPassword }) => {
    const targetUserId = userId || currentUser?.user_id || 1;
    try {
      const res = await api.auth.changePassword({
        user_id: targetUserId,
        currentPassword,
        newPassword,
      });
      addToast(res.data?.message || 'Password updated successfully!', 'success');
      return true;
    } catch (err) {
      if (!err.isOffline) {
        addToast(err.message || 'Could not update password.', 'error');
        throw err;
      }
      addToast('Account password preferences updated (Demo Mode).', 'success');
      return true;
    }
  };

  // Job Seeker Actions (Live API first, graceful fallback on failure)
  const toggleSaveJob = async (jobId, notes = '', reminder_date = '') => {
    const seekerId = activeSeeker?.seeker_id || 1;
    const userId = currentUser?.user_id || activeSeeker?.user_id || 1;
    const existing = savedJobs.find(
      (s) => s.job_id === jobId && s.seeker_id === seekerId
    );
    if (existing) {
      const targetId = existing.saved_job_id ?? existing.saved_id;
      try {
        await api.seeker.removeSavedJob(targetId);
      } catch {
        // Graceful fallback to local state
      }
      setSavedJobs((prev) =>
        prev.filter((s) => (s.saved_id ?? s.saved_job_id) !== existing.saved_id)
      );
      addToast('Removed from Saved Jobs.', 'info');
      return false;
    } else {
      const jobMeta = jobListingsView.find((j) => j.job_id === jobId) || {};
      const tempId = Date.now();
      const baseRecord = {
        saved_id: tempId,
        saved_job_id: tempId,
        seeker_id: seekerId,
        job_id: jobId,
        saved_date: new Date().toISOString().slice(0, 10),
        notes,
        reminder_date,
        job_title: jobMeta.job_title,
        company_name: jobMeta.company_name,
        location: jobMeta.location,
        salary: jobMeta.salary,
        job_type: jobMeta.job_type,
      };
      try {
        const res = await api.seeker.saveJob({
          user_id: userId,
          job_id: jobId,
          reminder_date: reminder_date || null,
          notes,
        });
        const newId = res.data?.saved_job_id || tempId;
        setSavedJobs((prev) => [
          { ...baseRecord, saved_id: newId, saved_job_id: newId },
          ...prev,
        ]);
      } catch {
        setSavedJobs((prev) => [baseRecord, ...prev]);
      }
      addToast('Role saved to your bookmarks.', 'success');
      return true;
    }
  };

  const updateSavedJobNotes = async (savedId, updates) => {
    setSavedJobs((prev) =>
      prev.map((s) => (s.saved_id === savedId ? { ...s, ...updates } : s))
    );
    addToast('Saved job notes & reminder updated.', 'success');
  };

  const submitApplication = async ({ job_id, resume_id, cover_letter }) => {
    const seekerId = activeSeeker?.seeker_id || 1;
    const userId = currentUser?.user_id || activeSeeker?.user_id || 1;
    const alreadyApplied = applications.some(
      (a) => a.job_id === job_id && a.seeker_id === seekerId
    );
    if (alreadyApplied) {
      addToast('You have already applied to this role.', 'info');
      return null;
    }
    const tempId = Date.now();
    const baseRecord = {
      application_id: tempId,
      job_id,
      seeker_id: seekerId,
      resume_id,
      cover_letter,
      status: 'Applied',
      application_status: 'Applied',
      applied_date: new Date().toISOString().slice(0, 10),
      recruiter_notes: '',
    };
    try {
      const res = await api.seeker.apply({
        user_id: userId,
        job_id,
        resume_id,
        cover_letter,
      });
      const newId = res.data?.application_id || tempId;
      setApplications((prev) => [{ ...baseRecord, application_id: newId }, ...prev]);
    } catch {
      setApplications((prev) => [baseRecord, ...prev]);
    }
    addToast('Application submitted successfully!', 'success');
    return baseRecord;
  };

  const updateSeekerProfile = async (updates) => {
    const seekerId = activeSeeker?.seeker_id || 1;
    setJobSeekers((prev) =>
      prev.map((s) => (s.seeker_id === seekerId ? { ...s, ...updates } : s))
    );
    if (currentUser && (updates.first_name || updates.last_name)) {
      const updatedUser = {
        ...currentUser,
        first_name: updates.first_name || currentUser.first_name,
        last_name: updates.last_name || currentUser.last_name,
      };
      setCurrentUser(updatedUser);
      setStoredAuth(getStoredToken(), updatedUser, true);
    }
    addToast('Candidate profile saved.', 'success');
  };

  const addResume = async (resumeData) => {
    const seekerId = activeSeeker?.seeker_id || 1;
    const userId = currentUser?.user_id || activeSeeker?.user_id || 1;
    const tempId = Date.now();
    const baseRecord = {
      resume_id: tempId,
      seeker_id: seekerId,
      ...resumeData,
      is_default: Boolean(resumeData.is_default),
      uploaded_at: new Date().toISOString(),
    };
    let finalRecord = baseRecord;
    try {
      const res = await api.seeker.addResume({
        user_id: userId,
        ...resumeData,
        is_default: resumeData.is_default ? 1 : 0,
      });
      if (res.data?.resume_id) {
        finalRecord = { ...baseRecord, resume_id: res.data.resume_id };
      }
    } catch {
      // Graceful fallback
    }
    setResumes((prev) => {
      const base = finalRecord.is_default
        ? prev.map((r) => (r.seeker_id === seekerId ? { ...r, is_default: false } : r))
        : prev;
      return [finalRecord, ...base];
    });
    addToast('Resume added to your library.', 'success');
    return finalRecord;
  };

  const uploadResume = async (file, meta = {}) => {
    const seekerId = activeSeeker?.seeker_id || 1;
    const userId = currentUser?.user_id || activeSeeker?.user_id || 1;
    const formData = file instanceof FormData ? file : new FormData();

    if (!(file instanceof FormData)) {
      formData.append('resume', file);
      formData.append('user_id', String(userId));
      formData.append('seeker_id', String(seekerId));
      if (meta.resume_title) formData.append('resume_title', meta.resume_title);
      if (meta.summary) formData.append('summary', meta.summary);
      if (meta.experience) formData.append('experience', meta.experience);
      if (meta.education) formData.append('education', meta.education);
      formData.append('is_default', meta.is_default ? '1' : '0');
    }

    const tempId = Date.now();
    const fallbackName = file instanceof FormData ? 'Uploaded Resume.pdf' : file?.name || 'Resume.pdf';
    const fallbackRecord = {
      resume_id: tempId,
      seeker_id: seekerId,
      resume_title: meta.resume_title || fallbackName,
      file_path: `/uploads/${fallbackName}`,
      summary: meta.summary || '',
      experience: meta.experience || '',
      education: meta.education || '',
      is_default: Boolean(meta.is_default),
      uploaded_at: new Date().toISOString(),
    };

    let finalRecord = fallbackRecord;
    try {
      const res = await api.uploadResume(formData);
      if (res.data?.resume) {
        finalRecord = normalizeResume(res.data.resume);
      }
    } catch {
      // Graceful fallback when backend is offline
    }

    setResumes((prev) => {
      const base = finalRecord.is_default
        ? prev.map((r) => (r.seeker_id === seekerId ? { ...r, is_default: false } : r))
        : prev;
      return [finalRecord, ...base.filter((r) => r.resume_id !== finalRecord.resume_id)];
    });
    addToast(`Uploaded "${finalRecord.resume_title}".`, 'success');
    return finalRecord;
  };

  const setDefaultResume = async (resumeId) => {
    const seekerId = activeSeeker?.seeker_id || 1;
    setResumes((prev) =>
      prev.map((r) =>
        r.seeker_id === seekerId ? { ...r, is_default: r.resume_id === resumeId } : r
      )
    );
    addToast('Default resume updated.', 'success');
  };

  const deleteResume = async (resumeId) => {
    try {
      await api.seeker.deleteResume(resumeId);
    } catch {
      // Graceful fallback
    }
    setResumes((prev) => prev.filter((r) => r.resume_id !== resumeId));
    addToast('Resume deleted.', 'info');
  };

  const addSkill = async (skillData) => {
    const seekerId = activeSeeker?.seeker_id || 1;
    const userId = currentUser?.user_id || activeSeeker?.user_id || 1;
    const yearsVal = Math.max(0, Math.floor(Number(skillData.years_experience ?? 0) || 0));
    const monthsVal = Math.min(
      11,
      Math.max(0, Math.floor(Number(skillData.experience_months ?? 0) || 0))
    );
    const tempId = Date.now();
    const baseRecord = {
      skill_id: tempId,
      seeker_id: seekerId,
      verified: true,
      ...skillData,
      years_experience: yearsVal,
      experience_months: monthsVal,
    };
    let finalRecord = baseRecord;
    try {
      const res = await api.seeker.addSkill({
        user_id: userId,
        ...skillData,
        years_experience: yearsVal,
        experience_months: monthsVal,
      });
      if (res.data?.skill_id) {
        finalRecord = {
          ...baseRecord,
          skill_id: res.data.skill_id,
          years_experience: res.data.years_experience ?? yearsVal,
          experience_months: res.data.experience_months ?? monthsVal,
          verified: res.data.verified !== undefined ? Boolean(res.data.verified) : true,
        };
      }
    } catch {
      // Graceful fallback
    }
    setCandidateSkills((prev) => [finalRecord, ...prev]);
    addToast('Skill added to your profile.', 'success');
  };

  const updateSkill = async (skillId, updates) => {
    setCandidateSkills((prev) =>
      prev.map((s) => (s.skill_id === skillId ? { ...s, ...updates } : s))
    );
    addToast('Skill updated.', 'success');
  };

  const deleteSkill = async (skillId) => {
    try {
      await api.seeker.deleteSkill(skillId);
    } catch {
      // Graceful fallback
    }
    setCandidateSkills((prev) => prev.filter((s) => s.skill_id !== skillId));
    addToast('Skill removed.', 'info');
  };

  const submitAssessment = async (assessmentId, score, meta = {}) => {
    const seekerId = activeSeeker?.seeker_id || 1;
    const userId = currentUser?.user_id || activeSeeker?.user_id || 1;
    try {
      await api.seeker.submitAssessment(assessmentId, {
        user_id: userId,
        seeker_id: seekerId,
        score,
        correct_count: meta.correctCount ?? 0,
        total_questions: meta.totalQuestions ?? 10,
      });
    } catch {
      // Graceful fallback
    }
    setAssessments((prev) =>
      prev.map((a) =>
        a.assessment_id === assessmentId
          ? {
              ...a,
              candidate_status: 'Completed',
              score,
              correct_count: meta.correctCount ?? a.correct_count,
              total_questions: meta.totalQuestions ?? a.total_questions,
            }
          : a
      )
    );
    addToast(`Assessment submitted! Score recorded: ${score}%.`, 'success');
  };

  const respondToOffer = async (offerId, offer_status) => {
    try {
      await api.seeker.respondOffer(offerId, offer_status);
    } catch {
      // Graceful fallback
    }
    setJobOffers((prev) =>
      prev.map((o) => (o.offer_id === offerId ? { ...o, offer_status } : o))
    );
    addToast(`Job offer ${offer_status.toLowerCase()}.`, 'success');
  };

  const markNotificationRead = async (notificationId) => {
    setNotifications((prev) =>
      prev.map((n) =>
        n.notification_id === notificationId ? { ...n, is_read: true } : n
      )
    );
  };

  const markAllNotificationsRead = async (userId) => {
    const targetUserId = userId || currentUser?.user_id || activeSeeker?.user_id || 1;
    try {
      await api.seeker.markAllNotificationsRead(targetUserId);
    } catch {
      // Graceful fallback
    }
    setNotifications((prev) =>
      prev.map((n) =>
        n.user_id === targetUserId || n.user_id === 1 ? { ...n, is_read: true } : n
      )
    );
    addToast('All notifications marked as read.', 'info');
  };

  // Recruiter Actions
  const createJob = async (jobData) => {
    const companyId = activeCompany?.company_id || 1;
    const recruiterId = activeRecruiter?.recruiter_id || 1;
    const tempId = Date.now();
    const jobDescription = jobData.job_description ?? jobData.description ?? '';
    const baseRecord = normalizeJob({
      job_id: tempId,
      company_id: companyId,
      recruiter_id: recruiterId,
      status: 'Open',
      posted_date: new Date().toISOString().slice(0, 10),
      ...jobData,
      job_description: jobDescription,
      description: jobDescription,
    });
    let finalRecord = baseRecord;
    try {
      const res = await api.recruiter.createJob({
        company_id: companyId,
        recruiter_id: recruiterId,
        category_id: Number(jobData.category_id || 1),
        job_title: jobData.job_title,
        job_description: jobDescription,
        location: jobData.location,
        salary: parseNumericSalary(jobData.salary),
        job_type: jobData.job_type || 'Full Time',
      });
      if (res.data?.job_id) {
        finalRecord = { ...baseRecord, job_id: res.data.job_id };
      }
    } catch {
      // Graceful fallback
    }
    setJobs((prev) => [finalRecord, ...prev]);
    setRecruiterJobs((prev) => (prev !== null ? [finalRecord, ...prev] : prev));
    addToast(`Published "${finalRecord.job_title}"!`, 'success');
    return finalRecord;
  };

  const updateJob = async (jobId, updates) => {
    setJobs((prev) =>
      prev.map((j) => (j.job_id === jobId ? { ...j, ...updates } : j))
    );
    setRecruiterJobs((prev) =>
      prev !== null ? prev.map((j) => (j.job_id === jobId ? { ...j, ...updates } : j)) : prev
    );
    addToast('Job posting updated.', 'success');
  };

  const deleteJob = async (jobId) => {
    try {
      await api.recruiter.deleteJob(jobId);
    } catch {
      // Graceful fallback
    }
    setJobs((prev) => prev.filter((j) => j.job_id !== jobId));
    setRecruiterJobs((prev) =>
      prev !== null ? prev.filter((j) => j.job_id !== jobId) : prev
    );
    addToast('Job posting deleted.', 'info');
  };

  const updateApplication = async (applicationId, updates) => {
    const statusVal = updates.application_status ?? updates.status;
    try {
      await api.recruiter.updateApplication(applicationId, {
        ...(statusVal !== undefined ? { application_status: statusVal } : {}),
        ...(updates.recruiter_notes !== undefined
          ? { recruiter_notes: updates.recruiter_notes }
          : {}),
      });
    } catch {
      // Graceful fallback
    }
    setApplications((prev) =>
      prev.map((a) =>
        a.application_id === applicationId
          ? {
              ...a,
              ...updates,
              ...(statusVal ? { status: statusVal, application_status: statusVal } : {}),
            }
          : a
      )
    );
    addToast('Application updated.', 'success');
  };

  const scheduleInterview = async (interviewData) => {
    const recruiterId = activeRecruiter?.recruiter_id || 1;
    const tempId = Date.now();
    const baseRecord = {
      interview_id: tempId,
      recruiter_id: recruiterId,
      interview_status: 'Scheduled',
      feedback: '',
      ...interviewData,
    };
    let finalRecord = baseRecord;
    try {
      const res = await api.recruiter.scheduleInterview({
        ...interviewData,
        recruiter_id: recruiterId,
      });
      if (res.data?.interview_id) {
        finalRecord = { ...baseRecord, interview_id: res.data.interview_id };
      }
    } catch {
      // Graceful fallback
    }
    setInterviews((prev) => [finalRecord, ...prev]);
    addToast('Interview scheduled and candidate notified.', 'success');
  };

  const updateInterview = async (interviewId, updates) => {
    setInterviews((prev) =>
      prev.map((i) => (i.interview_id === interviewId ? { ...i, ...updates } : i))
    );
    addToast('Interview details updated.', 'success');
  };

  const createAssessment = async (assessmentData) => {
    const payload = {
      assessment_id: Date.now(),
      candidate_status: 'Pending',
      score: null,
      ...assessmentData,
    };
    setAssessments((prev) => [payload, ...prev]);
    addToast('Assessment created and linked to job.', 'success');
  };

  const sendJobOffer = async (offerData) => {
    const companyId = activeCompany?.company_id || 1;
    const recruiterId = activeRecruiter?.recruiter_id || 1;
    const tempId = Date.now();
    const baseRecord = normalizeOffer({
      offer_id: tempId,
      company_id: companyId,
      recruiter_id: recruiterId,
      offer_status: 'Pending',
      ...offerData,
    });
    let finalRecord = baseRecord;
    try {
      const res = await api.recruiter.sendOffer({
        application_id: offerData.application_id,
        company_id: companyId,
        recruiter_id: recruiterId,
        offered_salary: parseNumericSalary(offerData.offered_salary),
        joining_date: offerData.joining_date,
        offer_expiry_date: offerData.offer_expiry_date,
      });
      if (res.data?.offer_id) {
        finalRecord = { ...baseRecord, offer_id: res.data.offer_id };
      }
    } catch {
      // Graceful fallback
    }
    setJobOffers((prev) => [finalRecord, ...prev]);
    setApplications((prev) =>
      prev.map((a) =>
        a.application_id === offerData.application_id
          ? { ...a, status: 'Selected', application_status: 'Selected' }
          : a
      )
    );
    addToast('Formal job offer sent to candidate!', 'success');
  };

  const updateCompanyProfile = async (updates) => {
    const companyId = activeCompany?.company_id || 1;
    const normalizedUpdates = {
      ...updates,
      website: normalizeWebsiteUrl(updates.website),
    };
    try {
      await api.recruiter.updateCompany(companyId, normalizedUpdates);
    } catch {
      // Graceful fallback
    }
    setCompanies((prev) =>
      prev.map((c) => (c.company_id === companyId ? { ...c, ...normalizedUpdates } : c))
    );
    addToast('Company profile updated.', 'success');
  };

  const updateRecruiterProfile = async (updates) => {
    const recruiterId = activeRecruiter?.recruiter_id || 1;
    setRecruiters((prev) =>
      prev.map((r) => (r.recruiter_id === recruiterId ? { ...r, ...updates } : r))
    );
    addToast('Recruiter profile updated.', 'success');
  };

  const value = {
    isLiveApi,
    apiChecking,
    checkBackendConnection,
    refreshPublicJobs,
    refreshSeekerOverview,
    refreshRecruiterOverview,
    currentUser,
    activeSeeker,
    activeRecruiter,
    activeCompany,
    categories: enrichedCategories,
    companies,
    jobSeekers,
    recruiters,
    resumes,
    candidateSkills,
    jobs,
    savedJobs,
    applications,
    assessments,
    interviews,
    jobOffers,
    notifications,
    jobListingsView,
    recruiterJobListingsView,
    candidateApplicationsView,
    recruitmentSummaryView,
    toasts,
    addToast,
    dismissToast,
    registerUser,
    loginUser,
    logoutUser,
    changeUserPassword,
    toggleSaveJob,
    updateSavedJobNotes,
    submitApplication,
    updateSeekerProfile,
    addResume,
    uploadResume,
    setDefaultResume,
    deleteResume,
    addSkill,
    updateSkill,
    deleteSkill,
    submitAssessment,
    respondToOffer,
    markNotificationRead,
    markAllNotificationsRead,
    createJob,
    updateJob,
    deleteJob,
    updateApplication,
    scheduleInterview,
    updateInterview,
    createAssessment,
    sendJobOffer,
    updateCompanyProfile,
    updateRecruiterProfile,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) {
    throw new Error('useApp must be used inside AppProvider');
  }
  return ctx;
}
