import { Calendar, X } from 'lucide-react';
import React, { useState } from 'react';
import { Group } from '../types';
import { Button } from './Button';

interface JoinGroupModalProps {
    group: Group;
    onClose: () => void;
    onJoin: (examDate: string) => void;
}

export const JoinGroupModal: React.FC<JoinGroupModalProps> = ({ group, onClose, onJoin }) => {
    const [examDate, setExamDate] = useState('');

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        onJoin(examDate);
    };

    const today = new Date().toISOString().split('T')[0];

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm animate-fade-in">
            <div className="bg-white dark:bg-[#111] rounded-3xl shadow-2xl border border-gray-200 dark:border-white/10 max-w-md w-full overflow-hidden animate-slide-up">
                {/* Header */}
                <div className="p-6 border-b border-gray-200 dark:border-white/10 flex items-center justify-between">
                    <div>
                        <h2 className="text-xl font-bold text-gray-900 dark:text-white">Join {group.name}</h2>
                        <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">Set your goal to get a personalized roadmap.</p>
                    </div>
                    <button
                        onClick={onClose}
                        className="p-2 hover:bg-gray-100 dark:hover:bg-white/10 rounded-lg transition-colors"
                    >
                        <X size={20} className="text-gray-500" />
                    </button>
                </div>

                {/* Form */}
                <form onSubmit={handleSubmit} className="p-6 space-y-6">
                    <div className="space-y-2">
                        <label className="text-sm font-medium text-gray-700 dark:text-gray-300 flex items-center gap-2">
                            <Calendar size={16} /> When is your exam?
                        </label>
                        <input
                            type="date"
                            required
                            min={today}
                            value={examDate}
                            onChange={(e) => setExamDate(e.target.value)}
                            className="w-full bg-gray-50 dark:bg-[#050505] border border-gray-200 dark:border-white/10 text-gray-900 dark:text-white px-4 py-3 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#0052FF]/50 transition-all"
                        />
                        <p className="text-xs text-gray-500">
                            We'll build a study schedule leading up to this date.
                        </p>
                    </div>

                    <div className="flex gap-3 pt-2">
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
                            disabled={!examDate}
                        >
                            Start Studying
                        </Button>
                    </div>
                </form>
            </div>
        </div>
    );
};
