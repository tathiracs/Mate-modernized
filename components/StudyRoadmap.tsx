import { ArrowRight, BookOpen, Calendar, CheckCircle2, Clock, Trophy } from 'lucide-react';
import React from 'react';
import { Group } from '../types';
import { Button } from './Button';

interface StudyRoadmapProps {
    group: Group;
    examDate: string;
    onClose: () => void;
}

export const StudyRoadmap: React.FC<StudyRoadmapProps> = ({ group, examDate, onClose }) => {
    const calculateDaysLeft = () => {
        const start = new Date();
        const end = new Date(examDate);
        const diffTime = Math.abs(end.getTime() - start.getTime());
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
        return diffDays;
    };

    const daysLeft = calculateDaysLeft();

    // Mock generated tasks
    const todayTasks = [
        { id: 1, title: 'Read Chapter 4: Thermodynamics', duration: '45 min', type: 'reading' },
        { id: 2, title: 'Review Lecture Slides #5', duration: '20 min', type: 'review' },
        { id: 3, title: 'Complete Practice Quiz', duration: '15 min', type: 'quiz' },
    ];

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-fade-in">
            <div className="bg-white dark:bg-[#0A0A0A] rounded-3xl shadow-2xl border border-gray-200 dark:border-white/10 max-w-4xl w-full h-[85vh] overflow-hidden flex flex-col animate-slide-up">
                {/* Header */}
                <div className="p-8 border-b border-gray-200 dark:border-white/10 bg-gradient-to-r from-gray-50 to-white dark:from-[#111] dark:to-[#0A0A0A] relative overflow-hidden">
                    <div className="absolute top-0 right-0 p-32 bg-[#0052FF]/5 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2"></div>

                    <div className="flex justify-between items-start relative z-10">
                        <div>
                            <div className="flex items-center gap-3 mb-2">
                                <div
                                    className="w-10 h-10 rounded-xl flex items-center justify-center text-white font-bold shadow-lg"
                                    style={{ backgroundColor: group.themeColor }}
                                >
                                    {group.name.charAt(0)}
                                </div>
                                <h2 className="text-3xl font-bold text-gray-900 dark:text-white">{group.name} Roadmap</h2>
                            </div>
                            <p className="text-gray-500 dark:text-gray-400 text-lg flex items-center gap-2">
                                <Calendar size={18} />
                                Exam on {new Date(examDate).toLocaleDateString(undefined, { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
                            </p>
                        </div>
                        <Button variant="outline" onClick={onClose}>Close</Button>
                    </div>

                    <div className="mt-8 flex gap-6">
                        <div className="bg-white dark:bg-[#151515] p-4 rounded-2xl border border-gray-200 dark:border-white/5 flex-1 shadow-sm">
                            <div className="text-sm text-gray-500 mb-1">Time Remaining</div>
                            <div className="text-3xl font-black text-gray-900 dark:text-white flex items-end gap-2">
                                {daysLeft} <span className="text-base font-bold text-gray-400 mb-1">days</span>
                            </div>
                        </div>
                        <div className="bg-white dark:bg-[#151515] p-4 rounded-2xl border border-gray-200 dark:border-white/5 flex-1 shadow-sm">
                            <div className="text-sm text-gray-500 mb-1">On Track</div>
                            <div className="text-3xl font-black text-[#00FF85] flex items-end gap-2">
                                98% <span className="text-base font-bold text-gray-400 mb-1">probability</span>
                            </div>
                        </div>
                        <div className="bg-white dark:bg-[#151515] p-4 rounded-2xl border border-gray-200 dark:border-white/5 flex-1 shadow-sm">
                            <div className="text-sm text-gray-500 mb-1">Streak</div>
                            <div className="text-3xl font-black text-[#FF8A00] flex items-end gap-2">
                                3 <span className="text-base font-bold text-gray-400 mb-1">days</span>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Content */}
                <div className="flex-1 overflow-y-auto p-8">
                    <div className="flex gap-4 mb-6">
                        <div className="w-1.5 bg-[#0052FF] rounded-full"></div>
                        <div>
                            <h3 className="text-xl font-bold text-gray-900 dark:text-white">Today's Mission</h3>
                            <p className="text-gray-500">Complete these tasks to stay on schedule.</p>
                        </div>
                    </div>

                    <div className="grid gap-4">
                        {todayTasks.map((task, index) => (
                            <div key={task.id} className="group flex items-center gap-4 p-5 bg-gray-50 dark:bg-[#111] border border-gray-200 dark:border-white/5 rounded-2xl hover:border-[#0052FF]/30 hover:bg-white dark:hover:bg-[#151515] hover:shadow-lg transition-all cursor-pointer">
                                <div className={`w-12 h-12 rounded-full flex items-center justify-center shrink-0 ${index === 0 ? 'bg-[#0052FF]/10 text-[#0052FF]' : 'bg-gray-200 dark:bg-white/5 text-gray-400'
                                    }`}>
                                    {index === 0 ? <BookOpen size={24} /> : <CheckCircle2 size={24} />}
                                </div>
                                <div className="flex-1">
                                    <h4 className="text-lg font-bold text-gray-900 dark:text-white mb-1 group-hover:text-[#0052FF] transition-colors">{task.title}</h4>
                                    <div className="flex items-center gap-3 text-sm text-gray-500">
                                        <span className="flex items-center gap-1"><Clock size={14} /> {task.duration}</span>
                                        <span className="px-2 py-0.5 bg-gray-200 dark:bg-white/10 rounded-md text-xs font-bold uppercase tracking-wider">{task.type}</span>
                                    </div>
                                </div>
                                <div className="opacity-0 group-hover:opacity-100 transition-opacity">
                                    <Button size="sm" className="rounded-full w-10 h-10 p-0 flex items-center justify-center">
                                        <ArrowRight size={18} />
                                    </Button>
                                </div>
                            </div>
                        ))}
                    </div>

                    <div className="mt-12 p-6 bg-gradient-to-br from-[#0052FF]/10 to-[#00FF85]/10 rounded-3xl border border-[#0052FF]/20 flex items-center gap-6">
                        <div className="w-16 h-16 bg-white dark:bg-[#111] rounded-full flex items-center justify-center text-[#0052FF] shadow-xl shrink-0">
                            <Trophy size={32} />
                        </div>
                        <div>
                            <h4 className="text-lg font-bold text-gray-900 dark:text-white">You're doing great!</h4>
                            <p className="text-gray-600 dark:text-gray-300 text-sm mt-1">
                                Completing these tasks will keep you ahead of 85% of your class. Keep pushing!
                            </p>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};
