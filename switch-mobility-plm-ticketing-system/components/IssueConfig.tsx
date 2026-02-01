
import React, { useState } from 'react';

interface IssueConfigProps {
  categories: string[];
  subCategories: Record<string, string[]>;
  onUpdateCategories: (categories: string[]) => void;
  onUpdateSubCategories: (subCategories: Record<string, string[]>) => void;
}

const IssueConfig: React.FC<IssueConfigProps> = ({ 
  categories, 
  subCategories, 
  onUpdateCategories, 
  onUpdateSubCategories 
}) => {
  const [newCategory, setNewCategory] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>(categories[0] || '');
  const [newSubCategory, setNewSubCategory] = useState('');

  const handleAddCategory = () => {
    if (!newCategory.trim()) return;
    if (categories.includes(newCategory.trim())) {
      alert("Category already exists.");
      return;
    }
    const updated = [...categories, newCategory.trim()];
    onUpdateCategories(updated);
    onUpdateSubCategories({ ...subCategories, [newCategory.trim()]: [] });
    setNewCategory('');
    setSelectedCategory(newCategory.trim());
  };

  const handleDeleteCategory = (cat: string) => {
    if (categories.length <= 1) {
      alert("System must have at least one category.");
      return;
    }
    if (!confirm(`Are you sure you want to delete "${cat}" and all its sub-types?`)) return;
    
    const updatedCats = categories.filter(c => c !== cat);
    const updatedSubs = { ...subCategories };
    delete updatedSubs[cat];
    
    onUpdateCategories(updatedCats);
    onUpdateSubCategories(updatedSubs);
    if (selectedCategory === cat) setSelectedCategory(updatedCats[0]);
  };

  const handleAddSubCategory = () => {
    if (!selectedCategory || !newSubCategory.trim()) return;
    const currentSubs = subCategories[selectedCategory] || [];
    if (currentSubs.includes(newSubCategory.trim())) {
      alert("Sub-type already exists for this category.");
      return;
    }
    const updatedSubs = {
      ...subCategories,
      [selectedCategory]: [...currentSubs, newSubCategory.trim()]
    };
    onUpdateSubCategories(updatedSubs);
    setNewSubCategory('');
  };

  const handleDeleteSubCategory = (sub: string) => {
    const updatedSubs = {
      ...subCategories,
      [selectedCategory]: (subCategories[selectedCategory] || []).filter(s => s !== sub)
    };
    onUpdateSubCategories(updatedSubs);
  };

  return (
    <div className="p-12 max-w-5xl mx-auto space-y-12 animate-in fade-in duration-500">
      <header>
        <h1 className="text-4xl font-black text-slate-900 tracking-tight">Issue Architecture</h1>
        <p className="text-slate-500 font-medium">Configure the triage categories and sub-types available across the office.</p>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
        {/* Category Management */}
        <section className="space-y-6">
          <div className="flex items-center space-x-2">
            <h2 className="text-sm font-black text-slate-400 uppercase tracking-widest">Master Categories</h2>
          </div>
          <div className="bg-white p-8 rounded-[2rem] border border-slate-100 shadow-xl space-y-6">
            <div className="flex space-x-3">
              <input 
                className="flex-1 px-5 py-4 bg-slate-50 border-2 border-transparent rounded-2xl focus:border-blue-500 focus:bg-white outline-none transition-all font-bold"
                placeholder="New Category Name..."
                value={newCategory}
                onChange={(e) => setNewCategory(e.target.value)}
              />
              <button 
                onClick={handleAddCategory}
                className="px-6 py-4 bg-blue-600 text-white rounded-2xl font-bold hover:bg-blue-700 transition-all flex items-center shadow-lg shadow-blue-500/20"
              >
                <i className="fas fa-plus"></i>
              </button>
            </div>

            <div className="space-y-2 max-h-[400px] overflow-y-auto pr-2">
              {categories.map(cat => (
                <div 
                  key={cat}
                  onClick={() => setSelectedCategory(cat)}
                  className={`flex items-center justify-between p-4 rounded-2xl border-2 transition-all cursor-pointer ${
                    selectedCategory === cat 
                    ? 'border-blue-500 bg-blue-50' 
                    : 'border-transparent bg-slate-50 hover:bg-slate-100'
                  }`}
                >
                  <span className={`font-bold ${selectedCategory === cat ? 'text-blue-700' : 'text-slate-700'}`}>{cat}</span>
                  <button 
                    onClick={(e) => { e.stopPropagation(); handleDeleteCategory(cat); }}
                    className="w-8 h-8 rounded-lg hover:bg-red-100 text-slate-300 hover:text-red-500 transition-all"
                  >
                    <i className="fas fa-trash-alt text-xs"></i>
                  </button>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Sub-Category Management */}
        <section className="space-y-6">
          <div className="flex items-center space-x-2">
            <h2 className="text-sm font-black text-slate-400 uppercase tracking-widest">
              Sub-types for: <span className="text-blue-600 font-black">{selectedCategory}</span>
            </h2>
          </div>
          <div className="bg-white p-8 rounded-[2rem] border border-slate-100 shadow-xl space-y-6">
            <div className="flex space-x-3">
              <input 
                className="flex-1 px-5 py-4 bg-slate-50 border-2 border-transparent rounded-2xl focus:border-emerald-500 focus:bg-white outline-none transition-all font-bold"
                placeholder="New Sub-type Name..."
                value={newSubCategory}
                onChange={(e) => setNewSubCategory(e.target.value)}
                disabled={!selectedCategory}
              />
              <button 
                onClick={handleAddSubCategory}
                disabled={!selectedCategory}
                className="px-6 py-4 bg-emerald-600 text-white rounded-2xl font-bold hover:bg-emerald-700 transition-all flex items-center shadow-lg shadow-emerald-500/20 disabled:opacity-50"
              >
                <i className="fas fa-plus"></i>
              </button>
            </div>

            <div className="space-y-2 max-h-[400px] overflow-y-auto pr-2">
              {(subCategories[selectedCategory] || []).map(sub => (
                <div 
                  key={sub}
                  className="flex items-center justify-between p-4 bg-emerald-50/30 border-2 border-transparent rounded-2xl hover:bg-emerald-50 transition-all"
                >
                  <span className="font-bold text-emerald-700">{sub}</span>
                  <button 
                    onClick={() => handleDeleteSubCategory(sub)}
                    className="w-8 h-8 rounded-lg hover:bg-red-100 text-emerald-300 hover:text-red-500 transition-all"
                  >
                    <i className="fas fa-trash-alt text-xs"></i>
                  </button>
                </div>
              ))}
              {(!subCategories[selectedCategory] || subCategories[selectedCategory].length === 0) && (
                <div className="py-12 text-center text-slate-400 italic">
                   No sub-types defined for this category.
                </div>
              )}
            </div>
          </div>
        </section>
      </div>
    </div>
  );
};

export default IssueConfig;
