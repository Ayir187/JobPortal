import { useState, useEffect } from 'react';
import {
  FileText,
  Plus,
  Star,
  Trash2,
  Eye,
  ShieldCheck,
  Award,
  Pencil,
  Check,
  X,
  Upload,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { Modal } from '../Modal';
import TiltCard from '../TiltCard';
import MagneticButton from '../MagneticButton';
import AnimatedCounter from '../AnimatedCounter';

const PROFICIENCY_LEVELS = ['Beginner', 'Intermediate', 'Advanced', 'Expert'];

function formatSkillExperience(yearsExp, monthsExp = 0) {
  const numYears = Number(yearsExp) || 0;
  let years = Math.floor(numYears);
  let months = Number(monthsExp) || 0;
  if (!months && numYears > years) {
    months = Math.round((numYears - years) * 12);
  }
  if (months >= 12) {
    years += Math.floor(months / 12);
    months %= 12;
  }
  if (years > 0 && months > 0) {
    return `${years} ${years === 1 ? 'yr' : 'yrs'} ${months} ${months === 1 ? 'mo' : 'mos'}`;
  }
  if (months > 0) {
    return `${months} ${months === 1 ? 'mo' : 'mos'} exp`;
  }
  return `${years} ${years === 1 ? 'yr' : 'yrs'} exp`;
}

export default function SeekerProfileTab() {
  const {
    activeSeeker,
    resumes,
    candidateSkills,
    updateSeekerProfile,
    addResume,
    uploadResume,
    setDefaultResume,
    deleteResume,
    addSkill,
    updateSkill,
    deleteSkill,
  } = useApp();

  const seekerId = activeSeeker?.seeker_id || 1;
  const seekerResumes = resumes.filter((r) => r.seeker_id === seekerId);
  const seekerSkills = candidateSkills.filter((s) => s.seeker_id === seekerId);

  // Personal & qualification form (`job_seekers`)
  const [profileForm, setProfileForm] = useState({
    first_name: '',
    last_name: '',
    date_of_birth: '',
    gender: '',
    address: '',
    experience_years: 0,
    qualification: '',
  });

  useEffect(() => {
    if (activeSeeker) {
      setProfileForm({
        first_name: activeSeeker.first_name || '',
        last_name: activeSeeker.last_name || '',
        date_of_birth: activeSeeker.date_of_birth || '',
        gender: activeSeeker.gender || '',
        address: activeSeeker.address || '',
        experience_years: activeSeeker.experience_years ?? 0,
        qualification: activeSeeker.qualification || '',
      });
    }
  }, [activeSeeker]);

  const handleProfileSave = (e) => {
    e.preventDefault();
    updateSeekerProfile({
      ...profileForm,
      experience_years: Number(profileForm.experience_years) || 0,
    });
  };

  // Resume Manager (`resumes`)
  const [resumeModalOpen, setResumeModalOpen] = useState(false);
  const [previewResume, setPreviewResume] = useState(null);
  const [selectedResumeFile, setSelectedResumeFile] = useState(null);
  const [uploadingResume, setUploadingResume] = useState(false);
  const [resumeForm, setResumeForm] = useState({
    resume_title: '',
    file_path: '',
    summary: '',
    experience: '',
    education: '',
    is_default: false,
  });

  const handleAddResume = async (e) => {
    e.preventDefault();
    setUploadingResume(true);
    try {
      if (selectedResumeFile) {
        await uploadResume(selectedResumeFile, {
          ...resumeForm,
          resume_title: resumeForm.resume_title || selectedResumeFile.name,
        });
      } else {
        await addResume({
          ...resumeForm,
          file_path:
            resumeForm.file_path ||
            `/uploads/resumes/${resumeForm.resume_title.toLowerCase().replace(/\s+/g, '_')}.pdf`,
        });
      }
      setSelectedResumeFile(null);
      setResumeForm({
        resume_title: '',
        file_path: '',
        summary: '',
        experience: '',
        education: '',
        is_default: false,
      });
      setResumeModalOpen(false);
    } finally {
      setUploadingResume(false);
    }
  };

  const handleDirectFileUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingResume(true);
    try {
      await uploadResume(file, { resume_title: file.name });
    } finally {
      setUploadingResume(false);
      e.target.value = '';
    }
  };

  // Candidate Skills Manager (`candidate_skills`)
  const [skillModalOpen, setSkillModalOpen] = useState(false);
  const [editingSkillId, setEditingSkillId] = useState(null);
  const [skillForm, setSkillForm] = useState({
    skill_name: '',
    proficiency_level: 'Advanced',
    years_experience: 2,
    experience_months: 0,
    certification: '',
    last_used: new Date().toISOString().slice(0, 10),
  });

  const openNewSkill = () => {
    setEditingSkillId(null);
    setSkillForm({
      skill_name: '',
      proficiency_level: 'Advanced',
      years_experience: 2,
      experience_months: 0,
      certification: '',
      last_used: new Date().toISOString().slice(0, 10),
    });
    setSkillModalOpen(true);
  };

  const openEditSkill = (skill) => {
    setEditingSkillId(skill.skill_id);
    setSkillForm({
      skill_name: skill.skill_name,
      proficiency_level: skill.proficiency_level,
      years_experience: Math.floor(Number(skill.years_experience) || 0),
      experience_months: Number(skill.experience_months || 0),
      certification: skill.certification || '',
      last_used: skill.last_used || '',
    });
    setSkillModalOpen(true);
  };

  const handleSaveSkill = (e) => {
    e.preventDefault();
    const yearsVal = Math.max(0, Math.floor(Number(skillForm.years_experience) || 0));
    const monthsVal = Math.min(11, Math.max(0, Math.floor(Number(skillForm.experience_months) || 0)));
    const payload = {
      ...skillForm,
      years_experience: yearsVal,
      experience_months: monthsVal,
    };
    if (editingSkillId) {
      updateSkill(editingSkillId, payload);
    } else {
      addSkill(payload);
    }
    setSkillModalOpen(false);
  };

  return (
    <div className="space-y-8">
      {/* 0. Candidate Profile Summary Card */}
      <TiltCard
        maxTilt={2}
        scale={1.006}
        className="rounded-2xl border border-[#BE8352]/40 bg-[#FFFDF9] p-6 shadow-xs"
      >
        <div className="flex flex-wrap items-center justify-between gap-6">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-[#926142]">
              Candidate Dossier
            </p>
            <h2 className="mt-1 font-editorial text-2xl font-semibold text-[#41261E]">
              {activeSeeker?.first_name} {activeSeeker?.last_name}
            </h2>
            <p className="mt-1 text-sm text-[#59483E]">
              {activeSeeker?.headline} • {activeSeeker?.qualification}
            </p>
          </div>
          <div className="grid grid-cols-3 gap-4 sm:gap-6">
            <div>
              <p className="font-editorial text-2xl font-bold text-[#41261E]">
                <AnimatedCounter target={activeSeeker?.experience_years ?? 0} suffix=" yrs" duration={600} />
              </p>
              <p className="text-[11px] text-[#88766A]">Experience</p>
            </div>
            <div>
              <p className="font-editorial text-2xl font-bold text-[#41261E]">
                <AnimatedCounter target={seekerResumes.length} duration={600} />
              </p>
              <p className="text-[11px] text-[#88766A]">Resumes</p>
            </div>
            <div>
              <p className="font-editorial text-2xl font-bold text-[#879078]">
                <AnimatedCounter target={seekerSkills.filter((s) => s.verified).length} duration={600} />
              </p>
              <p className="text-[11px] text-[#88766A]">Verified Skills</p>
            </div>
          </div>
        </div>
      </TiltCard>

      {/* 1. Personal & Qualification Details (`job_seekers`) */}
      <TiltCard
        maxTilt={0}
        scale={1.002}
        sheenOpacity={0.65}
        className="rounded-2xl border border-[#E4D5C7] bg-[#FFFDF9] p-6"
      >
        <div className="mb-5 border-b border-[#E4D5C7] pb-4">
          <h2 className="font-editorial text-xl font-semibold text-[#41261E]">
            Personal & Qualification Details
          </h2>
          <p className="mt-1 text-xs text-[#88766A]">
            Keep your personal and qualification details up to date.
          </p>
        </div>

        <form onSubmit={handleProfileSave} className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-xs font-semibold uppercase tracking-wider text-[#59483E]">
              First Name
            </label>
            <input
              type="text"
              required
              value={profileForm.first_name}
              onChange={(e) =>
                setProfileForm((p) => ({ ...p, first_name: e.target.value }))
              }
              className="w-full rounded-xl border border-[#E4D5C7] bg-[#FFFDF9] px-3.5 py-2.5 text-sm text-[#41261E] focus:border-[#926142] focus:outline-none"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold uppercase tracking-wider text-[#59483E]">
              Last Name
            </label>
            <input
              type="text"
              required
              value={profileForm.last_name}
              onChange={(e) =>
                setProfileForm((p) => ({ ...p, last_name: e.target.value }))
              }
              className="w-full rounded-xl border border-[#E4D5C7] bg-[#FFFDF9] px-3.5 py-2.5 text-sm text-[#41261E] focus:border-[#926142] focus:outline-none"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold uppercase tracking-wider text-[#59483E]">
              Date of Birth
            </label>
            <input
              type="date"
              value={profileForm.date_of_birth}
              onChange={(e) =>
                setProfileForm((p) => ({ ...p, date_of_birth: e.target.value }))
              }
              className="w-full rounded-xl border border-[#E4D5C7] bg-[#FFFDF9] px-3.5 py-2.5 text-sm text-[#41261E] focus:border-[#926142] focus:outline-none"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold uppercase tracking-wider text-[#59483E]">
              Gender
            </label>
            <select
              value={profileForm.gender}
              onChange={(e) =>
                setProfileForm((p) => ({ ...p, gender: e.target.value }))
              }
              className="w-full rounded-xl border border-[#E4D5C7] bg-[#FFFDF9] px-3.5 py-2.5 text-sm text-[#41261E] focus:border-[#926142] focus:outline-none"
            >
              <option value="">Prefer not to say</option>
              <option value="Male">Male</option>
              <option value="Female">Female</option>
              <option value="Non-binary">Non-binary</option>
            </select>
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold uppercase tracking-wider text-[#59483E]">
              Experience (Years)
            </label>
            <input
              type="number"
              min="0"
              max="50"
              value={profileForm.experience_years}
              onChange={(e) =>
                setProfileForm((p) => ({ ...p, experience_years: e.target.value }))
              }
              className="w-full rounded-xl border border-[#E4D5C7] bg-[#FFFDF9] px-3.5 py-2.5 text-sm text-[#41261E] focus:border-[#926142] focus:outline-none"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold uppercase tracking-wider text-[#59483E]">
              Highest Qualification
            </label>
            <input
              type="text"
              value={profileForm.qualification}
              onChange={(e) =>
                setProfileForm((p) => ({ ...p, qualification: e.target.value }))
              }
              placeholder="B.Tech in Computer Science"
              className="w-full rounded-xl border border-[#E4D5C7] bg-[#FFFDF9] px-3.5 py-2.5 text-sm text-[#41261E] focus:border-[#926142] focus:outline-none"
            />
          </div>
          <div className="sm:col-span-2">
            <label className="mb-1 block text-xs font-semibold uppercase tracking-wider text-[#59483E]">
              Address
            </label>
            <input
              type="text"
              value={profileForm.address}
              onChange={(e) =>
                setProfileForm((p) => ({ ...p, address: e.target.value }))
              }
              placeholder="City, State"
              className="w-full rounded-xl border border-[#E4D5C7] bg-[#FFFDF9] px-3.5 py-2.5 text-sm text-[#41261E] focus:border-[#926142] focus:outline-none"
            />
          </div>
          <div className="flex justify-end sm:col-span-2">
            <MagneticButton
              type="submit"
              className="rounded-xl bg-[#926142] px-5 py-2.5 text-sm font-semibold text-[#FFFDF9] hover:bg-[#6B412C]"
            >
              Save Candidate Profile
            </MagneticButton>
          </div>
        </form>
      </TiltCard>

      {/* 2. Resume Manager (`resumes`) */}
      <TiltCard
        maxTilt={0}
        scale={1.002}
        sheenOpacity={0.5}
        className="rounded-2xl border border-[#E4D5C7] bg-[#FFFDF9] p-6"
      >
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3 border-b border-[#E4D5C7] pb-4">
          <div>
            <h2 className="font-editorial text-xl font-semibold text-[#41261E]">
              Resume Manager
            </h2>
            <p className="mt-1 text-xs text-[#88766A]">
              Manage multiple tailored resumes and choose your default profile.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2.5">
            <label className="warm-btn inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-[#BE8352] bg-[#FFFDF9] px-3.5 py-2 text-xs font-semibold text-[#926142]">
              <Upload className="h-3.5 w-3.5" />
              <span>{uploadingResume ? 'Uploading...' : 'Upload PDF / DOC / DOCX'}</span>
              <input
                type="file"
                accept=".pdf,.doc,.docx"
                onChange={handleDirectFileUpload}
                disabled={uploadingResume}
                className="sr-only"
              />
            </label>
            <MagneticButton
              onClick={() => setResumeModalOpen(true)}
              className="rounded-xl bg-[#926142] px-4 py-2 text-xs font-semibold text-[#FFFDF9] hover:bg-[#6B412C]"
            >
              <Plus className="h-4 w-4" />
              Add Resume
            </MagneticButton>
          </div>
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          {seekerResumes.map((resume) => (
            <TiltCard
              key={resume.resume_id}
              maxTilt={3}
              scale={1.008}
              className={`rounded-2xl border p-5 ${
                resume.is_default
                  ? 'border-[#926142] bg-[#EDE2D6]/40'
                  : 'border-[#E4D5C7] bg-[#F7F1E9]/45'
              }`}
            >
              <div className="flex h-full flex-col justify-between">
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2.5">
                      <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#FFFDF9] text-[#926142] ring-1 ring-[#E4D5C7]">
                        <FileText className="h-4 w-4" />
                      </div>
                      <div>
                        <h3 className="text-sm font-semibold text-[#41261E]">
                          {resume.resume_title}
                        </h3>
                        <p className="text-[11px] text-[#88766A]">{resume.file_path}</p>
                      </div>
                    </div>
                    {resume.is_default && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-[#879078]/20 px-2.5 py-0.5 text-[11px] font-semibold text-[#41261E]">
                        <Star className="h-3 w-3 fill-[#879078] text-[#879078]" />
                        Default
                      </span>
                    )}
                  </div>

                  <p className="mt-3 line-clamp-2 text-xs leading-relaxed text-[#59483E]">
                    {resume.summary}
                  </p>
                </div>

                <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-[#E4D5C7] pt-3">
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setPreviewResume(resume)}
                      className="inline-flex items-center gap-1 rounded-lg border border-[#E4D5C7] bg-[#FFFDF9] px-2.5 py-1.5 text-xs font-medium text-[#41261E] hover:border-[#BE8352]"
                    >
                      <Eye className="h-3.5 w-3.5 text-[#926142]" />
                      Preview
                    </button>
                    {!resume.is_default && (
                      <button
                        type="button"
                        onClick={() => setDefaultResume(resume.resume_id)}
                        className="rounded-lg border border-[#E4D5C7] bg-[#FFFDF9] px-2.5 py-1.5 text-xs font-medium text-[#926142] hover:border-[#926142]"
                      >
                        Set Default
                      </button>
                    )}
                  </div>
                  <button
                    type="button"
                    data-variant="destructive"
                    onClick={() => deleteResume(resume.resume_id)}
                    className="rounded-lg border border-[#E4D5C7] bg-[#FFFDF9] p-1.5 text-[#88766A]"
                    aria-label="Delete resume"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </TiltCard>
          ))}
        </div>
      </TiltCard>

      {/* 3. Candidate Skills Manager (`candidate_skills`) */}
      <TiltCard
        maxTilt={0}
        scale={1.002}
        sheenOpacity={0.5}
        className="rounded-2xl border border-[#E4D5C7] bg-[#FFFDF9] p-6"
      >
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3 border-b border-[#E4D5C7] pb-4">
          <div>
            <h2 className="font-editorial text-xl font-semibold text-[#41261E]">
              Candidate Skills Matrix
            </h2>
            <p className="mt-1 text-xs text-[#88766A]">
              Track your proficiency, certifications, and skills.
            </p>
          </div>
          <MagneticButton
            onClick={openNewSkill}
            className="rounded-xl bg-[#926142] px-4 py-2 text-xs font-semibold text-[#FFFDF9] hover:bg-[#6B412C]"
          >
            <Plus className="h-4 w-4" />
            Add Skill
          </MagneticButton>
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          {seekerSkills.map((skill) => (
            <TiltCard
              key={skill.skill_id}
              maxTilt={3}
              scale={1.008}
              className="rounded-xl border border-[#E4D5C7] bg-[#F7F1E9]/55 p-4"
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-sm font-semibold text-[#41261E]">
                      {skill.skill_name}
                    </span>
                    {skill.verified && (
                      <span className="inline-flex items-center gap-1 rounded-full border border-[#879078]/60 bg-[#879078]/15 px-2 py-0.5 text-[11px] font-semibold text-[#41261E]">
                        <ShieldCheck className="h-3 w-3 text-[#879078]" />
                        Verified
                      </span>
                    )}
                  </div>
                  <div className="mt-1.5 flex flex-wrap items-center gap-2 text-xs text-[#59483E]">
                    <span className="rounded-md bg-[#FFFDF9] px-2 py-0.5 font-medium text-[#926142] ring-1 ring-[#E4D5C7]">
                      {skill.proficiency_level}
                    </span>
                    <span>{formatSkillExperience(skill.years_experience, skill.experience_months)}</span>
                    {skill.last_used && <span>• Last used {skill.last_used}</span>}
                  </div>
                  {skill.certification && (
                    <p className="mt-2 flex items-center gap-1.5 text-xs text-[#88766A]">
                      <Award className="h-3.5 w-3.5 text-[#BE8352]" />
                      {skill.certification}
                    </p>
                  )}
                </div>

                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => openEditSkill(skill)}
                    className="rounded-lg p-1.5 text-[#88766A] hover:bg-[#EDE2D6] hover:text-[#41261E]"
                    aria-label="Edit skill"
                  >
                    <Pencil className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    data-variant="destructive"
                    onClick={() => deleteSkill(skill.skill_id)}
                    className="rounded-lg p-1.5 text-[#88766A]"
                    aria-label="Remove skill"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            </TiltCard>
          ))}
        </div>
      </TiltCard>

      {/* Add Resume Modal */}
      <Modal
        open={resumeModalOpen}
        onClose={() => setResumeModalOpen(false)}
        title="Add New Resume"
        subtitle="Create a tailored resume record in your library."
      >
        <form onSubmit={handleAddResume} className="space-y-4">
          <div>
            <label className="mb-1 block text-xs font-semibold uppercase tracking-wider text-[#59483E]">
              Upload Resume from Computer (PDF / DOC / DOCX)
            </label>
            <label className="flex cursor-pointer items-center justify-between gap-3 rounded-xl border border-dashed border-[#BE8352]/70 bg-[#F7F1E9]/70 px-3.5 py-2.5 text-xs text-[#41261E] transition hover:border-[#926142] hover:bg-[#EDE2D6]/60">
              <span className="flex items-center gap-2 truncate font-medium">
                <Upload className="h-4 w-4 shrink-0 text-[#926142]" />
                <span className="truncate">
                  {selectedResumeFile
                    ? selectedResumeFile.name
                    : 'Choose file from Windows File Explorer...'}
                </span>
              </span>
              <input
                type="file"
                accept=".pdf,.doc,.docx"
                onChange={(e) => {
                  const file = e.target.files?.[0] || null;
                  setSelectedResumeFile(file);
                  if (file && !resumeForm.resume_title) {
                    setResumeForm((p) => ({
                      ...p,
                      resume_title: file.name,
                      file_path: `/uploads/${file.name}`,
                    }));
                  }
                }}
                className="sr-only"
              />
              {selectedResumeFile && (
                <button
                  type="button"
                  onClick={(e) => {
                    e.preventDefault();
                    setSelectedResumeFile(null);
                  }}
                  className="shrink-0 rounded-md border border-[#E4D5C7] bg-[#FFFDF9] px-2 py-0.5 text-[11px] font-semibold text-[#926142]"
                >
                  Clear
                </button>
              )}
            </label>
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold uppercase tracking-wider text-[#59483E]">
              Resume Title
            </label>
            <input
              type="text"
              required={!selectedResumeFile}
              value={resumeForm.resume_title}
              onChange={(e) =>
                setResumeForm((p) => ({ ...p, resume_title: e.target.value }))
              }
              placeholder="e.g., Full-Stack Architect Resume (2026)"
              className="w-full rounded-xl border border-[#E4D5C7] bg-[#FFFDF9] px-3.5 py-2.5 text-sm text-[#41261E] focus:border-[#926142] focus:outline-none"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold uppercase tracking-wider text-[#59483E]">
              File Path / PDF Reference
            </label>
            <input
              type="text"
              value={resumeForm.file_path}
              onChange={(e) =>
                setResumeForm((p) => ({ ...p, file_path: e.target.value }))
              }
              placeholder="/uploads/resumes/my_resume_2026.pdf"
              className="w-full rounded-xl border border-[#E4D5C7] bg-[#FFFDF9] px-3.5 py-2.5 text-sm text-[#41261E] focus:border-[#926142] focus:outline-none"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold uppercase tracking-wider text-[#59483E]">
              Executive Summary
            </label>
            <textarea
              rows={3}
              required={!selectedResumeFile}
              value={resumeForm.summary}
              onChange={(e) =>
                setResumeForm((p) => ({ ...p, summary: e.target.value }))
              }
              className="w-full rounded-xl border border-[#E4D5C7] bg-[#FFFDF9] px-3.5 py-2.5 text-sm text-[#41261E] focus:border-[#926142] focus:outline-none"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold uppercase tracking-wider text-[#59483E]">
              Experience Highlights
            </label>
            <input
              type="text"
              required={!selectedResumeFile}
              value={resumeForm.experience}
              onChange={(e) =>
                setResumeForm((p) => ({ ...p, experience: e.target.value }))
              }
              className="w-full rounded-xl border border-[#E4D5C7] bg-[#FFFDF9] px-3.5 py-2.5 text-sm text-[#41261E] focus:border-[#926142] focus:outline-none"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold uppercase tracking-wider text-[#59483E]">
              Education
            </label>
            <input
              type="text"
              required={!selectedResumeFile}
              value={resumeForm.education}
              onChange={(e) =>
                setResumeForm((p) => ({ ...p, education: e.target.value }))
              }
              className="w-full rounded-xl border border-[#E4D5C7] bg-[#FFFDF9] px-3.5 py-2.5 text-sm text-[#41261E] focus:border-[#926142] focus:outline-none"
            />
          </div>
          <label className="flex items-center gap-2 text-sm text-[#59483E]">
            <input
              type="checkbox"
              checked={resumeForm.is_default}
              onChange={(e) =>
                setResumeForm((p) => ({ ...p, is_default: e.target.checked }))
              }
              className="accent-[#926142]"
            />
            Set as default resume
          </label>
          <div className="flex justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={() => setResumeModalOpen(false)}
              className="rounded-xl border border-[#E4D5C7] px-4 py-2 text-sm font-semibold text-[#59483E]"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={uploadingResume}
              className="rounded-xl bg-[#926142] px-5 py-2 text-sm font-semibold text-[#FFFDF9] hover:bg-[#6B412C] disabled:opacity-60"
            >
              {uploadingResume ? 'Saving...' : 'Save Resume'}
            </button>
          </div>
        </form>
      </Modal>

      {/* Preview Resume Modal */}
      <Modal
        open={Boolean(previewResume)}
        onClose={() => setPreviewResume(null)}
        title={previewResume?.resume_title || 'Resume Preview'}
        subtitle={previewResume?.file_path}
      >
        {previewResume && (
          <div className="space-y-4 text-sm text-[#59483E]">
            <div className="rounded-xl bg-[#F7F1E9] p-4">
              <p className="text-xs font-semibold uppercase tracking-wider text-[#88766A]">
                Summary
              </p>
              <p className="mt-1 leading-relaxed text-[#41261E]">
                {previewResume.summary}
              </p>
            </div>
            <div className="rounded-xl bg-[#F7F1E9] p-4">
              <p className="text-xs font-semibold uppercase tracking-wider text-[#88766A]">
                Experience
              </p>
              <p className="mt-1 leading-relaxed text-[#41261E]">
                {previewResume.experience}
              </p>
            </div>
            <div className="rounded-xl bg-[#F7F1E9] p-4">
              <p className="text-xs font-semibold uppercase tracking-wider text-[#88766A]">
                Education
              </p>
              <p className="mt-1 leading-relaxed text-[#41261E]">
                {previewResume.education}
              </p>
            </div>
          </div>
        )}
      </Modal>

      {/* Add / Edit Skill Modal */}
      <Modal
        open={skillModalOpen}
        onClose={() => setSkillModalOpen(false)}
        title={editingSkillId ? 'Edit Skill' : 'Add Candidate Skill'}
        subtitle="Add details to your candidate skills matrix."
        maxWidth="max-w-md"
      >
        <form onSubmit={handleSaveSkill} className="space-y-4">
          <div>
            <label className="mb-1 block text-xs font-semibold uppercase tracking-wider text-[#59483E]">
              Skill Name
            </label>
            <input
              type="text"
              required
              value={skillForm.skill_name}
              onChange={(e) =>
                setSkillForm((p) => ({ ...p, skill_name: e.target.value }))
              }
              placeholder="e.g., GraphQL & Apollo Federation"
              className="w-full rounded-xl border border-[#E4D5C7] bg-[#FFFDF9] px-3.5 py-2.5 text-sm text-[#41261E] focus:border-[#926142] focus:outline-none"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block text-xs font-semibold uppercase tracking-wider text-[#59483E]">
                Years
              </label>
              <input
                type="number"
                min="0"
                max="40"
                value={skillForm.years_experience}
                onChange={(e) =>
                  setSkillForm((p) => ({ ...p, years_experience: e.target.value }))
                }
                className="w-full rounded-xl border border-[#E4D5C7] bg-[#FFFDF9] px-3.5 py-2.5 text-sm text-[#41261E] focus:border-[#926142] focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold uppercase tracking-wider text-[#59483E]">
                Months (0–11)
              </label>
              <input
                type="number"
                min="0"
                max="11"
                value={skillForm.experience_months}
                onChange={(e) =>
                  setSkillForm((p) => ({ ...p, experience_months: e.target.value }))
                }
                className="w-full rounded-xl border border-[#E4D5C7] bg-[#FFFDF9] px-3.5 py-2.5 text-sm text-[#41261E] focus:border-[#926142] focus:outline-none"
              />
            </div>
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold uppercase tracking-wider text-[#59483E]">
              Proficiency Level
            </label>
            <select
              value={skillForm.proficiency_level}
              onChange={(e) =>
                setSkillForm((p) => ({ ...p, proficiency_level: e.target.value }))
              }
              className="w-full rounded-xl border border-[#E4D5C7] bg-[#FFFDF9] px-3.5 py-2.5 text-sm text-[#41261E] focus:border-[#926142] focus:outline-none"
            >
              {PROFICIENCY_LEVELS.map((lvl) => (
                <option key={lvl} value={lvl}>
                  {lvl}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold uppercase tracking-wider text-[#59483E]">
              Certification (Optional)
            </label>
            <input
              type="text"
              value={skillForm.certification}
              onChange={(e) =>
                setSkillForm((p) => ({ ...p, certification: e.target.value }))
              }
              placeholder="e.g., AWS Certified Solutions Architect"
              className="w-full rounded-xl border border-[#E4D5C7] bg-[#FFFDF9] px-3.5 py-2.5 text-sm text-[#41261E] focus:border-[#926142] focus:outline-none"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold uppercase tracking-wider text-[#59483E]">
              Last Used Date
            </label>
            <input
              type="date"
              value={skillForm.last_used}
              onChange={(e) =>
                setSkillForm((p) => ({ ...p, last_used: e.target.value }))
              }
              className="w-full rounded-xl border border-[#E4D5C7] bg-[#FFFDF9] px-3.5 py-2.5 text-sm text-[#41261E] focus:border-[#926142] focus:outline-none"
            />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setSkillModalOpen(false)}
              className="inline-flex items-center gap-1 rounded-xl border border-[#E4D5C7] px-4 py-2 text-sm font-semibold text-[#59483E]"
            >
              <X className="h-4 w-4" /> Cancel
            </button>
            <button
              type="submit"
              className="inline-flex items-center gap-1 rounded-xl bg-[#926142] px-5 py-2 text-sm font-semibold text-[#FFFDF9] hover:bg-[#6B412C]"
            >
              <Check className="h-4 w-4" /> Save Skill
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
