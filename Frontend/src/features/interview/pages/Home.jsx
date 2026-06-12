import React, { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router';
import '../style/home.scss';
import { useInterview } from "../hooks/useInterview";

const Home = () => {
  const navigate = useNavigate();
  const { loading, generateReport } = useInterview();

  // Controlled Form Input States
  const [jobDescription, setJobDescription] = useState('');
  const [selfDescription, setSelfDescription] = useState('');
  const [resumeFile, setResumeFile] = useState(null);

  // UI Interactive States
  const [dragActive, setDragActive] = useState(false);
  const [error, setError] = useState(null);

  const fileInputRef = useRef(null);

  // Job description character count limits
  const charLimit = 5000;

  // Premium loading state messages
  const loadingMessages = [
    "Uploading and parsing your resume...",
    "Analyzing the target job description requirements...",
    "Matching your profile qualifications against requirements...",
    "Generating custom technical interview questions...",
    "Formulating behavioral scenarios based on your background...",
    "Drafting your personalized 7-day preparation roadmap...",
    "Finalizing your strategy report. Almost there..."
  ];
  const [loadingMsgIndex, setLoadingMsgIndex] = useState(0);

  useEffect(() => {
    let interval;
    if (loading) {
      interval = setInterval(() => {
        setLoadingMsgIndex((prevIdx) => (prevIdx + 1) % loadingMessages.length);
      }, 4000);
    }
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [loading, loadingMessages.length]);

  const handleJobDescChange = (e) => {
    const text = e.target.value;
    if (text.length <= charLimit) {
      setJobDescription(text);
    }
  };

  // Drag and Drop File Handlers
  const handleDrag = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true);
    } else if (e.type === 'dragleave') {
      setDragActive(false);
    }
  };

  const validateAndSetFile = (file) => {
    if (!file) return;

    // Check file type (PDF or DOCX)
    const allowedExtensions = ['pdf'];
    const fileExtension = file.name.split('.').pop().toLowerCase();

    const isValidType = file.type === 'application/pdf' ||
      file.type === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' ||
      allowedExtensions.includes(fileExtension);

    if (!isValidType) {
      setError('Unsupported file type. Please upload a PDF or DOCX file.');
      return;
    }

    // Check file size (max 5MB per UI requirement)
    const maxSize = 5 * 1024 * 1024; // 5MB
    if (file.size > maxSize) {
      setError('File is too large. Max size allowed is 5MB.');
      return;
    }

    setError(null);
    validateAndSetFileHelper(file);
  };

  const validateAndSetFileHelper = (file) => {
    setResumeFile(file);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      validateAndSetFile(e.dataTransfer.files[0]);
    }
  };

  const handleFileChange = (e) => {
    if (e.target.files && e.target.files[0]) {
      validateAndSetFile(e.target.files[0]);
    }
  };      

  const onUploadClick = () => {
    fileInputRef.current.click();
  };

  const removeFile = (e) => {
    e.stopPropagation();
    setResumeFile(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  // Submit Handler connected to Backend
  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);

    // Front-end validations
    if (!jobDescription.trim()) {
      setError('Target Job Description is required.');
      return;
    }

    if (!resumeFile && !selfDescription.trim()) {
      setError('Either a Resume file or a Self Description is required.');
      return;
    }

    try {
      setLoadingMsgIndex(0);
      const report = await generateReport({
        jobDescription,
        selfDescription,
        resumeFile,
      });

      if (report && report._id) {
        navigate(`/interview/${report._id}`);
      } else {
        setError('Failed to generate interview strategy. Please try again.');
      }
    } catch (err) {
      console.error(err);
      setError(err?.response?.data?.message || err.message || 'An error occurred while generating your strategy.');
    }
  };

  if (loading) {
    return (
      <main className="home">
        <header className="home-header">
          <h1 className="title">
            Creating Your Custom <span className="highlight">Interview Plan</span>
          </h1>
          <p className="subtitle">
            Analyzing job requirements and your unique profile to build a winning strategy.
          </p>
        </header>

        <div className="loader-container">
          <div className="spinner">
            <div className="double-bounce1"></div>
            <div className="double-bounce2"></div>
          </div>
          <h2 className="loader-title">Generating Your Strategy...</h2>
          <p className="loader-subtitle" style={{ minHeight: '3em' }}>
            {loadingMessages[loadingMsgIndex]}
          </p>
        </div>
      </main>
    );
  }

  return (
    <main className="home">
      {/* Header section */}
      <header className="home-header">
        <h1 className="title">
          Create Your Custom <span className="highlight">Interview Plan</span>
        </h1>
        <p className="subtitle">
          Let our AI analyze the job requirements and your unique profile to build a winning strategy.
        </p>
      </header>

      {/* Error Banner */}
      {error && (
        <div className="error-alert">
          <svg className="error-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <circle cx="12" cy="12" r="10" />
            <line x1="12" y1="8" x2="12" y2="12" />
            <line x1="12" y1="16" x2="12.01" y2="16" />
          </svg>
          <span>{error}</span>
        </div>
      )}

      {/* Card Form */}
      <form className="interview-card" onSubmit={handleSubmit}>
        <div className="card-columns">
          {/* Left Column: Job Description */}
          <div className="card-column left-column">
            <div className="section-header">
              <div className="section-title-wrap">
                <svg className="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <rect x="2" y="7" width="20" height="14" rx="2" ry="2" />
                  <path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16" />
                </svg>
                <h2>Target Job Description</h2>
              </div>
              <span className="badge required">REQUIRED</span>
            </div>

            <div className="textarea-wrapper">
              <textarea
                className="card-textarea"
                placeholder="Paste the full job description here...&#10;e.g. 'Senior Frontend Engineer at Google requires proficiency in React, TypeScript, and large-scale system design...'"
                value={jobDescription}
                onChange={handleJobDescChange}
              />
              <span className={`char-count ${jobDescription.length >= charLimit ? 'limit-reached' : ''}`}>
                {jobDescription.length} / {charLimit} chars
              </span>
            </div>
          </div>

          {/* Right Column: Profile */}
          <div className="card-column right-column">
            <div className="section-header">
              <div className="section-title-wrap">
                <svg className="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
                  <circle cx="12" cy="7" r="4" />
                </svg>
                <h2>Your Profile</h2>
              </div>
            </div>

            {/* Upload Resume Subsection */}
            <div className="profile-subsection upload-subsection">
              <div className="subsection-header">
                <span className="subsection-title">Upload Resume</span>
                <span className="badge best-results">BEST RESULTS</span>
              </div>

              <div
                className={`file-upload-zone ${dragActive ? 'drag-active' : ''}`}
                onDragEnter={handleDrag}
                onDragLeave={handleDrag}
                onDragOver={handleDrag}
                onDrop={handleDrop}
                onClick={onUploadClick}
              >
                <input
                  ref={fileInputRef}
                  type="file"
                  className="file-input"
                  accept=".pdf"
                  onChange={handleFileChange}
                />

                {!resumeFile ? (
                  <>
                    <svg className="upload-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <path d="M18 10h-1.26A8 8 0 1 0 9 20h9a5 5 0 0 0 0-10z" />
                      <polyline points="12 10 12 16" />
                      <polyline points="9 13 12 10 15 13" />
                    </svg>
                    <p className="upload-text">Click to upload or drag & drop</p>
                    <p className="upload-subtext">PDF(Max 5MB)</p>
                  </>
                ) : (
                  <div className="selected-file-banner">
                    <div className="file-info">
                      <svg className="file-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                        <polyline points="14 2 14 8 20 8" />
                      </svg>
                      <span>{resumeFile.name}</span>
                    </div>
                    <button type="button" className="remove-file-btn" onClick={removeFile} title="Remove file">
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <line x1="18" y1="6" x2="6" y2="18" />
                        <line x1="6" y1="6" x2="18" y2="18" />
                      </svg>
                    </button>
                  </div>
                )}
              </div>
            </div>

            <div className="or-divider">OR</div>

            {/* Quick Self Description Subsection */}
            <div className="profile-subsection self-desc-subsection">
              <span className="subsection-title">Quick Self-Description</span>
              <textarea
                className="self-desc-textarea"
                placeholder="Briefly describe your experience, key skills, and years of experience if you don't have a resume handy..."
                value={selfDescription}
                onChange={(e) => setSelfDescription(e.target.value)}
              />
            </div>

            {/* Info Banner Inside Right Column */}
            <div className="info-banner">
              <span className="info-icon-dot">●</span>
              <p className="info-text">
                Either a <strong>Resume</strong> or a <strong>Self Description</strong> is required to generate a personalized plan.
              </p>
            </div>
          </div>
        </div>

        {/* Card Footer Actions */}
        <div className="card-footer">
          <p className="meta-info">
            <span>AI-Powered Strategy Generation • Approx 30s</span>
          </p>
          <button
            type="submit"
            className="generate-btn"
            disabled={!jobDescription.trim() || (!resumeFile && !selfDescription.trim())}
          >
            <span>★ Generate My Interview Strategy</span>
          </button>
        </div>
      </form>
    </main>
  );
};

export default Home;