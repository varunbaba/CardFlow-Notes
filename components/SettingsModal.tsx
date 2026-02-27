import React, { useState } from 'react';
import { X, User as UserIcon, Shield, Trash2, Plus } from 'lucide-react';
import { Settings, User } from '../types';
import { Button } from './Button';

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  settings: Settings;
  users: User[];
  onUpdateSettings: (s: Partial<Settings>) => void;
  onAddUser: (name: string, role: 'admin' | 'user') => void;
  onDeleteUser: (id: string) => void;
}

export const SettingsModal: React.FC<SettingsModalProps> = ({
  isOpen, onClose, settings, users, onUpdateSettings, onAddUser, onDeleteUser
}) => {
  const [newUserOpen, setNewUserOpen] = useState(false);
  const [newUserName, setNewUserName] = useState('');
  const [newUserRole, setNewUserRole] = useState<'admin' | 'user'>('user');

  if (!isOpen) return null;

  const handleAddUser = () => {
      if (newUserName.trim()) {
          onAddUser(newUserName, newUserRole);
          setNewUserName('');
          setNewUserOpen(false);
      }
  };

  return (
    <div 
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="settings-modal-title"
    >
      <div className="bg-white dark:bg-gray-800 w-full max-w-lg rounded-xl shadow-2xl overflow-hidden flex flex-col max-h-[85vh]">
        <div className="p-4 border-b border-gray-200 dark:border-gray-700 flex justify-between items-center">
          <h2 id="settings-modal-title" className="text-xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
            <Shield size={20} className="text-indigo-500" aria-hidden="true" />
            App Settings
          </h2>
          <button 
            onClick={onClose} 
            className="p-1 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-full focus:outline-none focus:ring-2 focus:ring-indigo-500"
            aria-label="Close settings"
          >
            <X size={20} className="text-gray-500" aria-hidden="true" />
          </button>
        </div>

        <div className="p-6 overflow-y-auto space-y-8">
            {/* Features Section */}
            <section>
                <h3 className="text-sm font-bold uppercase text-gray-600 dark:text-gray-300 mb-4 tracking-wider">Features & Security</h3>
                <div className="space-y-4">
                    <label className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-900 rounded-lg cursor-pointer hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors focus-within:ring-2 focus-within:ring-indigo-500">
                        <div>
                            <div className="font-medium text-gray-900 dark:text-white">Global Universal Unlock</div>
                            <div className="text-xs text-gray-600 dark:text-gray-300">Enable button to unlock cards across the entire board.</div>
                        </div>
                        <input 
                            type="checkbox" 
                            checked={settings.enableGlobalUnlock}
                            onChange={(e) => onUpdateSettings({ enableGlobalUnlock: e.target.checked })}
                            className="w-5 h-5 accent-indigo-600 rounded focus:ring-indigo-500"
                            aria-label="Enable Global Universal Unlock"
                        />
                    </label>

                    <label className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-900 rounded-lg cursor-pointer hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors focus-within:ring-2 focus-within:ring-indigo-500">
                        <div>
                            <div className="font-medium text-gray-900 dark:text-white">List-Specific Unlock</div>
                            <div className="text-xs text-gray-600 dark:text-gray-300">Show unlock button on individual list headers.</div>
                        </div>
                        <input 
                            type="checkbox" 
                            checked={settings.enableListUnlock}
                            onChange={(e) => onUpdateSettings({ enableListUnlock: e.target.checked })}
                            className="w-5 h-5 accent-indigo-600 rounded focus:ring-indigo-500"
                            aria-label="Enable List-Specific Unlock"
                        />
                    </label>
                </div>
            </section>

            {/* Profiles Section */}
            <section>
                <div className="flex justify-between items-end mb-4">
                    <h3 className="text-sm font-bold uppercase text-gray-600 dark:text-gray-300 tracking-wider">User Profiles</h3>
                    <Button size="sm" variant="secondary" icon={<Plus size={14}/>} onClick={() => setNewUserOpen(!newUserOpen)}>
                        Add Profile
                    </Button>
                </div>
                
                {newUserOpen && (
                    <div className="mb-4 p-4 bg-indigo-50 dark:bg-indigo-900/10 rounded-lg border border-indigo-100 dark:border-indigo-900/30 animate-in slide-in-from-top-2">
                        <div className="space-y-3">
                            <input 
                                className="w-full px-3 py-2 text-sm rounded border border-gray-300 dark:border-gray-600 dark:bg-gray-800 outline-none focus:border-indigo-500"
                                placeholder="User Name"
                                value={newUserName}
                                onChange={e => setNewUserName(e.target.value)}
                            />
                            <div className="flex gap-2">
                                <select 
                                    className="px-3 py-2 text-sm rounded border border-gray-300 dark:border-gray-600 dark:bg-gray-800 outline-none"
                                    value={newUserRole}
                                    onChange={(e: any) => setNewUserRole(e.target.value)}
                                >
                                    <option value="user">User</option>
                                    <option value="admin">Admin</option>
                                </select>
                                <Button size="sm" onClick={handleAddUser}>Create</Button>
                            </div>
                        </div>
                    </div>
                )}

                <div className="space-y-2">
                    {users.map(user => (
                        <div key={user.id} className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-900 rounded-lg group">
                            <div className="flex items-center gap-3">
                                <div className={`w-8 h-8 rounded-full ${user.color} flex items-center justify-center text-white text-xs font-bold`}>
                                    {user.name.charAt(0).toUpperCase()}
                                </div>
                                <div>
                                    <div className="text-sm font-medium text-gray-900 dark:text-white flex items-center gap-2">
                                        {user.name}
                                        {user.role === 'admin' && (
                                            <span className="text-[10px] bg-indigo-100 text-indigo-700 dark:bg-indigo-900 dark:text-indigo-300 px-1.5 py-0.5 rounded">Admin</span>
                                        )}
                                    </div>
                                    <div className="text-[10px] text-gray-500 dark:text-gray-400">ID: {user.id.slice(0,8)}...</div>
                                </div>
                            </div>
                            {/* Prevent deleting the last admin if only 1 exists, simplified logic here */}
                            {users.length > 1 && (
                                <button 
                                    onClick={() => onDeleteUser(user.id)}
                                    className="p-1.5 text-gray-500 dark:text-gray-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 rounded opacity-0 group-hover:opacity-100 transition-all"
                                >
                                    <Trash2 size={14} />
                                </button>
                            )}
                        </div>
                    ))}
                </div>
            </section>
        </div>
      </div>
    </div>
  );
};