import { useState } from 'react';
import { Layers, Folder, File, ChevronRight, ChevronDown } from 'lucide-react';

const TreeNode = ({ node }) => {
  const [isOpen, setIsOpen] = useState(node.defaultOpen || false);
  const isFolder = node.type === 'directory';

  const toggleOpen = () => {
    if (isFolder) setIsOpen(!isOpen);
  };

  return (
    <div className="pl-4 select-none">
      <div 
        onClick={toggleOpen}
        className={`flex items-center gap-1.5 py-1 rounded-lg text-xs font-semibold cursor-pointer transition-colors ${
          isFolder 
            ? 'text-slate-700 dark:text-slate-300 hover:text-primary-indigo' 
            : 'text-slate-500 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800/30'
        }`}
      >
        {isFolder && (
          <span className="text-slate-400">
            {isOpen ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
          </span>
        )}
        {!isFolder && <span className="w-3.5" />} {/* alignment spacer */}
        
        {isFolder ? (
          <Folder size={14} className="text-primary-indigo fill-primary-indigo/10 shrink-0" />
        ) : (
          <File size={14} className="text-slate-400 shrink-0" />
        )}
        
        <span>{node.name}</span>
      </div>
      
      {isFolder && isOpen && node.children && (
        <div className="border-l border-slate-100 dark:border-slate-800 ml-2.5 pl-1">
          {node.children.map((child, idx) => (
            <TreeNode key={idx} node={child} />
          ))}
        </div>
      )}
    </div>
  );
};

const TechStack = () => {
  const [activeTab, setActiveTab] = useState('stack'); // 'stack' or 'tree'

  const stackData = [
    { name: 'Next.js 14', category: 'Frontend Framework', desc: 'React framework using App Routing, server actions, and server-side rendering for optimal load latency.', color: 'border-l-slate-800 dark:border-l-white bg-slate-50 dark:bg-slate-800/40' },
    { name: 'Tailwind CSS', category: 'Styling Architecture', desc: 'Utility-first CSS framework with dynamic design-tokens, responsive grid systems, and dark theme support.', color: 'border-l-cyan-400 bg-cyan-400/5' },
    { name: 'Node.js & Express.js', category: 'Backend Server', desc: 'Restful API host routing services, file uploads, and middleware authentication checks.', color: 'border-l-green-500 bg-green-500/5' },
    { name: 'PostgreSQL', category: 'Relational Database', desc: 'Enterprise database holding strict relations, transactions, user credentials, and indexes.', color: 'border-l-blue-500 bg-blue-500/5' },
    { name: 'Prisma ORM', category: 'Database Connector', desc: 'TypeScript/JavaScript ORM generating database schemas, migration files, and type-safe query builders.', color: 'border-l-teal-500 bg-teal-500/5' },
    { name: 'Axios & React Hook Form', category: 'Client State & Form Handler', desc: 'Promise-based HTTP client paired with light performance form validation libraries.', color: 'border-l-indigo-500 bg-indigo-500/5' }
  ];

  // Repository folder structure seeding
  const folderTreeData = [
    {
      name: 'ProjectFlow_Repo',
      type: 'directory',
      defaultOpen: true,
      children: [
        {
          name: 'Backend',
          type: 'directory',
          defaultOpen: true,
          children: [
            {
              name: 'src',
              type: 'directory',
              defaultOpen: true,
              children: [
                {
                  name: 'controllers',
                  type: 'directory',
                  children: [
                    { name: 'auth.controller.js', type: 'file' },
                    { name: 'project.controller.js', type: 'file' },
                    { name: 'task.controller.js', type: 'file' }
                  ]
                },
                {
                  name: 'routes',
                  type: 'directory',
                  children: [
                    { name: 'auth.routes.js', type: 'file' },
                    { name: 'project.routes.js', type: 'file' },
                    { name: 'task.routes.js', type: 'file' }
                  ]
                },
                {
                  name: 'middleware',
                  type: 'directory',
                  children: [
                    { name: 'auth.middleware.js', type: 'file' },
                    { name: 'error.middleware.js', type: 'file' }
                  ]
                },
                {
                  name: 'services',
                  type: 'directory',
                  children: [
                    { name: 'token.service.js', type: 'file' },
                    { name: 'hash.service.js', type: 'file' }
                  ]
                },
                {
                  name: 'prisma',
                  type: 'directory',
                  children: [
                    { name: 'schema.prisma', type: 'file' },
                    { name: 'seed.js', type: 'file' }
                  ]
                },
                { name: 'app.js', type: 'file' },
                { name: 'server.js', type: 'file' }
              ]
            },
            { name: 'package.json', type: 'file' },
            { name: '.env.example', type: 'file' }
          ]
        },
        {
          name: 'Frontend',
          type: 'directory',
          defaultOpen: true,
          children: [
            {
              name: 'app',
              type: 'directory',
              defaultOpen: true,
              children: [
                { name: 'login', type: 'directory', children: [{ name: 'page.jsx', type: 'file' }] },
                { name: 'register', type: 'directory', children: [{ name: 'page.jsx', type: 'file' }] },
                { name: 'dashboard', type: 'directory', children: [{ name: 'page.jsx', type: 'file' }] },
                { name: 'projects', type: 'directory', children: [{ name: 'page.jsx', type: 'file' }, { name: '[id]', type: 'directory', children: [{ name: 'page.jsx', type: 'file' }] }] },
                {
                  name: 'components',
                  type: 'directory',
                  children: [
                    { name: 'Sidebar.jsx', type: 'file' },
                    { name: 'TopNavbar.jsx', type: 'file' },
                    { name: 'StatsCards.jsx', type: 'file' },
                    { name: 'Analytics.jsx', type: 'file' }
                  ]
                },
                { name: 'hooks', type: 'directory', children: [{ name: 'useAuth.js', type: 'file' }] },
                { name: 'services', type: 'directory', children: [{ name: 'api.js', type: 'file' }] }
              ]
            },
            { name: 'tailwind.config.js', type: 'file' },
            { name: 'package.json', type: 'file' }
          ]
        }
      ]
    }
  ];

  return (
    <div className="space-y-6">
      
      {/* Selector Menu Tabs */}
      <div className="flex items-center gap-3 bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 p-3 rounded-2xl shadow-soft transition-colors duration-200">
        <button
          onClick={() => setActiveTab('stack')}
          className={`flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold transition-all ${
            activeTab === 'stack'
              ? 'bg-gradient-to-r from-primary-indigo to-primary-purple text-white shadow-md'
              : 'text-slate-500 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800'
          }`}
        >
          <Layers size={14} />
          <span>Technology Ecosystem</span>
        </button>
        <button
          onClick={() => setActiveTab('tree')}
          className={`flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold transition-all ${
            activeTab === 'tree'
              ? 'bg-gradient-to-r from-primary-indigo to-primary-purple text-white shadow-md'
              : 'text-slate-500 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800'
          }`}
        >
          <Folder size={14} />
          <span>Repository Folder Structure</span>
        </button>
      </div>

      {/* TECH ECOSYSTEM */}
      {activeTab === 'stack' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {stackData.map((tech, idx) => (
            <div 
              key={idx}
              className={`bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 p-5 rounded-2xl shadow-soft border-l-4 ${tech.color} card-hover transition-colors duration-200`}
            >
              <span className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider block">
                {tech.category}
              </span>
              <h4 className="font-outfit text-sm font-bold text-slate-800 dark:text-white mt-1">
                {tech.name}
              </h4>
              <p className="text-xs text-slate-500 dark:text-slate-450 mt-2 leading-relaxed">
                {tech.desc}
              </p>
            </div>
          ))}
        </div>
      )}

      {/* FOLDER STRUCTURE BROWSER */}
      {activeTab === 'tree' && (
        <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 p-6 rounded-2xl shadow-soft transition-colors duration-200">
          <div>
            <h3 className="font-outfit text-sm font-bold text-slate-850 dark:text-white">
              Repository Workspace File Explorer
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 font-medium">Click folders to expand and inspect the file organization of ProjectFlow.</p>
          </div>

          {/* Interactive file tree wrapper */}
          <div className="border border-slate-100 dark:border-slate-800/80 rounded-xl p-4 bg-slate-50/50 dark:bg-slate-950/30 max-h-96 overflow-y-auto mt-5">
            {folderTreeData.map((node, idx) => (
              <TreeNode key={idx} node={node} />
            ))}
          </div>
        </div>
      )}

    </div>
  );
};

export default TechStack;
