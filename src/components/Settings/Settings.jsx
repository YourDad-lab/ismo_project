import ProfileSettings from './ProfileSettings';
import { User } from 'lucide-react';

const Settings = () => {

  return (
    <div className="space-y-6">
      
      {/* Settings Header */}
      <div>
        <h2 className="font-outfit text-2xl font-bold text-slate-800 dark:text-white">Settings</h2>
        <p className="text-xs text-slate-500 dark:text-slate-400 font-medium">Manage your profile and account security</p>
      </div>

      {/* Profile Settings */}
      <ProfileSettings />

    </div>
  );
};

export default Settings;
