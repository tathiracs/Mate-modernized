import { Hash, Lock, Type, Unlock, Users, X } from 'lucide-react';
import React, { useState } from 'react';
import { Button } from './Button';

interface CreateGroupModalProps {
    onClose: () => void;
    onCreateGroup: (groupData: {
        name: string;
        description: string;
        isPrivate: boolean;
        themeColor: string;
    }) => void;
}

const themeColors = [
    '#0052FF', '#00FF85', '#FF8A00', '#FF006E',
    '#8338EC', '#06FFA5', '#FB5607', '#3A86FF'
];

export const CreateGroupModal: React.FC<CreateGroupModalProps> = ({ onClose, onCreateGroup }) => {
    const [formData, setFormData] = useState({
        name: '',
        description: '',
        isPrivate: false,
        themeColor: themeColors[0]
    });

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        onCreateGroup(formData);
        onClose();
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm animate-fade-in">
            <div className="bg-white dark:bg-[#111] rounded-3xl shadow-2xl border border-gray-200 dark:border-white/10 max-w-lg w-full max-h-[90vh] overflow-y-auto animate-slide-up">
                {/* Header */}
                <div className="sticky top-0 bg-white dark:bg-[#111] border-b border-gray-200 dark:border-white/10 p-6 flex items-center justify-between">
                    <div>
                        <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Create Study Group</h2>
                        <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">Collaborate with your peers</p>
                    </div>
                    <button
                        onClick={onClose}
                        className="p-2 hover:bg-gray-100 dark:hover:bg-white/10 rounded-lg transition-colors"
                    >
                        <X size={24} className="text-gray-500" />
                    </button>
                </div>

                {/* Form */}
                <form onSubmit={handleSubmit} className="p-6 space-y-6">
                    {/* Group Name */}
                    <div className="space-y-2">
                        <label className="text-sm font-medium text-gray-700 dark:text-gray-300 flex items-center gap-2">
                            <Type size={16} /> Group Name
                        </label>
                        <input
                            type="text"
                            required
                            value={formData.name}
                            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                            placeholder="e.g., CS101 Study Group"
                            className="w-full bg-gray-50 dark:bg-[#050505] border border-gray-200 dark:border-white/10 text-gray-900 dark:text-white px-4 py-3 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#0052FF]/50 transition-all"
                            maxLength={50}
                        />
                        <p className="text-xs text-gray-500">{formData.name.length}/50 characters</p>
                    </div>

                    {/* Description */}
                    <div className="space-y-2">
                        <label className="text-sm font-medium text-gray-700 dark:text-gray-300 flex items-center gap-2">
                            <Hash size={16} /> Description
                        </label>
                        <textarea
                            required
                            value={formData.description}
                            onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                            placeholder="What's this group about? What will you study together?"
                            className="w-full bg-gray-50 dark:bg-[#050505] border border-gray-200 dark:border-white/10 text-gray-900 dark:text-white px-4 py-3 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#0052FF]/50 transition-all resize-none h-24"
                            maxLength={200}
                        />
                        <p className="text-xs text-gray-500">{formData.description.length}/200 characters</p>
                    </div>

                    {/* Privacy Setting */}
                    <div className="space-y-3">
                        <label className="text-sm font-medium text-gray-700 dark:text-gray-300 flex items-center gap-2">
                            <Users size={16} /> Privacy
                        </label>
                        <div className="grid grid-cols-2 gap-3">
                            <button
                                type="button"
                                onClick={() => setFormData({ ...formData, isPrivate: false })}
                                className={`p-4 rounded-xl border-2 transition-all ${!formData.isPrivate
                                    ? 'border-[#0052FF] bg-[#0052FF]/5'
                                    : 'border-gray-200 dark:border-white/10 hover:border-gray-300 dark:hover:border-white/20'
                                    }`}
                            >
                                <Unlock size={24} className={`mx-auto mb-2 ${!formData.isPrivate ? 'text-[#0052FF]' : 'text-gray-400'}`} />
                                <div className="font-bold text-sm text-gray-900 dark:text-white">Public</div>
                                <div className="text-xs text-gray-500 mt-1">Anyone can join</div>
                            </button>
                            <button
                                type="button"
                                onClick={() => setFormData({ ...formData, isPrivate: true })}
                                className={`p-4 rounded-xl border-2 transition-all ${formData.isPrivate
                                    ? 'border-[#0052FF] bg-[#0052FF]/5'
                                    : 'border-gray-200 dark:border-white/10 hover:border-gray-300 dark:hover:border-white/20'
                                    }`}
                            >
                                <Lock size={24} className={`mx-auto mb-2 ${formData.isPrivate ? 'text-[#0052FF]' : 'text-gray-400'}`} />
                                <div className="font-bold text-sm text-gray-900 dark:text-white">Private</div>
                                <div className="text-xs text-gray-500 mt-1">Invite only</div>
                            </button>
                        </div>
                    </div>

                    {/* Theme Color */}
                    <div className="space-y-3">
                        <label className="text-sm font-medium text-gray-700 dark:text-gray-300">
                            Group Color
                        </label>
                        <div className="grid grid-cols-8 gap-2">
                            {themeColors.map((color) => (
                                <button
                                    key={color}
                                    type="button"
                                    onClick={() => setFormData({ ...formData, themeColor: color })}
                                    className={`w-10 h-10 rounded-lg transition-all ${formData.themeColor === color
                                        ? 'ring-2 ring-offset-2 ring-offset-white dark:ring-offset-[#111] scale-110'
                                        : 'hover:scale-105'
                                        }`}
                                    style={{
                                        backgroundColor: color,
                                        '--tw-ring-color': color,
                                    } as React.CSSProperties}
                                />
                            ))}
                        </div>
                    </div>

                    {/* Preview */}
                    <div className="bg-gray-50 dark:bg-white/5 rounded-xl p-4 border border-gray-200 dark:border-white/10">
                        <p className="text-xs font-medium text-gray-500 mb-3 uppercase tracking-wider">Preview</p>
                        <div className="flex items-start gap-3">
                            <div
                                className="w-12 h-12 rounded-xl flex items-center justify-center text-white text-xl font-bold shadow-lg"
                                style={{ backgroundColor: formData.themeColor }}
                            >
                                {formData.name.charAt(0) || '?'}
                            </div>
                            <div className="flex-1">
                                <div className="flex items-center gap-2 mb-1">
                                    <h4 className="font-bold text-gray-900 dark:text-white">
                                        {formData.name || 'Group Name'}
                                    </h4>
                                    {formData.isPrivate && <Lock size={14} className="text-gray-400" />}
                                </div>
                                <p className="text-sm text-gray-500 dark:text-gray-400 line-clamp-2">
                                    {formData.description || 'Group description will appear here...'}
                                </p>
                            </div>
                        </div>
                    </div>

                    {/* Actions */}
                    <div className="flex gap-3 pt-4">
                        <Button
                            type="button"
                            variant="outline"
                            onClick={onClose}
                            className="flex-1"
                        >
                            Cancel
                        </Button>
                        <Button
                            type="submit"
                            variant="primary"
                            className="flex-1"
                            disabled={!formData.name || !formData.description}
                        >
                            Create Group
                        </Button>
                    </div>
                </form>
            </div>
        </div>
    );
};
