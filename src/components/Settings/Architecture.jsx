import { useState } from 'react';
import { Shield, Database, Key, Server, Lock } from 'lucide-react';

const Architecture = () => {
  const [activeDiag, setActiveDiag] = useState('jwt'); // 'jwt' or 'er'

  return (
    <div className="space-y-6">
      
      {/* Selector Tabs */}
      <div className="flex items-center gap-3 bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 p-3 rounded-2xl shadow-soft transition-colors duration-200">
        <button
          onClick={() => setActiveDiag('jwt')}
          className={`flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold transition-all ${
            activeDiag === 'jwt'
              ? 'bg-gradient-to-r from-primary-indigo to-primary-purple text-white shadow-md'
              : 'text-slate-500 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800'
          }`}
        >
          <Key size={14} />
          <span>Authentication Flow (JWT)</span>
        </button>
        <button
          onClick={() => setActiveDiag('er')}
          className={`flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold transition-all ${
            activeDiag === 'er'
              ? 'bg-gradient-to-r from-primary-indigo to-primary-purple text-white shadow-md'
              : 'text-slate-500 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800'
          }`}
        >
          <Database size={14} />
          <span>Database Schema (ER Diagram)</span>
        </button>
      </div>

      {/* DIAGRAM PANEL */}
      <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 p-6 rounded-2xl shadow-soft transition-colors duration-200">
        
        {/* 1. JWT AUTH FLOW */}
        {activeDiag === 'jwt' && (
          <div className="space-y-6">
            <div>
              <h3 className="font-outfit text-sm font-bold text-slate-850 dark:text-white flex items-center gap-1.5">
                <Shield size={16} className="text-primary-indigo" />
                <span>Security Requirements & Authentication Pipeline</span>
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 font-medium">Detailed visualization of server-side middleware and authentication routines.</p>
            </div>

            {/* SVG JWT flowchart */}
            <div className="w-full overflow-x-auto py-4">
              <svg viewBox="0 0 680 200" className="w-full min-w-[620px] h-auto" fill="none" xmlns="http://www.w3.org/2000/svg">
                {/* Steps boxes */}
                {/* Step 1: Register */}
                <rect x="10" y="30" width="130" height="110" rx="12" fill="#F8FAFC" className="dark:fill-slate-800 dark:stroke-slate-700" stroke="#EEF2F6" strokeWidth="1.5" />
                <text x="75" y="55" className="fill-slate-800 dark:fill-slate-200 text-xs font-bold font-outfit" textAnchor="middle">1. Register Flow</text>
                <rect x="20" y="70" width="110" height="18" rx="4" fill="#6366F1" fillOpacity="0.1" />
                <text x="75" y="82" className="fill-primary-indigo text-[9px] font-bold" textAnchor="middle">bcrypt Hashing</text>
                <text x="75" y="108" className="fill-slate-400 text-[9px]" textAnchor="middle">Salt rounds: 10</text>
                <text x="75" y="122" className="fill-slate-400 text-[9px]" textAnchor="middle">Save hashed record</text>

                {/* Arrow 1 */}
                <path d="M 148 85 L 172 85" stroke="#CBD5E1" className="dark:stroke-slate-650" strokeWidth="2" strokeLinecap="round" />
                <path d="M 166 80 L 172 85 L 166 90" stroke="#CBD5E1" className="dark:stroke-slate-650" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />

                {/* Step 2: Login */}
                <rect x="180" y="30" width="130" height="110" rx="12" fill="#F8FAFC" className="dark:fill-slate-800 dark:stroke-slate-700" stroke="#EEF2F6" strokeWidth="1.5" />
                <text x="245" y="55" className="fill-slate-800 dark:fill-slate-200 text-xs font-bold font-outfit" textAnchor="middle">2. Sign-in Verify</text>
                <rect x="190" y="70" width="110" height="18" rx="4" fill="#7C3AED" fillOpacity="0.1" />
                <text x="245" y="82" className="fill-primary-purple text-[9px] font-bold" textAnchor="middle">Compare hashes</text>
                <text x="245" y="108" className="fill-slate-400 text-[9px]" textAnchor="middle">Generate JWT payload</text>
                <text x="245" y="122" className="fill-slate-400 text-[9px]" textAnchor="middle">Return token response</text>

                {/* Arrow 2 */}
                <path d="M 318 85 L 342 85" stroke="#CBD5E1" className="dark:stroke-slate-650" strokeWidth="2" strokeLinecap="round" />
                <path d="M 336 80 L 342 85 L 336 90" stroke="#CBD5E1" className="dark:stroke-slate-650" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />

                {/* Step 3: Routes verification */}
                <rect x="350" y="30" width="140" height="110" rx="12" fill="#F8FAFC" className="dark:fill-slate-800 dark:stroke-slate-700" stroke="#EEF2F6" strokeWidth="1.5" />
                <text x="420" y="55" className="fill-slate-800 dark:fill-slate-200 text-xs font-bold font-outfit" textAnchor="middle">3. JWT Verification</text>
                <rect x="360" y="70" width="120" height="18" rx="4" fill="#22C55E" fillOpacity="0.1" />
                <text x="420" y="82" className="fill-success text-[9px] font-bold" textAnchor="middle">Middleware check</text>
                <text x="420" y="108" className="fill-slate-400 text-[9px]" textAnchor="middle">Verify Auth headers</text>
                <text x="420" y="122" className="fill-slate-400 text-[9px]" textAnchor="middle">Grant context next()</text>

                {/* Arrow 3 */}
                <path d="M 498 85 L 522 85" stroke="#CBD5E1" className="dark:stroke-slate-650" strokeWidth="2" strokeLinecap="round" />
                <path d="M 516 80 L 522 85 L 516 90" stroke="#CBD5E1" className="dark:stroke-slate-650" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />

                {/* Step 4: Block / Redirect */}
                <rect x="530" y="30" width="140" height="110" rx="12" fill="#FEF2F2" className="dark:fill-red-950/20 dark:stroke-red-900/50" stroke="#FEE2E2" strokeWidth="1.5" />
                <text x="600" y="55" className="fill-danger text-xs font-bold font-outfit" textAnchor="middle">4. Auth Guard</text>
                <rect x="540" y="70" width="120" height="18" rx="4" fill="#EF4444" fillOpacity="0.15" />
                <text x="600" y="82" className="fill-danger text-[9px] font-bold" textAnchor="middle">401 Unauthorized</text>
                <text x="600" y="108" className="fill-slate-400 text-[9px]" textAnchor="middle">Clear cookies/local</text>
                <text x="600" y="122" className="fill-slate-400 text-[9px]" textAnchor="middle">Redirect to login screen</text>
              </svg>
            </div>
            
            {/* Legend block details */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 bg-slate-50 dark:bg-slate-800/40 p-4 rounded-xl text-xs font-medium text-slate-600 dark:text-slate-450 border border-slate-100 dark:border-slate-800/60">
              <div className="flex gap-2.5 items-start">
                <Lock size={15} className="text-primary-indigo mt-0.5" />
                <p>
                  <strong>Password Security:</strong> Passwords are never stored in plain text. Register handlers salt user inputs with 10 rounds of <code className="bg-slate-100 dark:bg-slate-800 px-1 rounded">bcrypt</code> before database insertion.
                </p>
              </div>
              <div className="flex gap-2.5 items-start">
                <Server size={15} className="text-primary-purple mt-0.5" />
                <p>
                  <strong>Session Security:</strong> Authenticated requests must carry a valid JSON Web Token in the <code className="bg-slate-100 dark:bg-slate-800 px-1 rounded">Authorization: Bearer &lt;token&gt;</code> header.
                </p>
              </div>
            </div>

          </div>
        )}

        {/* 2. DATABASE SCHEMA */}
        {activeDiag === 'er' && (
          <div className="space-y-6">
            <div>
              <h3 className="font-outfit text-sm font-bold text-slate-850 dark:text-white flex items-center gap-1.5">
                <Database size={16} className="text-primary-purple" />
                <span>Entity Relationship (ER) Diagram</span>
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 font-medium">Relational schema design outlining primary keys, foreign keys, and entity cardinalities.</p>
            </div>

            {/* SVG ER DIAGRAM */}
            <div className="w-full overflow-x-auto py-4">
              <svg viewBox="0 0 680 250" className="w-full min-w-[620px] h-auto" fill="none" xmlns="http://www.w3.org/2000/svg">
                {/* RELATION CONNECTIONS */}
                {/* User (1) to Projects (Many) */}
                {/* From Users (x: 180, y: 100) to Projects (x: 230, y: 100) */}
                <path d="M 180 100 L 230 100" stroke="#94A3B8" strokeWidth="2" strokeLinecap="round" />
                {/* 1 mark near Users */}
                <text x="188" y="94" className="fill-slate-400 font-bold text-[10px]">1</text>
                {/* N mark near Projects */}
                <text x="218" y="94" className="fill-slate-400 font-bold text-[10px]">N</text>

                {/* Projects (1) to Tasks (Many) */}
                {/* From Projects (x: 410, y: 100) to Tasks (x: 480, y: 100) */}
                <path d="M 410 100 L 480 100" stroke="#94A3B8" strokeWidth="2" strokeLinecap="round" />
                {/* 1 mark near Projects */}
                <text x="418" y="94" className="fill-slate-400 font-bold text-[10px]">1</text>
                {/* N mark near Tasks */}
                <text x="468" y="94" className="fill-slate-400 font-bold text-[10px]">N</text>

                {/* TABLE 1: USERS */}
                <rect x="10" y="20" width="170" height="180" rx="12" fill="#F8FAFC" className="dark:fill-slate-800 dark:stroke-slate-700" stroke="#EEF2F6" strokeWidth="1.5" />
                <rect x="10" y="20" width="170" height="32" rx="12" fill="#6366F1" fillOpacity="0.1" />
                <rect x="10" y="40" width="170" height="12" fill="#6366F1" fillOpacity="0.1" />
                <text x="25" y="41" className="fill-slate-800 dark:fill-slate-200 text-xs font-bold font-outfit">Users Table</text>
                {/* Fields */}
                <text x="20" y="75" className="fill-slate-700 dark:fill-slate-350 text-[10px] font-bold">id (PK)</text>
                <text x="110" y="75" className="fill-slate-400 text-[9px]">VARCHAR</text>

                <text x="20" y="100" className="fill-slate-700 dark:fill-slate-350 text-[10px] font-semibold">name</text>
                <text x="110" y="100" className="fill-slate-400 text-[9px]">VARCHAR</text>

                <text x="20" y="125" className="fill-slate-700 dark:fill-slate-350 text-[10px] font-semibold">email</text>
                <text x="110" y="125" className="fill-slate-400 text-[9px]">VARCHAR</text>

                <text x="20" y="150" className="fill-slate-700 dark:fill-slate-350 text-[10px] font-semibold">password</text>
                <text x="110" y="150" className="fill-slate-400 text-[9px]">VARCHAR</text>

                <text x="20" y="175" className="fill-slate-700 dark:fill-slate-350 text-[10px] font-semibold">createdAt</text>
                <text x="110" y="175" className="fill-slate-400 text-[9px]">DATETIME</text>

                {/* TABLE 2: PROJECTS */}
                <rect x="230" y="10" width="180" height="230" rx="12" fill="#F8FAFC" className="dark:fill-slate-800 dark:stroke-slate-700" stroke="#EEF2F6" strokeWidth="1.5" />
                <rect x="230" y="10" width="180" height="32" rx="12" fill="#7C3AED" fillOpacity="0.1" />
                <rect x="230" y="30" width="180" height="12" fill="#7C3AED" fillOpacity="0.1" />
                <text x="245" y="31" className="fill-slate-800 dark:fill-slate-200 text-xs font-bold font-outfit">Projects Table</text>
                {/* Fields */}
                <text x="240" y="65" className="fill-slate-700 dark:fill-slate-350 text-[10px] font-bold">id (PK)</text>
                <text x="330" y="65" className="fill-slate-400 text-[9px]">VARCHAR</text>

                <text x="240" y="90" className="fill-slate-700 dark:fill-slate-350 text-[10px] font-semibold">name</text>
                <text x="330" y="90" className="fill-slate-400 text-[9px]">VARCHAR</text>

                <text x="240" y="115" className="fill-slate-700 dark:fill-slate-350 text-[10px] font-semibold">description</text>
                <text x="330" y="115" className="fill-slate-400 text-[9px]">TEXT</text>

                <text x="240" y="140" className="fill-slate-700 dark:fill-slate-350 text-[10px] font-semibold">status</text>
                <text x="330" y="140" className="fill-slate-400 text-[9px]">VARCHAR</text>

                <text x="240" y="165" className="fill-slate-700 dark:fill-slate-350 text-[10px] font-semibold">startDate</text>
                <text x="330" y="165" className="fill-slate-400 text-[9px]">DATETIME</text>

                <text x="240" y="190" className="fill-slate-700 dark:fill-slate-350 text-[10px] font-semibold">endDate</text>
                <text x="330" y="190" className="fill-slate-400 text-[9px]">DATETIME</text>

                <text x="240" y="215" className="fill-slate-700 dark:fill-slate-350 text-[10px] font-bold text-primary-indigo">userId (FK)</text>
                <text x="330" y="215" className="fill-slate-400 text-[9px]">VARCHAR</text>

                {/* TABLE 3: TASKS */}
                <rect x="480" y="10" width="180" height="230" rx="12" fill="#F8FAFC" className="dark:fill-slate-800 dark:stroke-slate-700" stroke="#EEF2F6" strokeWidth="1.5" />
                <rect x="480" y="10" width="180" height="32" rx="12" fill="#22C55E" fillOpacity="0.1" />
                <rect x="480" y="30" width="180" height="12" fill="#22C55E" fillOpacity="0.1" />
                <text x="495" y="31" className="fill-slate-800 dark:fill-slate-200 text-xs font-bold font-outfit">Tasks Table</text>
                {/* Fields */}
                <text x="490" y="65" className="fill-slate-700 dark:fill-slate-350 text-[10px] font-bold">id (PK)</text>
                <text x="580" y="65" className="fill-slate-400 text-[9px]">VARCHAR</text>

                <text x="490" y="90" className="fill-slate-700 dark:fill-slate-350 text-[10px] font-semibold">name</text>
                <text x="580" y="90" className="fill-slate-400 text-[9px]">VARCHAR</text>

                <text x="490" y="115" className="fill-slate-700 dark:fill-slate-350 text-[10px] font-semibold">description</text>
                <text x="580" y="115" className="fill-slate-400 text-[9px]">TEXT</text>

                <text x="490" y="140" className="fill-slate-700 dark:fill-slate-350 text-[10px] font-semibold">priority</text>
                <text x="580" y="140" className="fill-slate-400 text-[9px]">VARCHAR</text>

                <text x="490" y="165" className="fill-slate-700 dark:fill-slate-350 text-[10px] font-semibold">status</text>
                <text x="580" y="165" className="fill-slate-400 text-[9px]">VARCHAR</text>

                <text x="490" y="190" className="fill-slate-700 dark:fill-slate-350 text-[10px] font-semibold">dueDate</text>
                <text x="580" y="190" className="fill-slate-400 text-[9px]">DATETIME</text>

                <text x="490" y="215" className="fill-slate-700 dark:fill-slate-350 text-[10px] font-bold text-primary-purple">projectId (FK)</text>
                <text x="580" y="215" className="fill-slate-400 text-[9px]">VARCHAR</text>
              </svg>
            </div>

            {/* Cardinality legend block */}
            <div className="bg-slate-50 dark:bg-slate-800/40 p-4 rounded-xl text-xs font-semibold text-slate-500 dark:text-slate-400 border border-slate-100 dark:border-slate-800/60 flex flex-wrap gap-4 items-center justify-around">
              <div>
                <span className="text-slate-800 dark:text-slate-200">User (1) → (Many) Projects:</span>
                <span className="font-medium text-slate-500 dark:text-slate-400 ml-1">Each project belongs to exactly one owner.</span>
              </div>
              <div className="w-px h-4 bg-slate-200 dark:bg-slate-800 hidden sm:block" />
              <div>
                <span className="text-slate-800 dark:text-slate-200">Project (1) → (Many) Tasks:</span>
                <span className="font-medium text-slate-500 dark:text-slate-400 ml-1">Each task relates to exactly one parent project.</span>
              </div>
            </div>

          </div>
        )}

      </div>

    </div>
  );
};

export default Architecture;
