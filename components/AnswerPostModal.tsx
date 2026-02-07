import { X } from 'lucide-react';
import { useState } from 'react';
import { User } from '../types';
import { Button } from './Button';

interface AnswerPostModalProps {
    onClose: () => void;
    onSubmit: (content: string, type: 'text' | 'link') => void;
    questionTitle: string;
    currentUser: User;
}

export const AnswerPostModal = ({ onClose, onSubmit, questionTitle, currentUser }: AnswerPostModalProps) => {
    const [content, setContent] = useState('');
    const [type, setType] = useState<'text' | 'link'>('text');
    const [isSubmitting, setIsSubmitting] = useState(false);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!content.trim()) return;

        setIsSubmitting(true);
        try {
            await onSubmit(content, type);
            onClose();
        } catch (error) {
            console.error('Error posting answer:', error);
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-fade-in">
            <div className="bg-white dark:bg-[#0a0a0a] rounded-3xl max-w-2xl w-full max-h-[90vh] overflow-y-auto shadow-2xl border border-gray-200 dark:border-white/10 animate-slide-up">
                {/* Header */}
                <div className="sticky top-0 bg-white dark:bg-[#0a0a0a] border-b border-gray-200 dark:border-white/10 p-6 flex justify-between items-center z-10">
                    <div>
                        <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Post Answer</h2>
                        <p className="text-sm text-gray-500 mt-1 line-clamp-1">to: {questionTitle}</p>
                    </div>
                    <button
                        onClick={onClose}
                        className="p-2 hover:bg-gray-100 dark:hover:bg-white/5 rounded-xl transition-colors"
                    >
                        <X size={24} className="text-gray-500" />
                    </button>
                </div>

                {/* Form */}
                <form onSubmit={handleSubmit} className="p-6 space-y-6">
                    {/* Type Selection */}
                    <div>
                        <label className="block text-sm font-bold text-gray-700 dark:text-gray-300 mb-3">
                            Answer Type
                        </label>
                        <div className="grid grid-cols-2 gap-3">
                            <button
                                type="button"
                                onClick={() => setType('text')}
                                className={`p-4 rounded-xl border-2 transition-all ${type === 'text'
                                        ? 'border-[#0052FF] bg-[#0052FF]/5 text-[#0052FF]'
                                        : 'border-gray-200 dark:border-white/10 text-gray-600 dark:text-gray-400 hover:border-gray-300'
                                    }`}
                            >
                                <div className="font-bold mb-1">Text Answer</div>
                                <div className="text-xs opacity-70">Provide a detailed explanation</div>
                            </button>
                            <button
                                type="button"
                                onClick={() => setType('link')}
                                className={`p-4 rounded-xl border-2 transition-all ${type === 'link'
                                        ? 'border-[#0052FF] bg-[#0052FF]/5 text-[#0052FF]'
                                        : 'border-gray-200 dark:border-white/10 text-gray-600 dark:text-gray-400 hover:border-gray-300'
                                    }`}
                            >
                                <div className="font-bold mb-1">Link/Resource</div>
                                <div className="text-xs opacity-70">Share a helpful link</div>
                            </button>
                        </div>
                    </div>

                    {/* Content */}
                    <div>
                        <label htmlFor="content" className="block text-sm font-bold text-gray-700 dark:text-gray-300 mb-2">
                            {type === 'text' ? 'Your Answer' : 'Resource Link'} *
                        </label>
                        <textarea
                            id="content"
                            value={content}
                            onChange={(e) => setContent(e.target.value)}
                            placeholder={
                                type === 'text'
                                    ? 'Provide a detailed answer to help solve this question...'
                                    : 'Paste a link to a helpful resource (e.g., tutorial, documentation, video)'
                            }
                            rows={8}
                            className="w-full px-4 py-3 bg-gray-50 dark:bg-white/5 border border-gray-200 dark:border-white/10 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#0052FF] dark:text-white resize-none"
                            required
                        />
                        <p className="text-xs text-gray-500 mt-2">
                            💡 Tip: Provide clear, helpful answers to earn karma and help your peers!
                        </p>
                    </div>

                    {/* Submit */}
                    <div className="flex gap-3 pt-4">
                        <Button
                            type="button"
                            variant="outline"
                            onClick={onClose}
                            className="flex-1"
                            disabled={isSubmitting}
                        >
                            Cancel
                        </Button>
                        <Button
                            type="submit"
                            className="flex-1"
                            disabled={isSubmitting || !content.trim()}
                        >
                            {isSubmitting ? 'Posting...' : 'Post Answer'}
                        </Button>
                    </div>
                </form>
            </div>
        </div>
    );
};
