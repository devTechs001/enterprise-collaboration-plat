import { useState } from 'react';
import { useSelector } from 'react-redux';
import { motion } from 'framer-motion';
import { Bell, Mail, Globe, Lock, Moon, Sun, Monitor } from 'lucide-react';

const Settings = () => {
  const { user } = useSelector((state) => state.auth);
  const [activeTab, setActiveTab] = useState('profile');

  const tabs = [
    { id: 'profile', name: 'Profile', icon: null },
    { id: 'notifications', name: 'Notifications', icon: Bell },
    { id: 'privacy', name: 'Privacy', icon: Lock },
    { id: 'appearance', name: 'Appearance', icon: Moon },
  ];

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <h1 className="text-2xl font-bold text-secondary-900">Settings</h1>

      <div className="card p-0 overflow-hidden">
        <div className="flex border-b border-secondary-100">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-2 px-4 py-3 text-sm font-medium transition-colors ${
                  activeTab === tab.id
                    ? 'text-primary-500 border-b-2 border-primary-500'
                    : 'text-secondary-600 hover:text-secondary-900'
                }`}
              >
                {Icon && <Icon size={16} />}
                {tab.name}
              </button>
            );
          })}
        </div>

        <div className="p-6">
          {activeTab === 'profile' && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="space-y-6"
            >
              <div className="flex items-center gap-6">
                <img
                  src={user?.avatar?.url || `https://ui-avatars.com/api/?name=${user?.displayName}`}
                  alt={user?.displayName}
                  className="w-24 h-24 rounded-full object-cover"
                />
                <div>
                  <button className="btn-primary text-sm">Change Avatar</button>
                  <p className="text-xs text-secondary-500 mt-2">JPG, GIF or PNG. Max 2MB.</p>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-secondary-700 mb-1.5">
                    Display Name
                  </label>
                  <input
                    type="text"
                    defaultValue={user?.displayName}
                    className="input"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-secondary-700 mb-1.5">
                    Username
                  </label>
                  <input
                    type="text"
                    defaultValue={user?.username}
                    className="input"
                  />
                </div>
                <div className="md:col-span-2">
                  <label className="block text-sm font-medium text-secondary-700 mb-1.5">
                    Email
                  </label>
                  <input
                    type="email"
                    defaultValue={user?.email}
                    className="input"
                  />
                </div>
                <div className="md:col-span-2">
                  <label className="block text-sm font-medium text-secondary-700 mb-1.5">
                    Bio
                  </label>
                  <textarea
                    rows={3}
                    className="input resize-none"
                    placeholder="Tell us about yourself..."
                  />
                </div>
              </div>

              <div className="flex justify-end">
                <button className="btn-primary">Save Changes</button>
              </div>
            </motion.div>
          )}

          {activeTab === 'notifications' && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="space-y-4"
            >
              {[
                { title: 'Email Notifications', description: 'Receive email updates about your activity' },
                { title: 'Push Notifications', description: 'Get push notifications in your browser' },
                { title: 'Sound Effects', description: 'Play sounds for messages and notifications' },
                { title: 'Desktop Notifications', description: 'Show desktop notifications for new messages' },
              ].map((item, i) => (
                <div key={i} className="flex items-center justify-between p-4 rounded-xl bg-secondary-50">
                  <div>
                    <p className="font-medium text-secondary-900">{item.title}</p>
                    <p className="text-sm text-secondary-500">{item.description}</p>
                  </div>
                  <label className="relative inline-flex items-center cursor-pointer">
                    <input type="checkbox" defaultChecked={i < 2} className="sr-only peer" />
                    <div className="w-11 h-6 bg-secondary-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-primary-500/20 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-primary-500"></div>
                  </label>
                </div>
              ))}
            </motion.div>
          )}

          {activeTab === 'privacy' && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="space-y-4"
            >
              <div className="p-4 rounded-xl bg-secondary-50">
                <h3 className="font-medium text-secondary-900 mb-2">Visibility</h3>
                <p className="text-sm text-secondary-500 mb-4">Choose who can see your profile</p>
                <select className="input">
                  <option>Everyone</option>
                  <option>Team Members Only</option>
                  <option>Private</option>
                </select>
              </div>
              <div className="p-4 rounded-xl bg-secondary-50">
                <h3 className="font-medium text-secondary-900 mb-2">Activity Status</h3>
                <p className="text-sm text-secondary-500 mb-4">Show when you're online</p>
                <select className="input">
                  <option>Everyone</option>
                  <option>Team Members Only</option>
                  <option>Nobody</option>
                </select>
              </div>
            </motion.div>
          )}

          {activeTab === 'appearance' && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="space-y-4"
            >
              <h3 className="font-medium text-secondary-900 mb-4">Theme</h3>
              <div className="grid grid-cols-3 gap-4">
                {[
                  { name: 'Light', icon: Sun, value: 'light' },
                  { name: 'Dark', icon: Moon, value: 'dark' },
                  { name: 'System', icon: Monitor, value: 'system' },
                ].map((theme) => {
                  const Icon = theme.icon;
                  return (
                    <button
                      key={theme.name}
                      className="flex flex-col items-center gap-2 p-4 rounded-xl border-2 border-secondary-200 hover:border-primary-500 transition-colors"
                    >
                      <Icon size={24} className="text-secondary-600" />
                      <span className="text-sm font-medium text-secondary-700">{theme.name}</span>
                    </button>
                  );
                })}
              </div>
            </motion.div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Settings;
