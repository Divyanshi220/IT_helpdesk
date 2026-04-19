import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  Send, Sparkles, UploadCloud, X, CheckCircle, 
  AlertCircle, ChevronRight, File as FileIcon 
} from 'lucide-react';
import { submitTicket, analyzeDescription } from '../utils/mockApi';

const SubmitTicket = () => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    email: '',
    department: '',
    system: '',
    title: '',
    description: '',
    category: '',
    priority: '',
    justification: ''
  });

  const [errors, setErrors] = useState({});
  const [file, setFile] = useState(null);
  const [isDragging, setIsDragging] = useState(false);
  
  // AI Simulation State
  const [aiSuggestions, setAiSuggestions] = useState(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const debounceRef = useRef(null);

  // Form Submission State
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submittedTicket, setSubmittedTicket] = useState(null);

  // Handle Input Change
  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    
    // Clear specific error on change
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: null }));
    }

    // Trigger AI analysis when description changes
    if (name === 'description') {
      setIsAnalyzing(true);
      if (debounceRef.current) clearTimeout(debounceRef.current);
      
      debounceRef.current = setTimeout(async () => {
        if (value.length >= 5) {
          const suggestions = await analyzeDescription(value);
          setAiSuggestions(suggestions);
          if (suggestions) {
             setFormData(prev => ({
                ...prev, 
                category: prev.category || suggestions.suggestedCategory,
                priority: prev.priority || suggestions.suggestedPriority
             }));
          }
        } else {
          setAiSuggestions(null);
        }
        setIsAnalyzing(false);
      }, 800);
    }
  };

  // Drag and Drop Handlers
  const handleDragOver = useCallback((e) => {
    e.preventDefault();
    setIsDragging(true);
  }, []);

  const handleDragLeave = useCallback((e) => {
    e.preventDefault();
    setIsDragging(false);
  }, []);

  const handleDrop = useCallback((e) => {
    e.preventDefault();
    setIsDragging(false);
    
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      validateAndSetFile(e.dataTransfer.files[0]);
    }
  }, []);

  const handleFileChange = (e) => {
    if (e.target.files && e.target.files.length > 0) {
      validateAndSetFile(e.target.files[0]);
    }
  };

  const validateAndSetFile = (selectedFile) => {
    const validTypes = ['image/jpeg', 'image/png', 'application/pdf'];
    if (!validTypes.includes(selectedFile.type)) {
      setErrors(prev => ({ ...prev, file: 'Only JPG, PNG or PDF files are allowed.' }));
      return;
    }
    
    if (selectedFile.size > 5 * 1024 * 1024) { // 5MB
      setErrors(prev => ({ ...prev, file: 'File must be under 5MB.' }));
      return;
    }

    setErrors(prev => ({ ...prev, file: null }));
    setFile(selectedFile);
  };

  // Validation
  const validateForm = () => {
    const newErrors = {};
    if (!formData.email.includes('@')) newErrors.email = "Valid email is required";
    if (formData.title.length < 5) newErrors.title = "Title must be at least 5 characters";
    if (formData.description.length < 10) newErrors.description = "Please describe the issue in more detail";
    if (!formData.department) newErrors.department = "Department is required";
    if (!formData.category) newErrors.category = "Category is required";

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  // Form Submission
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validateForm()) return;

    setIsSubmitting(true);
    try {
      const response = await submitTicket({ ...formData, file });
      setSubmittedTicket(response.data);
    } catch (error) {
      setErrors(prev => ({ ...prev, submit: error.message }));
    } finally {
      setIsSubmitting(false);
    }
  };

  // Success Screen
  if (submittedTicket) {
    return (
      <div className="min-h-screen flex items-center justify-center p-6">
        <div className="glass-panel max-w-lg w-full p-8 text-center animate-fadeIn">
          <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-success/20 text-success mb-6">
            <CheckCircle size={40} />
          </div>
          <h2 className="text-3xl font-bold mb-2">Ticket Created Successfully 🎉</h2>
          <p className="text-text-muted mb-6">We've received your request and our automated systems have categorized it. Our agents will assist you shortly.</p>
          
          <div className="bg-bg-darker/50 border border-glass-border rounded-lg p-6 mb-8 text-left">
            <div className="text-sm text-text-muted mb-1">Ticket ID</div>
            <div className="text-2xl font-mono text-primary mb-4">{submittedTicket.id}</div>
            
            <div className="text-sm text-text-muted mb-1">Title</div>
            <div className="font-medium text-text-light mb-4">{submittedTicket.title}</div>
            
            <div className="flex gap-4">
               <div>
                  <div className="text-sm text-text-muted mb-1">Status</div>
                  <div className="inline-flex items-center px-2 py-1 rounded bg-secondary/20 text-secondary text-sm font-medium">
                     {submittedTicket.status}
                  </div>
               </div>
               <div>
                  <div className="text-sm text-text-muted mb-1">Priority</div>
                  <div className={`inline-flex items-center px-2 py-1 rounded text-sm font-medium ${
                     submittedTicket.priority === 'High' ? 'bg-error/20 text-error' : 
                     submittedTicket.priority === 'Medium' ? 'bg-warning/20 text-warning' : 
                     'bg-success/20 text-success'
                  }`}>
                     {submittedTicket.priority || 'Low'}
                  </div>
               </div>
            </div>
          </div>
          
          <div className="flex gap-4">
            <button className="btn btn-primary flex-1" onClick={() => setSubmittedTicket(null)}>
              Create Another
            </button>
            <button 
              className="btn bg-bg-darker hover:bg-glass-bg border border-glass-border flex-1"
              onClick={() => navigate('/dashboard')}
            >
              View Tickets
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Form Screen
  return (
    <div className="min-h-screen flex items-center justify-center p-6 py-12">
      <div className="max-w-4xl w-full grid md:grid-cols-[1fr_350px] gap-8">
        
        {/* Main Form Panel */}
        <div className="glass-panel p-8 animate-fadeIn">
          <div className="mb-8">
            <h1 className="text-3xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-primary to-secondary">
              Submit a Ticket
            </h1>
            <p className="text-text-muted mt-2">Our AI system will analyze your issue for faster routing.</p>
          </div>

          <form onSubmit={handleSubmit}>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
               <div className="input-group">
                 <input 
                   type="email" name="email" id="email"
                   className={`input-field ${errors.email ? 'error' : ''}`}
                   placeholder=" "
                   value={formData.email} onChange={handleChange}
                 />
                 <label htmlFor="email" className="input-label">User Email / ID</label>
                 {errors.email && <span className="error-text"><AlertCircle size={14} /> {errors.email}</span>}
               </div>

               <div className="input-group">
                 <select 
                   name="department" id="department"
                   className={`input-field ${errors.department ? 'error' : ''}`}
                   value={formData.department} onChange={handleChange}
                 >
                   <option value="" disabled hidden></option>
                   <option value="IT">IT</option>
                   <option value="HR">HR</option>
                   <option value="Finance">Finance</option>
                   <option value="Engineering">Engineering</option>
                 </select>
                 <label htmlFor="department" className="input-label">Department</label>
                 {errors.department && <span className="error-text"><AlertCircle size={14} /> {errors.department}</span>}
               </div>
            </div>

            <div className="input-group">
              <input 
                type="text" name="system" id="system"
                className="input-field" placeholder=" "
                value={formData.system} onChange={handleChange}
              />
              <label htmlFor="system" className="input-label">System or Device Affected (Optional)</label>
            </div>

            <div className="input-group mt-6">
              <input 
                type="text" name="title" id="title"
                className={`input-field ${errors.title ? 'error' : ''}`}
                placeholder=" "
                value={formData.title} onChange={handleChange}
              />
              <label htmlFor="title" className="input-label">Issue Title</label>
              {errors.title && <span className="error-text"><AlertCircle size={14} /> {errors.title}</span>}
            </div>

            <div className="input-group">
              <textarea 
                name="description" id="description"
                className={`input-field ${errors.description ? 'error' : ''}`}
                placeholder=" "
                value={formData.description} onChange={handleChange}
              />
              <label htmlFor="description" className="input-label">Describe your issue in detail</label>
              <div className="flex justify-between items-center mt-1">
                 {errors.description ? (
                   <span className="error-text"><AlertCircle size={14} /> {errors.description}</span>
                 ) : <span></span>}
                 <span className="text-xs text-text-muted">{formData.description.length} chars</span>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-6">
               <div className="input-group">
                 <select 
                   name="category" id="category"
                   className={`input-field ${errors.category ? 'error' : ''}`}
                   value={formData.category} onChange={handleChange}
                 >
                   <option value="" disabled hidden></option>
                   <option value="Hardware">Hardware</option>
                   <option value="Software">Software</option>
                   <option value="Network">Network</option>
                   <option value="Access">Access & Security</option>
                 </select>
                 <label htmlFor="category" className="input-label">Category</label>
                 {errors.category && <span className="error-text"><AlertCircle size={14} /> {errors.category}</span>}
               </div>

               <div className="input-group">
                 <select 
                   name="priority" id="priority"
                   className="input-field"
                   value={formData.priority} onChange={handleChange}
                 >
                   <option value="" disabled hidden></option>
                   <option value="Low">Low</option>
                   <option value="Medium">Medium</option>
                   <option value="High">High</option>
                 </select>
                 <label htmlFor="priority" className="input-label">Expected Priority (Optional)</label>
               </div>
            </div>

            <div className="mb-8">
               <label className="block text-sm text-text-muted mb-2 font-medium">Attachments</label>
               <div 
                 className={`drop-zone ${isDragging ? 'active' : ''}`}
                 onDragOver={handleDragOver}
                 onDragLeave={handleDragLeave}
                 onDrop={handleDrop}
                 onClick={() => document.getElementById('file-upload').click()}
               >
                 <UploadCloud className="mx-auto text-primary mb-2" size={32} />
                 <p className="text-sm text-text-light font-medium">Click or drag file to this area to upload</p>
                 <p className="text-xs text-text-muted mt-1">Support for PNG, JPG, or PDF (Max 5MB)</p>
                 <input 
                   id="file-upload" type="file" className="hidden"
                   onChange={handleFileChange} accept=".png,.jpg,.jpeg,.pdf"
                 />
               </div>
               {errors.file && <span className="error-text mt-2"><AlertCircle size={14} /> {errors.file}</span>}
               
               {file && (
                  <div className="file-preview">
                     <div className="flex items-center gap-3">
                        <FileIcon className="text-secondary" size={20} />
                        <div className="text-sm">
                           <div className="font-medium truncate max-w-[200px]">{file.name}</div>
                           <div className="text-text-muted text-xs">{(file.size / 1024 / 1024).toFixed(2)} MB</div>
                        </div>
                     </div>
                     <button type="button" onClick={() => setFile(null)} className="text-text-muted hover:text-error transition">
                        <X size={18} />
                     </button>
                  </div>
               )}
            </div>

            {errors.submit && (
               <div className="p-3 mb-6 rounded bg-error/10 border border-error/20 text-error text-sm flex items-center gap-2">
                  <AlertCircle size={16} /> {errors.submit}
               </div>
            )}

            <button 
              type="submit" 
              className="btn btn-primary w-full py-4 text-lg mt-4"
              disabled={isSubmitting || Object.keys(errors).some(k => errors[k])}
            >
              {isSubmitting ? (
                 <><Sparkles className="animate-spin" size={20} /> Submitting Ticket...</>
              ) : (
                 <>Submit Ticket <Send size={20} /></>
               )}
            </button>
          </form>
        </div>

        {/* AI Sidebar Panel */}
        <div className="flex flex-col gap-6">
          <div className="glass-panel p-6 h-fit sticky top-6">
            <div className="flex items-center gap-2 mb-4">
              <Sparkles className="text-secondary" size={20} />
              <h3 className="font-semibold text-lg">AI Assistant</h3>
            </div>
            
            <p className="text-sm text-text-muted mb-6">
              I'm actively analyzing your issue to help route your ticket appropriately.
            </p>

            <div className="space-y-4">
               {/* Analysis State Indicator */}
               <div className="p-4 rounded-lg bg-bg-darker border border-glass-border">
                  <div className="text-xs text-text-muted uppercase tracking-wider mb-2 font-semibold">Live Analysis</div>
                  {isAnalyzing ? (
                     <div className="flex items-center gap-2 text-primary text-sm animate-pulse">
                        <Sparkles size={14} /> Processing description...
                     </div>
                  ) : aiSuggestions ? (
                     <div className="space-y-3">
                        <div className="flex justify-between items-center text-sm">
                           <span className="text-text-light flex items-center gap-2"><ChevronRight size={14} className="text-secondary"/> Suggested Category</span>
                           <span className="font-medium bg-secondary/10 text-secondary px-2 py-0.5 rounded text-xs">{aiSuggestions.suggestedCategory}</span>
                        </div>
                        <div className="flex justify-between items-center text-sm">
                           <span className="text-text-light flex items-center gap-2"><ChevronRight size={14} className="text-error"/> Predicted Priority</span>
                           <span className="font-medium bg-error/10 text-error px-2 py-0.5 rounded text-xs">{aiSuggestions.suggestedPriority}</span>
                        </div>
                        <div className="w-full bg-glass-bg rounded-full h-1.5 mt-2">
                           <div className="bg-success h-1.5 rounded-full" style={{ width: `${aiSuggestions.confidenceScore * 100}%` }}></div>
                        </div>
                        <div className="text-right text-[10px] text-text-muted mt-1">Confidence Score: {Math.round(aiSuggestions.confidenceScore * 100)}%</div>
                     </div>
                  ) : (
                     <div className="text-sm text-text-muted italic">Type at least 5 characters in description...</div>
                  )}
               </div>

               <div className="p-4 rounded-lg bg-primary/10 border border-primary/20">
                  <div className="flex gap-3">
                     <AlertCircle className="text-primary shrink-0" size={18} />
                     <p className="text-xs text-primary leading-relaxed">
                        Tickets submitted with descriptive and precise context are resolved 40% faster.
                     </p>
                  </div>
               </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SubmitTicket;
