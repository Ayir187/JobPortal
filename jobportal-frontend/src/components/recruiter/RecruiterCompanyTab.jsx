import { useState, useEffect } from 'react';
import { Building2, UserCheck } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import TiltCard from '../TiltCard';
import MagneticButton from '../MagneticButton';

export default function RecruiterCompanyTab() {
  const {
    activeCompany,
    activeRecruiter,
    updateCompanyProfile,
    updateRecruiterProfile,
  } = useApp();

  const [companyForm, setCompanyForm] = useState({
    company_name: '',
    email: '',
    phone: '',
    website: '',
    industry: '',
    company_size: '',
    address: '',
    company_description: '',
  });

  const [recruiterForm, setRecruiterForm] = useState({
    designation: '',
    experience_years: 0,
    linkedin_profile: '',
    hiring_specialization: '',
  });

  useEffect(() => {
    if (activeCompany) {
      setCompanyForm({
        company_name: activeCompany.company_name || '',
        email: activeCompany.email || '',
        phone: activeCompany.phone || '',
        website: activeCompany.website || '',
        industry: activeCompany.industry || '',
        company_size: activeCompany.company_size || '',
        address: activeCompany.address || '',
        company_description: activeCompany.company_description || '',
      });
    }
  }, [activeCompany]);

  useEffect(() => {
    if (activeRecruiter) {
      setRecruiterForm({
        designation: activeRecruiter.designation || '',
        experience_years: activeRecruiter.experience_years ?? 0,
        linkedin_profile: activeRecruiter.linkedin_profile || '',
        hiring_specialization: activeRecruiter.hiring_specialization || '',
      });
    }
  }, [activeRecruiter]);

  return (
    <div className="space-y-8">
      {/* Company Profile (`companies`) */}
      <TiltCard
        maxTilt={0}
        scale={1.002}
        sheenOpacity={0.65}
        className="rounded-2xl border border-[#E4D5C7] bg-[#FFFDF9] p-6"
      >
        <div className="mb-5 flex items-center gap-3 border-b border-[#E4D5C7] pb-4">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#EDE2D6] text-[#926142]">
            <Building2 className="h-5 w-5" />
          </div>
          <div>
            <h2 className="font-editorial text-xl font-semibold text-[#41261E]">
              Company Profile
            </h2>
            <p className="text-xs text-[#88766A]">
              Manage your organization&apos;s public profile and hiring contact details.
            </p>
          </div>
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            updateCompanyProfile(companyForm);
          }}
          className="grid gap-4 sm:grid-cols-2"
        >
          <div>
            <label className="mb-1 block text-xs font-semibold uppercase tracking-wider text-[#59483E]">
              Company Name
            </label>
            <input
              type="text"
              required
              value={companyForm.company_name}
              onChange={(e) =>
                setCompanyForm((p) => ({ ...p, company_name: e.target.value }))
              }
              className="w-full rounded-xl border border-[#E4D5C7] bg-[#FFFDF9] px-3.5 py-2.5 text-sm text-[#41261E]"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold uppercase tracking-wider text-[#59483E]">
              Hiring Email
            </label>
            <input
              type="email"
              required
              value={companyForm.email}
              onChange={(e) =>
                setCompanyForm((p) => ({ ...p, email: e.target.value }))
              }
              className="w-full rounded-xl border border-[#E4D5C7] bg-[#FFFDF9] px-3.5 py-2.5 text-sm text-[#41261E]"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold uppercase tracking-wider text-[#59483E]">
              Phone
            </label>
            <input
              type="tel"
              value={companyForm.phone}
              onChange={(e) =>
                setCompanyForm((p) => ({ ...p, phone: e.target.value }))
              }
              className="w-full rounded-xl border border-[#E4D5C7] bg-[#FFFDF9] px-3.5 py-2.5 text-sm text-[#41261E]"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold uppercase tracking-wider text-[#59483E]">
              Website
            </label>
            <input
              type="text"
              value={companyForm.website}
              onChange={(e) =>
                setCompanyForm((p) => ({ ...p, website: e.target.value }))
              }
              placeholder="https://example.com or example.com"
              className="w-full rounded-xl border border-[#E4D5C7] bg-[#FFFDF9] px-3.5 py-2.5 text-sm text-[#41261E]"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold uppercase tracking-wider text-[#59483E]">
              Industry
            </label>
            <input
              type="text"
              value={companyForm.industry}
              onChange={(e) =>
                setCompanyForm((p) => ({ ...p, industry: e.target.value }))
              }
              className="w-full rounded-xl border border-[#E4D5C7] bg-[#FFFDF9] px-3.5 py-2.5 text-sm text-[#41261E]"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold uppercase tracking-wider text-[#59483E]">
              Company Size
            </label>
            <input
              type="text"
              value={companyForm.company_size}
              onChange={(e) =>
                setCompanyForm((p) => ({ ...p, company_size: e.target.value }))
              }
              className="w-full rounded-xl border border-[#E4D5C7] bg-[#FFFDF9] px-3.5 py-2.5 text-sm text-[#41261E]"
            />
          </div>
          <div className="sm:col-span-2">
            <label className="mb-1 block text-xs font-semibold uppercase tracking-wider text-[#59483E]">
              Address
            </label>
            <input
              type="text"
              value={companyForm.address}
              onChange={(e) =>
                setCompanyForm((p) => ({ ...p, address: e.target.value }))
              }
              className="w-full rounded-xl border border-[#E4D5C7] bg-[#FFFDF9] px-3.5 py-2.5 text-sm text-[#41261E]"
            />
          </div>
          <div className="sm:col-span-2">
            <label className="mb-1 block text-xs font-semibold uppercase tracking-wider text-[#59483E]">
              Company Description
            </label>
            <textarea
              rows={3}
              value={companyForm.company_description}
              onChange={(e) =>
                setCompanyForm((p) => ({ ...p, company_description: e.target.value }))
              }
              className="w-full rounded-xl border border-[#E4D5C7] bg-[#FFFDF9] px-3.5 py-2.5 text-sm text-[#41261E]"
            />
          </div>
          <div className="flex justify-end sm:col-span-2">
            <MagneticButton
              type="submit"
              className="rounded-xl bg-[#926142] px-5 py-2.5 text-sm font-semibold text-[#FFFDF9] hover:bg-[#6B412C]"
            >
              Save Company Profile
            </MagneticButton>
          </div>
        </form>
      </TiltCard>

      {/* Recruiter Profile (`recruiters`) */}
      <TiltCard
        maxTilt={0}
        scale={1.002}
        sheenOpacity={0.65}
        className="rounded-2xl border border-[#E4D5C7] bg-[#FFFDF9] p-6"
      >
        <div className="mb-5 flex items-center gap-3 border-b border-[#E4D5C7] pb-4">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#EDE2D6] text-[#926142]">
            <UserCheck className="h-5 w-5" />
          </div>
          <div>
            <h2 className="font-editorial text-xl font-semibold text-[#41261E]">
              Recruiter Profile
            </h2>
            <p className="text-xs text-[#88766A]">
              Update your role, specialization, and recruiting experience.
            </p>
          </div>
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            updateRecruiterProfile({
              ...recruiterForm,
              experience_years: Number(recruiterForm.experience_years) || 0,
            });
          }}
          className="grid gap-4 sm:grid-cols-2"
        >
          <div>
            <label className="mb-1 block text-xs font-semibold uppercase tracking-wider text-[#59483E]">
              Designation
            </label>
            <input
              type="text"
              required
              value={recruiterForm.designation}
              onChange={(e) =>
                setRecruiterForm((p) => ({ ...p, designation: e.target.value }))
              }
              className="w-full rounded-xl border border-[#E4D5C7] bg-[#FFFDF9] px-3.5 py-2.5 text-sm text-[#41261E]"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold uppercase tracking-wider text-[#59483E]">
              Years of Recruiting Experience
            </label>
            <input
              type="number"
              min="0"
              max="50"
              value={recruiterForm.experience_years}
              onChange={(e) =>
                setRecruiterForm((p) => ({ ...p, experience_years: e.target.value }))
              }
              className="w-full rounded-xl border border-[#E4D5C7] bg-[#FFFDF9] px-3.5 py-2.5 text-sm text-[#41261E]"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold uppercase tracking-wider text-[#59483E]">
              LinkedIn Profile URL
            </label>
            <input
              type="url"
              value={recruiterForm.linkedin_profile}
              onChange={(e) =>
                setRecruiterForm((p) => ({ ...p, linkedin_profile: e.target.value }))
              }
              className="w-full rounded-xl border border-[#E4D5C7] bg-[#FFFDF9] px-3.5 py-2.5 text-sm text-[#41261E]"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold uppercase tracking-wider text-[#59483E]">
              Hiring Specialization
            </label>
            <input
              type="text"
              value={recruiterForm.hiring_specialization}
              onChange={(e) =>
                setRecruiterForm((p) => ({
                  ...p,
                  hiring_specialization: e.target.value,
                }))
              }
              className="w-full rounded-xl border border-[#E4D5C7] bg-[#FFFDF9] px-3.5 py-2.5 text-sm text-[#41261E]"
            />
          </div>
          <div className="flex justify-end sm:col-span-2">
            <MagneticButton
              type="submit"
              className="rounded-xl bg-[#926142] px-5 py-2.5 text-sm font-semibold text-[#FFFDF9] hover:bg-[#6B412C]"
            >
              Save Recruiter Profile
            </MagneticButton>
          </div>
        </form>
      </TiltCard>
    </div>
  );
}
