import { useState } from 'react';
import { getCurrentUser, getItemsByKey, KEYS } from '../lib/storage';
import { User, Bell, Shield, Database, HardDrive, Trash2 } from 'lucide-react';

export default function Settings() {
  const user = getCurrentUser();
  const [name, setName] = useState(user?.name || '');
  const [email, setEmail] = useState(user?.email || '');
  const [saveSuccess, setSaveSuccess] = useState(false);

  const stats = {
    projects: getItemsByKey(KEYS.PROJECTS).length,
    audioFiles: getItemsByKey(KEYS.AUDIO_FILES).length,
    regions: getItemsByKey(KEYS.REGIONS).length,
    notes: getItemsByKey(KEYS.NOTES).length,
    labels: getItemsByKey(KEYS.LABELS).length,
  };

  const handleSave = () => {
    const users = getItemsByKey(KEYS.USERS);
    const index = users.findIndex(u => u.id === user.id);
    if (index !== -1) {
      users[index].name = name;
      users[index].email = email;
      localStorage.setItem(KEYS.USERS, JSON.stringify(users));
      localStorage.setItem(KEYS.CURRENT_USER, JSON.stringify(users[index]));
      setSaveSuccess(true);
      setTimeout(() => setSaveSuccess(false), 3000);
    }
  };

  const handleClearData = () => {
    if (window.confirm('Are you sure you want to clear all data? This cannot be undone.')) {
      Object.values(KEYS).forEach(key => {
        localStorage.removeItem(key);
      });
      window.location.reload();
    }
  };

  return (
    <div className="max-w-3xl mx-auto">
      <div className="mb-8">
        <h1 className="text-3xl font-bold mb-2">Settings</h1>
        <p className="text-dark-400">Manage your account and preferences</p>
      </div>

      {/* Profile */}
      <section className="bg-dark-900 border border-dark-800 rounded-2xl p-6 mb-6">
        <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
          <User className="w-5 h-5 text-accent" />
          Profile
        </h2>
        <div className="space-y-4">
          <div>
            <label className="text-sm text-dark-400 mb-1.5 block">Name</label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full bg-dark-800 border border-dark-700 rounded-lg px-4 py-2.5 text-dark-100 focus:outline-none focus:border-accent"
            />
          </div>
          <div>
            <label className="text-sm text-dark-400 mb-1.5 block">Email</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full bg-dark-800 border border-dark-700 rounded-lg px-4 py-2.5 text-dark-100 focus:outline-none focus:border-accent"
            />
          </div>
          <div className="flex items-center gap-3">
            <button
              onClick={handleSave}
              className="px-4 py-2 bg-accent hover:bg-accent-dark rounded-lg text-sm font-medium"
            >
              Save Changes
            </button>
            {saveSuccess && <span className="text-sm text-emerald-400">Saved!</span>}
          </div>
        </div>
      </section>

      {/* Storage Stats */}
      <section className="bg-dark-900 border border-dark-800 rounded-2xl p-6 mb-6">
        <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
          <HardDrive className="w-5 h-5 text-accent" />
          Storage
        </h2>
        <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
          {Object.entries(stats).map(([key, value]) => (
            <div key={key} className="bg-dark-800 rounded-lg p-3">
              <p className="text-xs text-dark-500 capitalize">{key}</p>
              <p className="text-xl font-bold">{value}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Preferences */}
      <section className="bg-dark-900 border border-dark-800 rounded-2xl p-6 mb-6">
        <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
          <Bell className="w-5 h-5 text-accent" />
          Preferences
        </h2>
        <div className="space-y-3">
          {[
            { label: 'Auto-save regions', description: 'Automatically save region changes' },
            { label: 'AI suggestions', description: 'Show AI-powered label suggestions' },
            { label: 'Waveform snap', description: 'Snap selections to beat grid' },
          ].map((pref, i) => (
            <div key={i} className="flex items-center justify-between py-2">
              <div>
                <p className="text-sm font-medium">{pref.label}</p>
                <p className="text-xs text-dark-500">{pref.description}</p>
              </div>
              <button className="w-10 h-6 bg-dark-700 rounded-full relative transition-colors hover:bg-dark-600">
                <div className="w-4 h-4 bg-dark-400 rounded-full absolute top-1 left-1 transition-transform" />
              </button>
            </div>
          ))}
        </div>
      </section>

      {/* Danger Zone */}
      <section className="bg-dark-900 border border-red-500/20 rounded-2xl p-6">
        <h2 className="text-lg font-semibold mb-4 flex items-center gap-2 text-red-400">
          <Shield className="w-5 h-5" />
          Danger Zone
        </h2>
        <p className="text-sm text-dark-400 mb-4">Clear all app data and reset to demo state.</p>
        <button
          onClick={handleClearData}
          className="flex items-center gap-2 px-4 py-2 bg-red-500/10 border border-red-500/30 text-red-400 rounded-lg hover:bg-red-500/20 transition-colors text-sm"
        >
          <Trash2 className="w-4 h-4" />
          Clear All Data
        </button>
      </section>
    </div>
  );
}
