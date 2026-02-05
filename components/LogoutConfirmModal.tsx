import { AlertTriangle, LogOut, X } from 'lucide-react';
import React from 'react';
import { Language, TRANSLATIONS } from '../constants/translations';
import { Button } from './Button';

interface LogoutConfirmModalProps {
    onConfirm: () => void;
    onCancel: () => void;
    lang: Language;
}

export const LogoutConfirmModal: React.FC<LogoutConfirmModalProps> = ({ onConfirm, onCancel, lang }) => {
    const t = TRANSLATIONS[lang].logout;

    return (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[70] flex items-center justify-center p-4 animate-fade-in">
            <div className="bg-white dark:bg-[#111] rounded-3xl shadow-2xl border border-gray-200 dark:border-white/10 max-w-md w-full p-6 animate-slide-up">
                {/* Header */}
                <div className="flex items-start justify-between mb-4">
                    <div className="flex items-center gap-3">
                        <div className="w-12 h-12 rounded-full bg-red-500/10 dark:bg-red-500/20 flex items-center justify-center">
                            <AlertTriangle className="text-red-600 dark:text-red-400" size={24} />
                        </div>
                        <div>
                            <h3 className="text-xl font-bold text-gray-900 dark:text-white">
                                {t.title}
                            </h3>
                        </div>
                    </div>
                    <button
                        onClick={onCancel}
                        className="p-2 hover:bg-gray-100 dark:hover:bg-white/5 rounded-xl transition-colors"
                        aria-label="Close"
                    >
                        <X size={20} className="text-gray-500 dark:text-gray-400" />
                    </button>
                </div>

                {/* Message */}
                <div className="mb-6 space-y-2">
                    <p className="text-gray-700 dark:text-gray-300">
                        {t.message}
                    </p>
                    <p className="text-sm text-gray-500 dark:text-gray-400">
                        {t.warning}
                    </p>
                </div>

                {/* Actions */}
                <div className="flex gap-3">
                    <Button
                        variant="outline"
                        onClick={onCancel}
                        className="flex-1"
                    >
                        {t.cancel}
                    </Button>
                    <button
                        onClick={onConfirm}
                        className="flex-1 bg-red-600 hover:bg-red-700 text-white font-medium py-3 px-4 rounded-xl transition-all hover:scale-105 shadow-lg shadow-red-500/20 flex items-center justify-center gap-2"
                    >
                        <LogOut size={18} />
                        {t.confirm}
                    </button>
                </div>
            </div>
        </div>
    );
};
