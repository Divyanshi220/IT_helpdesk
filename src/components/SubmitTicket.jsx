import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { submitTicket, analyzeDescription } from '../utils/mockApi';
import { 
  Send, AlertCircle, FileText, CheckCircle2, 
  Sparkles, Upload, X, Loader2, Info, Lightbulb, History, ArrowRight
} from 'lucide-react';

const SubmitTicket = () => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    email: '', department: 'Engineering', system: '',
    title: '', description: '', category: '', priority: ''
  });

  const [aiSuggestions, setAiSuggestions] = useState(null);
  const [isAiLoading, setIsAiLoading] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [newTicketId, setNewTicketId] = useState('');
  const [files, setFiles] = useState([]);
  const [errors, setErrors] = useState({});

  const isFormValid = formData.email && formData.title && formData.description.length >= 10;

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    if (errors[name]) setErrors(prev => ({ ...prev, [name]: '' }));
  };

  const runAiAnalysis = useCallback(async (text) => {
    if (text.length < 15) return;
    setIsAiLoading(true);
    try {
      const result = await analyzeDescription(text);
      if (result) {
        setAiSuggestions(result);
        setFormData(prev => ({ ...prev, category: result.suggestedCategory, priority: result.suggestedPriority }));
      }
    } catch (err) { console.error("AI Analysis failed", err); }
    finally { setIsAiLoading(false); }
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => {
      if (formData.description) runAiAnalysis(formData.description);
      else setAiSuggestions(null);
    }, 1200);
    return () => clearTimeout(timer);
  }, [formData.description, runAiAnalysis]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!isFormValid) return;
    setIsSubmitting(true);
    try {
      const response = await submitTicket(formData);
      setNewTicketId(response.ticketId);
      setIsSuccess(true);
    } catch (err) {
      setErrors({ global: "Failed to submit. Check your connection." });
    } finally { setIsSubmitting(false); }
  };

  const handleFileChange = (e) => {
    const newFiles = Array.from(e.target.files).filter(f => {
       return ['image/png', 'image/jpeg', 'application/pdf'].includes(f.type) && f.size <= 5 * 1024 * 1024;
    });
    setFiles(prev => [...prev, ...newFiles]);
  };

  const removeFile = (index) => setFiles(prev => prev.filter((_, i) => i !== index));

  if (isSuccess) {
    return (
      <div style={{ maxWidth: 480, margin: '0 auto', padding: '80px 24px', textAlign: 'center' }} className="animate-fadeIn">
        <div style={{
          width: 72, height: 72, borderRadius: '50%', background: '#d1fae5', color: '#059669',
          display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 24px',
        }}>
          <CheckCircle2 size={36} />
        </div>
        <h1 style={{ fontSize: 24, fontWeight: 700, color: '#0f172a', marginBottom: 8 }}>Request Received</h1>
        <p style={{ fontSize: 14, color: '#64748b', marginBottom: 8 }}>Your issue has been logged under reference</p>
        <div style={{
          display: 'inline-block', background: '#f8fafc', border: '1px solid #f1f5f9',
          borderRadius: 8, padding: '8px 16px', fontFamily: "'JetBrains Mono', monospace",
          fontSize: 14, fontWeight: 700, color: '#0f172a', marginBottom: 32,
        }}>
          {newTicketId}
        </div>
        <div style={{ display: 'flex', gap: 12, justifyContent: 'center' }}>
          <button onClick={() => navigate('/dashboard')} className="btn btn-primary">View My Tickets</button>
          <button onClick={() => { setIsSuccess(false); setFormData({...formData, title: '', description: ''}); setFiles([]); }}
            style={{
              padding: '10px 18px', borderRadius: 6, fontWeight: 500, cursor: 'pointer',
              background: '#fff', border: '1px solid #e2e8f0', color: '#475569',
              fontFamily: 'inherit', fontSize: 14,
            }}
          >Submit Another</button>
        </div>
      </div>
    );
  }

  return (
    <div style={{ maxWidth: 960, margin: '0 auto', padding: '32px 24px' }}>
      <div style={{ display: 'flex', gap: 40, alignItems: 'flex-start' }}>
        
        {/* Main Form */}
        <div style={{ flex: 1 }} className="animate-fadeIn">
          <div style={{ marginBottom: 32 }}>
            <h1 style={{ fontSize: 24, fontWeight: 700, color: '#0f172a', marginBottom: 4 }}>Create Support Request</h1>
            <p style={{ fontSize: 14, color: '#64748b' }}>Our AI will automatically categorize and route your ticket.</p>
          </div>

          <form onSubmit={handleSubmit}>
            
            {/* Section 1 */}
            <section style={{ marginBottom: 32 }}>
              <h3 className="section-header">1. Basic Information</h3>
              
              <div className="form-group">
                <label className="form-label">Subject</label>
                <input type="text" name="title" className="form-input" value={formData.title} onChange={handleInputChange} placeholder="Short summary of what's wrong" />
                <div className="helper-text">Keep it brief and descriptive.</div>
              </div>

              <div className="form-group">
                <label className="form-label" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  Description
                  <span style={{ fontSize: 10, fontWeight: 700, color: formData.description.length < 10 ? '#ef4444' : '#94a3b8' }}>
                    {formData.description.length} chars
                  </span>
                </label>
                <textarea name="description" className="form-input" value={formData.description} onChange={handleInputChange} placeholder="Steps to reproduce, error codes, what you expected..." />
                
                {/* AI Inline Feedback */}
                <div style={{ marginTop: 12, minHeight: 32 }}>
                  {isAiLoading ? (
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 12, color: '#3b82f6', fontWeight: 500 }}>
                      <Loader2 size={12} className="animate-spin" /> Analyzing your description...
                    </div>
                  ) : aiSuggestions ? (
                    <div style={{
                      background: '#eff6ff', border: '1px solid #dbeafe', borderRadius: 8,
                      padding: 12, display: 'flex', alignItems: 'flex-start', gap: 10,
                    }} className="animate-fadeIn">
                      <Sparkles size={14} style={{ color: '#3b82f6', marginTop: 2, flexShrink: 0 }} />
                      <div style={{ fontSize: 12, color: '#1e40af' }}>
                        <strong>AI Observation:</strong> This looks like a <strong style={{ textDecoration: 'underline' }}>{aiSuggestions.suggestedCategory}</strong> issue.
                        We've pre-selected the category and priority below.
                      </div>
                    </div>
                  ) : formData.description.length > 5 && (
                    <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 11, color: '#94a3b8' }}>
                      <Info size={12} /> AI insights will appear as you describe the problem.
                    </div>
                  )}
                </div>
              </div>
            </section>

            {/* Section 2 */}
            <section style={{ marginBottom: 32 }}>
              <h3 className="section-header">2. Details</h3>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20 }}>
                <div className="form-group">
                  <label className="form-label">Work Email</label>
                  <input type="email" name="email" className="form-input" value={formData.email} onChange={handleInputChange} placeholder="you@company.com" />
                </div>
                <div className="form-group">
                  <label className="form-label">Department</label>
                  <select name="department" className="form-input" value={formData.department} onChange={handleInputChange}>
                    <option value="Engineering">Engineering</option>
                    <option value="Marketing">Marketing</option>
                    <option value="Sales">Sales</option>
                    <option value="HR">HR</option>
                    <option value="Finance">Finance</option>
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label">System / Asset (Optional)</label>
                  <input type="text" name="system" className="form-input" value={formData.system} onChange={handleInputChange} placeholder="e.g. Laptop-ID-1234" />
                </div>
                <div className="form-group">
                  <label className="form-label">Urgency Level</label>
                  <select name="priority" className="form-input" value={formData.priority} onChange={handleInputChange}>
                    <option value="">Select Urgency</option>
                    <option value="Low">Low - Question</option>
                    <option value="Medium">Medium - Standard</option>
                    <option value="High">High - Critical</option>
                  </select>
                </div>
              </div>
            </section>

            {/* Section 3 */}
            <section style={{ marginBottom: 32 }}>
              <h3 className="section-header">3. Attachments</h3>
              <div className="drop-zone" onClick={() => document.getElementById('fileInput').click()}>
                <Upload size={20} style={{ color: '#94a3b8', margin: '0 auto 8px', display: 'block' }} />
                <p style={{ fontSize: 14, fontWeight: 600, color: '#475569' }}>Drop files or click to browse</p>
                <p style={{ fontSize: 11, color: '#94a3b8', marginTop: 4 }}>Accepts PNG, JPG, PDF (Max 5MB)</p>
                <input type="file" id="fileInput" style={{ display: 'none' }} multiple onChange={handleFileChange} />
              </div>
              
              {files.length > 0 && (
                <div style={{ marginTop: 12, display: 'flex', flexDirection: 'column', gap: 8 }}>
                  {files.map((file, idx) => (
                    <div key={idx} className="file-preview" style={{ marginTop: 0 }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8, overflow: 'hidden' }}>
                        <FileText size={14} style={{ color: '#94a3b8', flexShrink: 0 }} />
                        <span style={{ fontSize: 12, color: '#475569', fontWeight: 500 }}>{file.name}</span>
                        <span style={{ fontSize: 10, color: '#94a3b8' }}>{(file.size / 1024).toFixed(0)}KB</span>
                      </div>
                      <button type="button" onClick={() => removeFile(idx)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#94a3b8', padding: 2 }}>
                        <X size={14} />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </section>

            {errors.global && (
              <div style={{
                background: '#fef2f2', border: '1px solid #fecaca', padding: 14, borderRadius: 8,
                display: 'flex', alignItems: 'center', gap: 10, color: '#dc2626', fontSize: 13, fontWeight: 500, marginBottom: 16,
              }}>
                <AlertCircle size={16} /> {errors.global}
              </div>
            )}

            <button
              type="submit"
              className="btn btn-primary"
              disabled={isSubmitting || !isFormValid}
              style={{ width: '100%', padding: '14px 18px', fontSize: 15, borderRadius: 10 }}
            >
              {isSubmitting ? (
                <span style={{ display: 'flex', alignItems: 'center', gap: 8 }}><Loader2 className="animate-spin" size={18} /> Submitting...</span>
              ) : (
                <span style={{ display: 'flex', alignItems: 'center', gap: 8 }}><Send size={16} /> Send Ticket</span>
              )}
            </button>
            {!isFormValid && formData.description.length > 0 && formData.description.length < 10 && (
              <p style={{ textAlign: 'center', fontSize: 11, color: '#ef4444', marginTop: 8, fontWeight: 500 }}>Description must be at least 10 characters.</p>
            )}
          </form>
        </div>

        {/* Sidebar */}
        <div style={{ width: 260, flexShrink: 0 }}>
          <div style={{
            background: '#fff', border: '1px solid #f1f5f9', borderRadius: 12,
            padding: 20, marginBottom: 16, boxShadow: '0 1px 3px rgba(0,0,0,0.04)',
          }}>
            <h3 style={{ fontSize: 11, fontWeight: 700, color: '#0f172a', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: 16, display: 'flex', alignItems: 'center', gap: 6 }}>
              <Lightbulb size={13} style={{ color: '#f59e0b' }} /> Pro Tips
            </h3>
            <div style={{ marginBottom: 14 }}>
              <div style={{ fontSize: 12, fontWeight: 600, color: '#334155', marginBottom: 4 }}>Be Specific</div>
              <p style={{ fontSize: 11, color: '#64748b', lineHeight: 1.5 }}>Mentioning the specific app or error code helps our AI route your ticket faster.</p>
            </div>
            <div>
              <div style={{ fontSize: 12, fontWeight: 600, color: '#334155', marginBottom: 4 }}>Use Screenshots</div>
              <p style={{ fontSize: 11, color: '#64748b', lineHeight: 1.5 }}>A picture is worth a thousand error logs. Attach images for UI bugs.</p>
            </div>
          </div>

          <div style={{
            background: '#fff', border: '1px solid #f1f5f9', borderRadius: 12,
            padding: 20, boxShadow: '0 1px 3px rgba(0,0,0,0.04)',
          }}>
            <h3 style={{ fontSize: 11, fontWeight: 700, color: '#0f172a', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: 12, display: 'flex', alignItems: 'center', gap: 6 }}>
              <History size={13} style={{ color: '#3b82f6' }} /> Recent Activity
            </h3>
            <p style={{ fontSize: 11, color: '#94a3b8', fontStyle: 'italic', marginBottom: 8 }}>No tickets in the last 24 hours.</p>
            <Link to="/dashboard" style={{ fontSize: 11, fontWeight: 600, color: '#3b82f6', textDecoration: 'none', display: 'flex', alignItems: 'center', gap: 4 }}>
              View full history <ArrowRight size={10} />
            </Link>
          </div>
        </div>

      </div>
    </div>
  );
};

export default SubmitTicket;
