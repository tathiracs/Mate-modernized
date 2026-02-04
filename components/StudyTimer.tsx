import { Brain, Clock, Coffee, Pause, Play, RotateCcw, TrendingUp, X, Zap } from 'lucide-react';
import React, { useEffect, useRef, useState } from 'react';
import { Button } from './Button';

type SessionType = 'pomodoro' | 'shortBreak' | 'longBreak';

interface StudyTimerProps {
    onClose: () => void;
    onSessionComplete: (session: CompletedSession) => void;
    currentMaterial?: { id: string; title: string; subject: string };
}

interface CompletedSession {
    type: SessionType;
    duration: number;
    subject: string;
    materialId?: string;
    timestamp: Date;
    karmaEarned: number;
}

const SESSION_CONFIGS = {
    pomodoro: { duration: 25 * 60, label: 'Focus Session', icon: Brain, color: '#0052FF', karma: 50 },
    shortBreak: { duration: 5 * 60, label: 'Short Break', icon: Coffee, color: '#00FF85', karma: 10 },
    longBreak: { duration: 15 * 60, label: 'Long Break', icon: Coffee, color: '#FF8A00', karma: 25 }
};

export const StudyTimer: React.FC<StudyTimerProps> = ({ onClose, onSessionComplete, currentMaterial }) => {
    const [sessionType, setSessionType] = useState<SessionType>('pomodoro');
    const [timeLeft, setTimeLeft] = useState(SESSION_CONFIGS.pomodoro.duration);
    const [isRunning, setIsRunning] = useState(false);
    const [isFocusMode, setIsFocusMode] = useState(false);
    const [subject, setSubject] = useState(currentMaterial?.subject || '');
    const [sessionsCompleted, setSessionsCompleted] = useState(0);
    const intervalRef = useRef<NodeJS.Timeout | null>(null);
    const audioRef = useRef<HTMLAudioElement | null>(null);

    const config = SESSION_CONFIGS[sessionType];
    const progress = ((config.duration - timeLeft) / config.duration) * 100;
    const minutes = Math.floor(timeLeft / 60);
    const seconds = timeLeft % 60;

    useEffect(() => {
        if (isRunning && timeLeft > 0) {
            intervalRef.current = setInterval(() => {
                setTimeLeft(prev => prev - 1);
            }, 1000);
        } else if (timeLeft === 0) {
            handleSessionComplete();
        }

        return () => {
            if (intervalRef.current) clearInterval(intervalRef.current);
        };
    }, [isRunning, timeLeft]);

    useEffect(() => {
        setTimeLeft(config.duration);
        setIsRunning(false);
    }, [sessionType]);

    const handleSessionComplete = () => {
        setIsRunning(false);

        // Play completion sound
        if (audioRef.current) {
            audioRef.current.play().catch(() => { });
        }

        const session: CompletedSession = {
            type: sessionType,
            duration: config.duration,
            subject: subject || 'General Study',
            materialId: currentMaterial?.id,
            timestamp: new Date(),
            karmaEarned: config.karma
        };

        onSessionComplete(session);
        setSessionsCompleted(prev => prev + 1);

        // Auto-switch to break after pomodoro
        if (sessionType === 'pomodoro') {
            const nextBreak = sessionsCompleted % 4 === 3 ? 'longBreak' : 'shortBreak';
            setSessionType(nextBreak);
        } else {
            setSessionType('pomodoro');
        }
    };

    const toggleTimer = () => {
        setIsRunning(!isRunning);
    };

    const resetTimer = () => {
        setIsRunning(false);
        setTimeLeft(config.duration);
    };

    const Icon = config.icon;

    return (
        <div className={`fixed inset-0 z-50 flex items-center justify-center p-4 transition-all ${isFocusMode ? 'bg-black/95' : 'bg-black/50 backdrop-blur-sm'
            } animate-fade-in`}>
            <audio ref={audioRef} src="data:audio/wav;base64,UklGRnoGAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQoGAACBhYqFbF1fdJivrJBhNjVgodDbq2EcBj+a2/LDciUFLIHO8tiJNwgZaLvt559NEAxQp+PwtmMcBjiR1/LMeSwFJHfH8N2QQAoUXrTp66hVFApGn+DyvmwhBTGH0fPTgjMGHm7A7+OZURE=" />

            <div className={`bg-white dark:bg-[#111] rounded-3xl shadow-2xl border border-gray-200 dark:border-white/10 w-full max-w-md transition-all ${isFocusMode ? 'scale-95' : ''
                } animate-scale-in`}>
                {/* Header */}
                <div className="flex items-center justify-between p-6 border-b border-gray-200 dark:border-white/10">
                    <div className="flex items-center gap-3">
                        <div className={`w-10 h-10 rounded-xl flex items-center justify-center`} style={{ backgroundColor: `${config.color}20` }}>
                            <Icon size={20} style={{ color: config.color }} />
                        </div>
                        <div>
                            <h2 className="font-bold text-gray-900 dark:text-white">{config.label}</h2>
                            <p className="text-xs text-gray-500">Session #{sessionsCompleted + 1}</p>
                        </div>
                    </div>
                    <button onClick={onClose} className="p-2 hover:bg-gray-100 dark:hover:bg-white/10 rounded-lg transition-colors">
                        <X size={20} className="text-gray-500" />
                    </button>
                </div>

                {/* Timer Display */}
                <div className="p-8">
                    {/* Circular Progress */}
                    <div className="relative w-64 h-64 mx-auto mb-6">
                        <svg className="w-full h-full transform -rotate-90">
                            {/* Background circle */}
                            <circle
                                cx="128"
                                cy="128"
                                r="120"
                                stroke="currentColor"
                                strokeWidth="8"
                                fill="none"
                                className="text-gray-200 dark:text-white/10"
                            />
                            {/* Progress circle */}
                            <circle
                                cx="128"
                                cy="128"
                                r="120"
                                stroke={config.color}
                                strokeWidth="8"
                                fill="none"
                                strokeDasharray={`${2 * Math.PI * 120}`}
                                strokeDashoffset={`${2 * Math.PI * 120 * (1 - progress / 100)}`}
                                className="transition-all duration-1000"
                                strokeLinecap="round"
                            />
                        </svg>

                        {/* Time Display */}
                        <div className="absolute inset-0 flex flex-col items-center justify-center">
                            <div className="text-6xl font-bold text-gray-900 dark:text-white tabular-nums">
                                {String(minutes).padStart(2, '0')}:{String(seconds).padStart(2, '0')}
                            </div>
                            <div className="text-sm text-gray-500 mt-2">
                                {isRunning ? 'In Progress' : 'Ready to Start'}
                            </div>
                        </div>
                    </div>

                    {/* Subject Input */}
                    {sessionType === 'pomodoro' && !isRunning && (
                        <div className="mb-6">
                            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                What are you studying?
                            </label>
                            <input
                                type="text"
                                value={subject}
                                onChange={(e) => setSubject(e.target.value)}
                                placeholder="e.g., Calculus, Physics..."
                                className="w-full px-4 py-2 bg-gray-50 dark:bg-white/5 border border-gray-200 dark:border-white/10 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#0052FF] dark:text-white"
                            />
                        </div>
                    )}

                    {/* Controls */}
                    <div className="flex gap-3 mb-6">
                        <Button
                            onClick={toggleTimer}
                            variant="primary"
                            className="flex-1"
                            disabled={sessionType === 'pomodoro' && !subject && !isRunning}
                        >
                            {isRunning ? (
                                <>
                                    <Pause size={18} />
                                    Pause
                                </>
                            ) : (
                                <>
                                    <Play size={18} />
                                    Start
                                </>
                            )}
                        </Button>
                        <Button onClick={resetTimer} variant="outline">
                            <RotateCcw size={18} />
                        </Button>
                    </div>

                    {/* Session Type Selector */}
                    <div className="grid grid-cols-3 gap-2 mb-4">
                        {(Object.keys(SESSION_CONFIGS) as SessionType[]).map((type) => {
                            const typeConfig = SESSION_CONFIGS[type];
                            return (
                                <button
                                    key={type}
                                    onClick={() => !isRunning && setSessionType(type)}
                                    disabled={isRunning}
                                    className={`p-3 rounded-xl text-xs font-medium transition-all ${sessionType === type
                                            ? 'text-white shadow-lg'
                                            : 'bg-gray-100 dark:bg-white/5 text-gray-600 dark:text-gray-400 hover:bg-gray-200 dark:hover:bg-white/10'
                                        } ${isRunning ? 'opacity-50 cursor-not-allowed' : ''}`}
                                    style={sessionType === type ? { backgroundColor: typeConfig.color } : {}}
                                >
                                    {typeConfig.label}
                                </button>
                            );
                        })}
                    </div>

                    {/* Focus Mode Toggle */}
                    <label className="flex items-center justify-between p-3 bg-gray-50 dark:bg-white/5 rounded-xl cursor-pointer hover:bg-gray-100 dark:hover:bg-white/10 transition-colors">
                        <div className="flex items-center gap-2">
                            <Zap size={16} className="text-[#FF8A00]" />
                            <span className="text-sm font-medium text-gray-700 dark:text-gray-300">Focus Mode</span>
                        </div>
                        <input
                            type="checkbox"
                            checked={isFocusMode}
                            onChange={(e) => setIsFocusMode(e.target.checked)}
                            className="w-10 h-6 bg-gray-300 dark:bg-gray-600 rounded-full appearance-none cursor-pointer relative transition-colors checked:bg-[#0052FF] before:content-[''] before:absolute before:w-4 before:h-4 before:bg-white before:rounded-full before:top-1 before:left-1 before:transition-transform checked:before:translate-x-4"
                        />
                    </label>

                    {/* Stats */}
                    <div className="grid grid-cols-2 gap-3 mt-4">
                        <div className="p-3 bg-gradient-to-br from-[#0052FF]/10 to-[#00FF85]/10 rounded-xl">
                            <div className="flex items-center gap-2 mb-1">
                                <TrendingUp size={14} className="text-[#0052FF]" />
                                <span className="text-xs text-gray-600 dark:text-gray-400">Today</span>
                            </div>
                            <div className="text-xl font-bold text-gray-900 dark:text-white">{sessionsCompleted}</div>
                        </div>
                        <div className="p-3 bg-gradient-to-br from-[#FF8A00]/10 to-[#00FF85]/10 rounded-xl">
                            <div className="flex items-center gap-2 mb-1">
                                <Clock size={14} className="text-[#FF8A00]" />
                                <span className="text-xs text-gray-600 dark:text-gray-400">Karma</span>
                            </div>
                            <div className="text-xl font-bold text-gray-900 dark:text-white">+{sessionsCompleted * 50}</div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};
