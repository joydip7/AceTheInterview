import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router';
import '../style/interview.scss';
import { useInterview } from '../hooks/useInterview';

const Interview = () => {
  const { interviewId } = useParams();
  const { loading, report, getReportById } = useInterview();
  const [activeTab, setActiveTab] = useState('technical'); // 'technical' | 'behavioral' | 'roadmap'
  const [openQuestionIdx, setOpenQuestionIdx] = useState(null);

  useEffect(() => {
    if (interviewId) {
      getReportById(interviewId).catch((err) => {
        console.error("Error loading report:", err);
      });
    }
  }, [interviewId, getReportById]);

  const toggleQuestion = (idx) => {
    setOpenQuestionIdx(openQuestionIdx === idx ? null : idx);
  };

  if (loading) {
    return (
      <main className="interview-page" style={{ justifyContent: 'center', alignItems: 'center', minHeight: '80vh' }}>
        <div className="loader-container">
          <div className="spinner">
            <div className="double-bounce1"></div>
            <div className="double-bounce2"></div>
          </div>
          <h2 className="loader-title">Loading Strategy Report...</h2>
          <p className="loader-subtitle">Please wait while we retrieve your custom interview strategy from the database.</p>
        </div>
      </main>
    );
  }

  if (!report) {
    return (
      <main className="interview-page" style={{ justifyContent: 'center', alignItems: 'center', minHeight: '80vh' }}>
        <div className="error-alert" style={{ maxWidth: '600px', margin: '0 auto', textAlign: 'center' }}>
          <span>No interview strategy report found. Please try generating a new one.</span>
        </div>
      </main>
    );
  }

  const technicalQuestions = report.technicalQuestions || [];
  const behavioralQuestions = report.behavioralQuestions || [];
  const preparationPlan = report.preparationPlan || [];
  const skillGaps = report.skillGaps || [];
  const matchScore = report.matchScore || 0;
  const title = report.title || "Target Position";

  const getQuestionCountLabel = () => {
    if (activeTab === 'technical') {
      return `${technicalQuestions.length} questions`;
    } else if (activeTab === 'behavioral') {
      return `${behavioralQuestions.length} questions`;
    } else {
      return `${preparationPlan.length} days`;
    }
  };

  const getContentTitle = () => {
    if (activeTab === 'technical') return 'Technical Questions';
    if (activeTab === 'behavioral') return 'Behavioral Questions';
    return 'Road Map';
  };

  return (
    <main className="interview-page">
      <header className="interview-header">
        <h1 className="title">
          Your Customized <span className="highlight">Interview Strategy</span>
        </h1>
        <p className="subtitle">Prepared for: {title}</p>
      </header>

      <section className="results-card">
        {/* Left Column: Navigation Menu */}
        <div className="card-column left-col">
          <div className="sidebar-header">SECTIONS</div>
          <nav className="nav-menu">
            <button
              className={`nav-btn ${activeTab === 'technical' ? 'active' : ''}`}
              onClick={() => {
                setActiveTab('technical');
                setOpenQuestionIdx(null);
              }}
            >
              <svg className="nav-icon" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                <polyline points="16 18 22 12 16 6" />
                <polyline points="8 6 2 12 8 18" />
              </svg>
              <span>Technical Questions</span>
            </button>

            <button
              className={`nav-btn ${activeTab === 'behavioral' ? 'active' : ''}`}
              onClick={() => {
                setActiveTab('behavioral');
                setOpenQuestionIdx(null);
              }}
            >
              <svg className="nav-icon" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
              </svg>
              <span>Behavioral Questions</span>
            </button>

            <button
              className={`nav-btn ${activeTab === 'roadmap' ? 'active' : ''}`}
              onClick={() => {
                setActiveTab('roadmap');
                setOpenQuestionIdx(null);
              }}
            >
              <svg className="nav-icon" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                <polygon points="3 11 22 2 13 21 11 13 3 11" />
              </svg>
              <span>Road Map</span>
            </button>
          </nav>
        </div>

        {/* Center Column: Main Content */}
        <div className="card-column center-col">
          {/* Header Row */}
          <div className="content-header-row">
            <h2 className="content-title">{getContentTitle()}</h2>
            <span className="count-badge">{getQuestionCountLabel()}</span>
          </div>

          <div className="header-divider-line" />

          {/* Technical Section */}
          {activeTab === 'technical' && (
            <div className="questions-list">
              {technicalQuestions.map((q, idx) => (
                <div key={idx} className={`question-item ${openQuestionIdx === idx ? 'open' : ''}`}>
                  <button className="question-trigger" onClick={() => toggleQuestion(idx)}>
                    <div className="trigger-left">
                      <span className="q-index">Q{idx + 1}</span>
                      <span className="question-text">{q.question}</span>
                    </div>
                    <svg className="chevron" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" width="14" height="14">
                      <polyline points="6 9 12 15 18 9" />
                    </svg>
                  </button>
                  {openQuestionIdx === idx && (
                    <div className="question-content">
                      <div className="content-subbadge intention-badge">INTENTION</div>
                      <p className="subcontent-text">{q.intention}</p>

                      <div className="content-subbadge answer-badge">MODEL ANSWER</div>
                      <p className="subcontent-text">{q.answer}</p>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}

          {/* Behavioral Section */}
          {activeTab === 'behavioral' && (
            <div className="questions-list">
              {behavioralQuestions.map((q, idx) => (
                <div key={idx} className={`question-item ${openQuestionIdx === idx ? 'open' : ''}`}>
                  <button className="question-trigger" onClick={() => toggleQuestion(idx)}>
                    <div className="trigger-left">
                      <span className="q-index">Q{idx + 1}</span>
                      <span className="question-text">{q.question}</span>
                    </div>
                    <svg className="chevron" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" width="14" height="14">
                      <polyline points="6 9 12 15 18 9" />
                    </svg>
                  </button>
                  {openQuestionIdx === idx && (
                    <div className="question-content">
                      <div className="content-subbadge intention-badge">INTENTION</div>
                      <p className="subcontent-text">{q.intention}</p>

                      <div className="content-subbadge answer-badge">MODEL ANSWER</div>
                      <p className="subcontent-text">{q.answer}</p>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}

          {/* Road Map Section */}
          {activeTab === 'roadmap' && (
            <div className="roadmap-timeline">
              {preparationPlan.map((dayPlan, idx) => (
                <div key={idx} className="timeline-item">
                  <div className="timeline-node" />
                  <div className="timeline-card">
                    <div className="timeline-header">
                      <span className="day-badge">Day {dayPlan.day}</span>
                      <span className="focus-text">{dayPlan.focus}</span>
                    </div>
                    <ul className="tasks-list">
                      {dayPlan.tasks.map((task, taskIdx) => (
                        <li key={taskIdx} className="task-item">{task}</li>
                      ))}
                    </ul>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Right Column: Match Score & Skill Gaps */}
        <div className="card-column right-col">
          {/* Match Score Section */}
          <div className="sidebar-meta-section">
            <h3 className="meta-title">MATCH SCORE</h3>
            <div className="score-ring-wrapper">
              <svg className="score-ring-svg" width="110" height="110" viewBox="0 0 100 100">
                <circle className="track" cx="50" cy="50" r="42" stroke="#222b35" strokeWidth="6" fill="transparent" />
                <circle
                  className="fill"
                  cx="50"
                  cy="50"
                  r="42"
                  stroke="#10b981"
                  strokeWidth="6"
                  fill="transparent"
                  strokeDasharray="263.89"
                  strokeDashoffset={263.89 - (matchScore / 100) * 263.89}
                  strokeLinecap="round"
                />
              </svg>
              <div className="score-inner-text">
                <span className="percentage-val">{matchScore}</span>
                <span className="percentage-symbol">%</span>
              </div>
            </div>
            <p className="match-status-text">
              {matchScore >= 80 ? "Strong match for this role" : matchScore >= 50 ? "Moderate match for this role" : "Needs significant prep"}
            </p>
          </div>

          <div className="meta-divider" />

          {/* Skill Gaps Section */}
          <div className="sidebar-meta-section">
            <h3 className="meta-title">SKILL GAPS</h3>
            <div className="severity-blocks-list">
              {skillGaps.map((gap, idx) => (
                <div key={idx} className={`severity-block severity-${gap.severity?.toLowerCase() || 'low'}`}>
                  <span className="gap-skill-name">{gap.skill}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>
    </main>
  );
};

export default Interview;