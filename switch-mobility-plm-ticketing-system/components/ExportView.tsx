
import React, { useState } from 'react';

const ExportView: React.FC = () => {
  const [isExporting, setIsExporting] = useState(false);

  const handleSimulateExport = () => {
    setIsExporting(true);
    setTimeout(() => setIsExporting(false), 3000);
  };

  return (
    <div className="p-12 max-w-4xl animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="mb-12">
        <h1 className="text-4xl font-bold tracking-tight text-slate-900">Package as Portable Software</h1>
        <p className="text-lg text-slate-500 mt-2">Transform this tool into a standalone .exe or .app for office distribution.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <div className="bg-white p-8 rounded-3xl border border-slate-100 shadow-xl shadow-slate-200/50 flex flex-col justify-between">
          <div>
            <div className="w-14 h-14 bg-blue-100 text-blue-600 rounded-2xl flex items-center justify-center mb-6">
              <i className="fas fa-box-open text-2xl"></i>
            </div>
            <h3 className="text-xl font-bold text-slate-900">Step 1: Download Assets</h3>
            <p className="text-slate-500 mt-4 leading-relaxed">
              Get the pre-configured <code>package.json</code> and <code>main.js</code> files which contain the Electron desktop wrapper logic.
            </p>
          </div>
          <button 
            onClick={handleSimulateExport}
            className="mt-8 w-full py-4 bg-slate-900 text-white rounded-2xl font-bold hover:bg-slate-800 transition-all flex items-center justify-center"
          >
            {isExporting ? <i className="fas fa-spinner animate-spin mr-2"></i> : <i className="fas fa-download mr-2"></i>}
            Download Config Package
          </button>
        </div>

        <div className="bg-blue-600 p-8 rounded-3xl shadow-xl shadow-blue-500/30 text-white flex flex-col justify-between">
          <div>
            <div className="w-14 h-14 bg-white/20 text-white rounded-2xl flex items-center justify-center mb-6">
              <i className="fas fa-terminal text-2xl"></i>
            </div>
            <h3 className="text-xl font-bold">Step 2: Build Executable</h3>
            <p className="text-blue-100 mt-4 leading-relaxed">
              Run the distribution command to compile the code into a single, portable binary.
            </p>
            <div className="mt-6 bg-slate-900/50 p-4 rounded-xl font-mono text-sm border border-white/10">
              <p className="text-blue-300">$ npm install</p>
              <p className="text-blue-300">$ npm run dist</p>
            </div>
          </div>
          <div className="mt-8 flex items-center text-sm font-bold bg-white/10 p-4 rounded-xl">
            <i className="fas fa-info-circle mr-3"></i>
            Target: Windows Portable (.exe)
          </div>
        </div>
      </div>

      <div className="mt-12 bg-white border border-slate-100 rounded-3xl p-8 shadow-sm">
        <h3 className="text-lg font-bold text-slate-900 mb-6">Desktop Software Capabilities</h3>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
          <div className="space-y-2">
            <div className="flex items-center text-emerald-600 font-bold text-sm">
              <i className="fas fa-check-circle mr-2"></i>
              No Browser Required
            </div>
            <p className="text-xs text-slate-500">Runs as a dedicated process on your taskbar.</p>
          </div>
          <div className="space-y-2">
            <div className="flex items-center text-emerald-600 font-bold text-sm">
              <i className="fas fa-check-circle mr-2"></i>
              Native Notifications
            </div>
            <p className="text-xs text-slate-500">Integrated with Windows/Mac OS alert systems.</p>
          </div>
          <div className="space-y-2">
            <div className="flex items-center text-emerald-600 font-bold text-sm">
              <i className="fas fa-check-circle mr-2"></i>
              Offline Persistence
            </div>
            <p className="text-xs text-slate-500">Data stays on the device even without internet.</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ExportView;
