
import React, { useState, useRef } from 'react';
import { TicketPriority } from '../types';
import { autoCategorize } from '../services/geminiService';

interface UserCreatePageProps {
  onSubmit: (data: any) => void;
  onNavigateToTickets: () => void;
  categories: string[];
  subCategories: Record<string, string[]>;
}

const UserCreatePage: React.FC<UserCreatePageProps> = ({ onSubmit, onNavigateToTickets, categories, subCategories }) => {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [requester, setRequester] = useState('');
  const [requesterEmail, setRequesterEmail] = useState('');
  const [category, setCategory] = useState(categories[0] || 'Other');
  const [subCategory, setSubCategory] = useState(subCategories[categories[0]]?.[0] || '');
  const [priority, setPriority] = useState(TicketPriority.MEDIUM);
  const [image, setImage] = useState<string | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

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
      alert("Please fill in all mandatory fields.");
      return;
    }
    
    onSubmit({
      title,
      description,
      category, // Still submitted with default or AI-suggested value
      subCategory,
      priority,
      requester,
      requesterEmail,
      image: image || undefined
    });
    
    setIsSubmitted(true);
    setTitle('');
    setDescription('');
    setRequester('');
    setRequesterEmail('');
    setImage(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  if (isSubmitted) {
    return (
      <div className="h-full flex flex-col items-center justify-center p-8 text-center animate-in fade-in zoom-in-95 duration-500">
        <div className="w-24 h-24 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center text-4xl mb-6 shadow-xl shadow-emerald-500/10">
          <i className="fas fa-check"></i>
        </div>
        <h1 className="text-4xl font-bold text-slate-900 mb-4 tracking-tight">Ticket Submitted!</h1>
        <p className="text-slate-500 text-lg max-w-md mb-8">
          Your request has been securely logged. Office administrators will triage your ticket and assign it to a staff member.
        </p>
        <div className="flex flex-col sm:flex-row gap-4">
          <button 
            onClick={onNavigateToTickets}
            className="px-8 py-4 bg-slate-900 text-white rounded-2xl font-bold hover:bg-slate-800 transition-all shadow-xl shadow-slate-900/10 flex items-center justify-center"
          >
            <i className="fas fa-list-ul mr-2"></i>
            View My Tickets
          </button>
          <button 
            onClick={() => setIsSubmitted(false)}
            className="px-8 py-4 bg-blue-600 text-white rounded-2xl font-bold hover:bg-blue-700 transition-all shadow-xl shadow-blue-500/20 flex items-center justify-center"
          >
            <i className="fas fa-plus mr-2"></i>
            Submit Another
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto p-12 animate-in fade-in slide-in-from-bottom-8 duration-700">
      <div className="mb-12">
        <h1 className="text-4xl font-extrabold text-slate-900 tracking-tight">How can we help today?</h1>
        <p className="text-xl text-slate-500 mt-3 font-medium">Please describe your request below. Our team will review and prioritize it shortly.</p>
      </div>

      <form onSubmit={handleSubmit} className="bg-white rounded-[2rem] p-10 border border-slate-100 desktop-shadow space-y-8">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <div className="space-y-3">
            <label className="text-sm font-bold text-slate-700 uppercase tracking-widest flex items-center">
              Your Name / ID <span className="text-red-500 ml-1">*</span>
            </label>
            <input 
              className="w-full px-6 py-5 bg-slate-50 border-2 border-transparent rounded-2xl focus:border-blue-500 focus:bg-white outline-none text-lg transition-all"
              placeholder="e.g. John Doe"
              value={requester}
              onChange={(e) => setRequester(e.target.value)}
              required
            />
          </div>
          <div className="space-y-3">
            <label className="text-sm font-bold text-slate-700 uppercase tracking-widest flex items-center">
              Office Email <span className="text-red-500 ml-1">*</span>
            </label>
            <input 
              type="email"
              className="w-full px-6 py-5 bg-slate-50 border-2 border-transparent rounded-2xl focus:border-blue-500 focus:bg-white outline-none text-lg transition-all"
              placeholder="john.doe@switchmobilityev.com"
              value={requesterEmail}
              onChange={(e) => setRequesterEmail(e.target.value)}
              required
            />
          </div>
        </div>

        <div className="space-y-3">
          <label className="text-sm font-bold text-slate-700 uppercase tracking-widest flex items-center">
            Problem Title <span className="text-red-500 ml-1">*</span>
          </label>
          <input 
            className="w-full px-6 py-5 bg-slate-50 border-2 border-transparent rounded-2xl focus:border-blue-500 focus:bg-white outline-none text-lg transition-all"
            placeholder="Briefly summarize the issue..."
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            required
          />
        </div>

        <div className="space-y-3">
          <label className="text-sm font-bold text-slate-700 uppercase tracking-widest flex items-center">
            Full Description <span className="text-red-500 ml-1">*</span>
          </label>
          <textarea 
            className="w-full px-6 py-5 bg-slate-50 border-2 border-transparent rounded-2xl focus:border-blue-500 focus:bg-white outline-none text-lg transition-all min-h-[150px] resize-none"
            placeholder="What exactly is happening? Include any error messages or relevant details..."
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            required
          />
        </div>

        <div className="space-y-3">
          <label className="text-sm font-bold text-slate-700 uppercase tracking-widest flex items-center">
            Attachment (Optional)
          </label>
          <div className="flex items-center space-x-4">
             <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="px-6 py-3 bg-slate-50 border-2 border-slate-100 rounded-2xl text-sm font-bold hover:bg-slate-100 transition-all flex items-center"
            >
              <i className="fas fa-paperclip mr-2 text-slate-400"></i>
              {image ? 'Replace Image' : 'Attach Photo/Screenshot'}
            </button>
            <input 
              type="file" 
              ref={fileInputRef} 
              onChange={handleImageChange} 
              className="hidden" 
              accept="image/*"
            />
            {image && (
              <div className="relative w-14 h-14 rounded-xl overflow-hidden border border-slate-200 shadow-sm">
                <img src={image} alt="Attachment" className="w-full h-full object-cover" />
              </div>
            )}
          </div>
        </div>

        <div className="pt-8">
          <button 
            type="submit"
            className="w-full py-6 bg-blue-600 text-white rounded-3xl text-xl font-black hover:bg-blue-700 transition-all shadow-2xl shadow-blue-500/30 active:scale-[0.98]"
          >
            Submit Support Request
          </button>
        </div>
      </form>
    </div>
  );
};

export default UserCreatePage;
