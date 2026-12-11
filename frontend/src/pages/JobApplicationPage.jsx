import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import SeoHead from '../components/SeoHead';
import { DEGREE_GROUPS, EXPERIENCE_LEVELS, INDIA_COLLEGES } from '../data/educationOptions';
import { useLiveJobOpenings } from '../hooks/useLiveJobOpenings';
import { getBackendUnavailableMessage, submitJobApplication } from '../services/apiClient';

const OTHER_COLLEGE_OPTION = '__OTHER_COLLEGE__';
const OTHER_DEGREE_OPTION = '__OTHER_DEGREE__';

export default function JobApplicationPage() {
  const resumeInputRef = useRef(null);
  const [searchParams] = useSearchParams();
  const requestedRole = (searchParams.get('role') || '').trim();
  const jobs = useLiveJobOpenings();
  const [selectedJob, setSelectedJob] = useState(requestedRole || jobs[0]?.title || 'Software Engineer');
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [selectedDegree, setSelectedDegree] = useState('');
  const [customDegree, setCustomDegree] = useState('');
  const [collegeSearch, setCollegeSearch] = useState('');
  const [selectedCollege, setSelectedCollege] = useState('');
  const [customCollege, setCustomCollege] = useState('');
  const [experience, setExperience] = useState(EXPERIENCE_LEVELS[0]);
  const [coverNote, setCoverNote] = useState('');
  const [resume, setResume] = useState(null);
  const [statusMsg, setStatusMsg] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const matchedRequestedRole = useMemo(() => {
    if (!requestedRole) return '';
    const exactMatch = jobs.find((j) => j.title.toLowerCase() === requestedRole.toLowerCase());
    return exactMatch ? exactMatch.title : requestedRole;
  }, [jobs, requestedRole]);

  useEffect(() => {
    if (matchedRequestedRole) {
      setSelectedJob(matchedRequestedRole);
    }
  }, [matchedRequestedRole]);

  const hasSelectedInJobs = useMemo(
    () =>
      selectedJob === 'General Candidate / Fresher Talent Pool' ||
      jobs.some((j) => j.title === selectedJob),
    [jobs, selectedJob]
  );

  const filteredColleges = useMemo(() => {
    const q = collegeSearch.trim().toLowerCase();
    if (!q) return INDIA_COLLEGES;
    return INDIA_COLLEGES.filter((c) => c.toLowerCase().includes(q));
  }, [collegeSearch]);

  const resolvedDegree = selectedDegree === OTHER_DEGREE_OPTION ? customDegree.trim() : selectedDegree.trim();
  const resolvedCollege = selectedCollege === OTHER_COLLEGE_OPTION ? customCollege.trim() : selectedCollege.trim();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setStatusMsg(null);

    if (fullName.trim().length < 2) {
      setStatusMsg({ kind: 'error', text: 'Please enter your full name (minimum 2 characters).' });
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setStatusMsg({ kind: 'error', text: 'Please enter a valid Gmail or email address.' });
      return;
    }
    if (!/^[+\d\s()-]{7,20}$/.test(phone.trim())) {
      setStatusMsg({ kind: 'error', text: 'Please enter a valid mobile number (7 to 20 digits).' });
      return;
    }
    if (!resolvedDegree) {
      setStatusMsg({ kind: 'error', text: 'Please select or enter your degree.' });
      return;
    }
    if (!resolvedCollege) {
      setStatusMsg({ kind: 'error', text: 'Please select your college from the list or write your college name.' });
      return;
    }
    if (!resume) {
      setStatusMsg({ kind: 'error', text: 'Please upload your resume (PDF, DOC, or DOCX).' });
      return;
    }
    if (resume.size > 5 * 1024 * 1024) {
      setStatusMsg({ kind: 'error', text: 'Resume file exceeds 5 MB limit. Please upload a smaller PDF, DOC, or DOCX file.' });
      return;
    }

    setSubmitting(true);
    const matchedJob = jobs.find((j) => j.title === selectedJob);
    const fd = new FormData();
    if (matchedJob?.id) fd.append('jobId', String(matchedJob.id));
    fd.append('jobTitle', selectedJob);
    fd.append('fullName', fullName.trim());
    fd.append('email', email.trim());
    fd.append('phone', phone.trim());
    fd.append('degree', resolvedDegree);
    fd.append('collegeName', resolvedCollege);
    fd.append('experience', experience);
    fd.append('coverNote', coverNote.trim());
    fd.append('resume', resume);

    try {
      const res = await submitJobApplication(fd);
      setStatusMsg({
        kind: 'success',
        text:
          res?.message ||
          `Application submitted cleanly (Ref #${res?.applicationRef || 'JOB'}). Saved to database and candidate sheet pipeline.`,
      });
      setFullName('');
      setEmail('');
      setPhone('');
      setSelectedDegree('');
      setCustomDegree('');
      setCollegeSearch('');
      setSelectedCollege('');
      setCustomCollege('');
      setExperience(EXPERIENCE_LEVELS[0]);
      setCoverNote('');
      setResume(null);
      if (resumeInputRef.current) resumeInputRef.current.value = '';
    } catch (err) {
      if (err && !err.isBackendUnavailable) {
        setStatusMsg({
          kind: 'error',
          text: err.message || 'Unable to submit application. Please verify all details and file format.',
        });
      } else {
        setStatusMsg({
          kind: 'info',
          text: getBackendUnavailableMessage(
            'Candidate details validated locally. Start the Spring Boot backend (:8080) to save in MySQL and sync to the Candidate Sheet pipeline.',
            'Candidate details validated, but the backend API server is temporarily unreachable. Please retry in a few moments so your application is saved.'
          ),
        });
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="sen-page">
      <SeoHead
        title="Job Application Form | Senchola Technology Solutions"
        description="Apply to Senchola Technology Solutions — submit your degree, college details, experience, and resume directly to our recruitment team."
        canonicalPath="/job-application"
      />

      <section className="sen-page-banner">
        <div className="sen-container">
          <nav className="sen-breadcrumbs" aria-label="Breadcrumb">
            <Link to="/">Home</Link>
            <span>/</span>
            <Link to="/career">Career</Link>
            <span>/</span>
            <span>Job Application Form</span>
          </nav>
          <h1>Candidate Job Application Form</h1>
          <p>
            Submit your personal profile, Engineering or Arts &amp; Science degree, college name, experience, and
            resume directly to our talent team.
          </p>
        </div>
      </section>

      <section className="sen-section">
        <div className="sen-container sen-consultation-grid">
          <div data-reveal data-reveal-dir="left">
            <span className="sen-eyebrow">Careers at Senchola</span>
            <h2>Apply for Software, Engineering &amp; Creative Roles</h2>
            <p className="sen-consultation-lead">
              Freshers and experienced professionals across India are welcome to apply.
            </p>
            <ul className="sen-consultation-points">
              <li>
                <strong>All Engineering, Arts &amp; Science Degrees:</strong> B.E., B.Tech, BCA, MCA, B.Sc., B.A.,
                B.Com., BBA, MBA, M.Sc., Diploma, and more.
              </li>
              <li>
                <strong>All India Colleges &amp; Custom Write-In:</strong> Filter 250+ major institutions across India
                or type your own college name directly if unlisted.
              </li>
              <li>
                <strong>Secure Resume Handling:</strong> PDF, DOC, and DOCX files up to 5 MB validated for safety and
                stored securely in the recruitment database.
              </li>
            </ul>
          </div>

          <form className="sen-consultation-form sen-job-apply-form" onSubmit={handleSubmit} data-reveal data-reveal-dir="right">
            <div className="sen-field">
              <label htmlFor="cand-role">Role Applying For *</label>
              <select
                id="cand-role"
                value={selectedJob}
                onChange={(e) => setSelectedJob(e.target.value)}
              >
                {selectedJob && !hasSelectedInJobs && (
                  <option value={selectedJob}>{selectedJob}</option>
                )}
                {jobs.map((j) => (
                  <option key={j.id} value={j.title}>
                    {j.title}
                  </option>
                ))}
                <option value="General Candidate / Fresher Talent Pool">General Candidate / Fresher Talent Pool</option>
              </select>
            </div>

            <div className="sen-form-row">
              <div className="sen-field">
                <label htmlFor="cand-name">Full Name *</label>
                <input
                  id="cand-name"
                  type="text"
                  required
                  maxLength={150}
                  placeholder="e.g.Jagan Vishal"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                />
              </div>
              <div className="sen-field">
                <label htmlFor="cand-email">Gmail / Email Address *</label>
                <input
                  id="cand-email"
                  type="email"
                  required
                  maxLength={180}
                  placeholder="yourname@gmail.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </div>
            </div>

            <div className="sen-form-row">
              <div className="sen-field">
                <label htmlFor="cand-phone">Mobile Number *</label>
                <input
                  id="cand-phone"
                  type="tel"
                  required
                  maxLength={20}
                  placeholder="+91 98765 43210"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                />
              </div>
              <div className="sen-field">
                <label htmlFor="cand-exp">Experience *</label>
                <select
                  id="cand-exp"
                  value={experience}
                  onChange={(e) => setExperience(e.target.value)}
                >
                  {EXPERIENCE_LEVELS.map((lvl) => (
                    <option key={lvl} value={lvl}>
                      {lvl}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="sen-field">
              <label htmlFor="cand-degree">Degree (Engineering, Arts, Science &amp; Management) *</label>
              <select
                id="cand-degree"
                required
                value={selectedDegree}
                onChange={(e) => setSelectedDegree(e.target.value)}
              >
                <option value="">-- Select Your Degree --</option>
                {DEGREE_GROUPS.map((grp) => (
                  <optgroup key={grp.group} label={grp.group}>
                    {grp.options.map((deg) => (
                      <option key={deg} value={deg}>
                        {deg}
                      </option>
                    ))}
                  </optgroup>
                ))}
                <option value={OTHER_DEGREE_OPTION}>Other Degree (Write Your Own)</option>
              </select>
              {selectedDegree === OTHER_DEGREE_OPTION && (
                <input
                  type="text"
                  required
                  maxLength={160}
                  placeholder="Type your degree / specialization name"
                  value={customDegree}
                  onChange={(e) => setCustomDegree(e.target.value)}
                  style={{ marginTop: 8 }}
                />
              )}
            </div>

            <div className="sen-field">
              <label htmlFor="cand-college-search">College Name (India Colleges Directory) *</label>
              <input
                id="cand-college-search"
                type="search"
                placeholder="Search college or university name (e.g. PSG, Loyola, Anna, NIT)..."
                value={collegeSearch}
                onChange={(e) => setCollegeSearch(e.target.value)}
                style={{ marginBottom: 8 }}
              />
              <select
                id="cand-college"
                required
                value={selectedCollege}
                onChange={(e) => setSelectedCollege(e.target.value)}
              >
                <option value="">
                  -- Select College ({filteredColleges.length} matching) or choose Other --
                </option>
                {filteredColleges.map((col) => (
                  <option key={col} value={col}>
                    {col}
                  </option>
                ))}
                <option value={OTHER_COLLEGE_OPTION}>
                  Other / College Not Listed — Write College Name Manually
                </option>
              </select>
              {selectedCollege === OTHER_COLLEGE_OPTION && (
                <input
                  type="text"
                  required
                  maxLength={240}
                  placeholder="Write your full college & city name"
                  value={customCollege}
                  onChange={(e) => setCustomCollege(e.target.value)}
                  style={{ marginTop: 8 }}
                />
              )}
            </div>

            <div className="sen-field">
              <label htmlFor="cand-notes">Key Skills / Experience Summary (Optional)</label>
              <textarea
                id="cand-notes"
                rows="3"
                maxLength={5000}
                placeholder="Briefly describe your projects, programming languages, internships, or prior work experience..."
                value={coverNote}
                onChange={(e) => setCoverNote(e.target.value)}
              />
            </div>

            <div className="sen-field">
              <label htmlFor="cand-resume">Upload Resume (PDF, DOC, DOCX · Max 5 MB) *</label>
              <input
                id="cand-resume"
                ref={resumeInputRef}
                type="file"
                required
                accept=".pdf,.doc,.docx"
                onChange={(e) => setResume(e.target.files?.[0] || null)}
              />
            </div>

            <button type="submit" className="sen-btn sen-btn-primary sen-submit-btn" disabled={submitting}>
              {submitting ? 'Submitting Application...' : 'Submit Job Application'}
            </button>

            {statusMsg && (
              <div className={`sen-form-alert is-${statusMsg.kind}`} role="status">
                {statusMsg.text}
              </div>
            )}
          </form>
        </div>
      </section>
    </div>
  );
}
