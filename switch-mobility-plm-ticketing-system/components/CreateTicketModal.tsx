
import React, { useState, useRef } from 'react';
import { TicketPriority } from '../types';
import { autoCategorize } from '../services/geminiService';

interface CreateTicketModalProps {
  onClose: () => void;
  onSubmit: (data: any) => void;
  categories: string[];
  subCategories: Record<string, string[]>;
}

const CreateTicketModal: React.FC<CreateTicketModalProps> = ({ onClose, onSubmit, categories, subCategories }) => {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [requester, setRequester] = useState('');
  const [requesterEmail, setRequesterEmail] = useState('');
  const [category, setCategory] = useState(categories[0] || '');
  const [subCategory, setSubCategory] = useState(subCategories[categories[0]]?.[0] || '');
  const [priority, setPriority] = useState(TicketPriority.MEDIUM);
  const [image, setImage] = useState<string | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleAIAutoFill = async () => {
    if (!title && !description) return;
    setIsAnalyzing(true);
    const result = await autoCategorize(title, description);
    if (result.category && categories.includes(result.category)) {
      setCategory(result.category);
      setSubCategory(subCategories[result.category]?.[0] || '');
    }
    if (result.priority) setPriority(result.priority as TicketPriority);
    setIsAnalyzing(false);
  };

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setImage(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title || !description || !requester || !requesterEmail) {
      alert("All fields marked with * are mandatory.");
      return;
    }
    onSubmit({
      title,
      description,
      category,
      subCategory,
      priority,
      requester,
      requesterEmail,
      image: image || undefined
    });
  };

  const handleCategoryChange = (val: string) => {
    setCategory(val);
    setSubCategory(subCategories[val]?.[0] || '');
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="bg-white rounded-3xl w-full max-w-2xl overflow-hidden shadow-2xl animate-in zoom-in-95 duration-300">
        <div className="p-8 border-b border-slate-100 flex items-center justify-between">
          <h2 className="text-2xl font-bold tracking-tight">Create Manual Record</h2>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-600 transition-colors">
             <i className="fas fa-times text-xl"></i>
          </button>
        </div>
        
        <form onSubmit={handleSubmit} className="p-8 space-y-6 max-h-[80vh] overflow-y-auto">
          <div className="grid grid-cols-2 gap-6">
            <div className="space-y-2">
              <label className="text-sm font-bold text-slate-700 uppercase tracking-wider flex items-center">
                Requester Name <span className="text-red-500 ml-1">*</span>
              </label>
              <input 
                className="w-full px-4 py-3 bg-slate-50 border-none rounded-xl focus:ring-2 focus:ring-blue-500 outline-none transition-all"
                placeholder="Name"
                value={requester}
                onChange={(e) => setRequester(e.target.value)}
                required
              />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-bold text-slate-700 uppercase tracking-wider flex items-center">
                Requester Email <span className="text-red-500 ml-1">*</span>
              </label>
              <input 
                type="email"
                className="w-full px-4 py-3 bg-slate-50 border-none rounded-xl focus:ring-2 focus:ring-blue-500 outline-none transition-all"
                placeholder="Email"
                value={requesterEmail}
                onChange={(e) => setRequesterEmail(e.target.value)}
                required
              />
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-sm font-bold text-slate-700 uppercase tracking-wider flex items-center">
              Subject <span className="text-red-500 ml-1">*</span>
            </label>
            <input 
              className="w-full px-4 py-4 bg-slate-50 border-none rounded-2xl focus:ring-2 focus:ring-blue-500 outline-none text-lg transition-all"
              placeholder="What is the issue?"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
            />
          </div>

          <div className="space-y-2">
            <label className="text-sm font-bold text-slate-700 uppercase tracking-wider flex items-center">
              Detailed Description <span className="text-red-500 ml-1">*</span>
            </label>
            <textarea 
              className="w-full px-4 py-4 bg-slate-50 border-none rounded-2xl focus:ring-2 focus:ring-blue-500 outline-none text-base transition-all min-h-[120px] resize-none"
              placeholder="Log full details here..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              required
            />
          </div>

          <div className="grid grid-cols-3 gap-4">
            <div className="space-y-2">
              <label className="text-xs font-bold text-slate-700 uppercase tracking-wider flex items-center">
                Type <span className="text-red-500 ml-1">*</span>
              </label>
              <select 
                className="w-full px-3 py-3 bg-slate-50 border-none rounded-xl focus:ring-2 focus:ring-blue-500 outline-none transition-all text-xs font-bold"
                value={category}
                onChange={(e) => handleCategoryChange(e.target.value)}
                required
              >
                {categories.map(cat => (
                  <option key={cat} value={cat}>{cat}</option>
                ))}
              </select>
            </div>
            <div className="space-y-2">
              <label className="text-xs font-bold text-slate-700 uppercase tracking-wider flex items-center">
                Sub-Type
              </label>
              <select 
                className="w-full px-3 py-3 bg-slate-50 border-none rounded-xl focus:ring-2 focus:ring-emerald-500 outline-none transition-all text-xs font-bold"
                value={subCategory}
                onChange={(e) => setSubCategory(e.target.value)}
              >
                <option value="">-- None --</option>
                {(subCategories[category] || []).map(sub => (
                  <option key={sub} value={sub}>{sub}</option>
                ))}
              </select>
            </div>
            <div className="space-y-2">
              <label className="text-xs font-bold text-slate-700 uppercase tracking-wider flex items-center">
                Priority <span className="text-red-500 ml-1">*</span>
              </label>
              <select 
                className="w-full px-3 py-3 bg-slate-50 border-none rounded-xl focus:ring-2 focus:ring-blue-500 outline-none transition-all text-xs font-bold"
                value={priority}
                onChange={(e) => setPriority(e.target.value as TicketPriority)}
                required
              >
                {Object.values(TicketPriority).map(p => (
                  <option key={p} value={p}>{p}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-sm font-bold text-slate-700 uppercase tracking-wider flex items-center">
              Attachment (Optional)
            </label>
            <div className="flex items-center space-x-4">
               <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="px-4 py-2 bg-slate-100 rounded-xl text-sm font-bold hover:bg-slate-200 transition-all border border-slate-200"
              >
                {image ? 'Replace Image' : 'Select Image'}
              </button>
              <input 
                type="file" 
                ref={fileInputRef} 
                onChange={handleImageChange} 
                className="hidden" 
                accept="image/*"
              />
              {image && (
                <div className="relative w-12 h-12 rounded-lg overflow-hidden border">
                  <img src={image} alt="Attachment" className="w-full h-full object-cover" />
                </div>
              )}
            </div>
          </div>

          <div className="flex items-center justify-between pt-4">
            <button 
              type="button"
              onClick={handleAIAutoFill}
              disabled={isAnalyzing}
              className="flex items-center space-x-2 text-blue-600 font-bold hover:text-blue-700 disabled:opacity-50 transition-all px-4 py-2 rounded-xl hover:bg-blue-50"
            >
              <i className={`fas fa-magic ${isAnalyzing ? 'animate-pulse' : ''}`}></i>
              <span>{isAnalyzing ? 'Analyzing...' : 'AI Categorize'}</span>
            </button>
            <div className="flex space-x-4">
              <button 
                type="button"
                onClick={onClose}
                className="px-8 py-4 bg-slate-100 text-slate-600 rounded-2xl font-bold hover:bg-slate-200 transition-all"
              >
                Cancel
              </button>
              <button 
                type="submit"
                className="px-8 py-4 bg-blue-600 text-white rounded-2xl font-bold hover:bg-blue-700 transition-all shadow-xl shadow-blue-500/20"
              >
                Submit Record
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};

export default CreateTicketModal;
