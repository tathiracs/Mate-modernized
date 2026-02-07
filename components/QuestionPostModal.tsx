import { X } from 'lucide-react';
import { useState } from 'react';
import { User } from '../types';
import { Button } from './Button';

interface QuestionPostModalProps {
    onClose: () => void;
    onSubmit: (data: {
        title: string;
        subject: string;
        description: string;
        bounty: number;
        type: 'material' | 'question';
    }) => void;
    currentUser: User;
}

export const QuestionPostModal = ({ onClose, onSubmit, currentUser }: QuestionPostModalProps) => {
    const [title, setTitle] = useState('');
    const [subject, setSubject] = useState('Mathematics');
    const [description, setDescription] = useState('');
    const [bounty, setBounty] = useState(50);
    const [type, setType] = useState<'material' | 'question'>('question');
    const [isSubmitting, setIsSubmitting] = useState(false);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!title.trim() || !description.trim()) return;

        setIsSubmitting(true);
        try {
            await onSubmit({ title, subject, description, bounty, type });
            onClose();
        } catch (error) {
            console.error('Error posting question:', error);
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-fade-in">
            <div className="bg-white dark:bg-[#0a0a0a] rounded-3xl max-w-2xl w-full max-h-[90vh] overflow-y-auto shadow-2xl border border-gray-200 dark:border-white/10 animate-slide-up">
                {/* Header */}
                <div className="sticky top-0 bg-white dark:bg-[#0a0a0a] border-b border-gray-200 dark:border-white/10 p-6 flex justify-between items-center z-10">
                    <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Post a Request</h2>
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
                            Request Type
                        </label>
                        <div className="grid grid-cols-2 gap-3">
                            <button
                                type="button"
                                onClick={() => setType('question')}
                                className={`p-4 rounded-xl border-2 transition-all ${type === 'question'
                                        ? 'border-[#0052FF] bg-[#0052FF]/5 text-[#0052FF]'
                                        : 'border-gray-200 dark:border-white/10 text-gray-600 dark:text-gray-400 hover:border-gray-300'
                                    }`}
                            >
                                <div className="font-bold mb-1">Question</div>
                                <div className="text-xs opacity-70">Ask for help or clarification</div>
                            </button>
                            <button
                                type="button"
                                onClick={() => setType('material')}
                                className={`p-4 rounded-xl border-2 transition-all ${type === 'material'
                                        ? 'border-[#0052FF] bg-[#0052FF]/5 text-[#0052FF]'
                                        : 'border-gray-200 dark:border-white/10 text-gray-600 dark:text-gray-400 hover:border-gray-300'
                                    }`}
                            >
                                <div className="font-bold mb-1">Material Request</div>
                                <div className="text-xs opacity-70">Request specific study materials</div>
                            </button>
                        </div>
                    </div>

                    {/* Title */}
                    <div>
                        <label htmlFor="title" className="block text-sm font-bold text-gray-700 dark:text-gray-300 mb-2">
                            Title *
                        </label>
                        <input
                            id="title"
                            type="text"
                            value={title}
                            onChange={(e) => setTitle(e.target.value)}
                            placeholder="e.g., Need help with Calculus derivatives"
                            className="w-full px-4 py-3 bg-gray-50 dark:bg-white/5 border border-gray-200 dark:border-white/10 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#0052FF] dark:text-white"
                            required
                        />
                    </div>

                    {/* Subject */}
                    <div>
                        <label htmlFor="subject" className="block text-sm font-bold text-gray-700 dark:text-gray-300 mb-2">
                            Subject *
                        </label>
                        <select
                            id="subject"
                            value={subject}
                            onChange={(e) => setSubject(e.target.value)}
                            className="w-full px-4 py-3 bg-gray-50 dark:bg-white/5 border border-gray-200 dark:border-white/10 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#0052FF] dark:text-white"
                        >
                            <option value="Mathematics">Mathematics</option>
                            <option value="Physics">Physics</option>
                            <option value="Chemistry">Chemistry</option>
                            <option value="Biology">Biology</option>
                            <option value="Computer Science">Computer Science</option>
                            <option value="Economics">Economics</option>
                            <option value="History">History</option>
                            <option value="Literature">Literature</option>
                            <option value="Other">Other</option>
                        </select>
                    </div>

                    {/* Description */}
                    <div>
                        <label htmlFor="description" className="block text-sm font-bold text-gray-700 dark:text-gray-300 mb-2">
                            Description *
                        </label>
                        <textarea
                            id="description"
                            value={description}
                            onChange={(e) => setDescription(e.target.value)}
                            placeholder="Provide details about what you need help with..."
                            rows={6}
                            className="w-full px-4 py-3 bg-gray-50 dark:bg-white/5 border border-gray-200 dark:border-white/10 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#0052FF] dark:text-white resize-none"
                            required
                        />
                    </div>

                    {/* Bounty */}
                    <div>
                        <label htmlFor="bounty" className="block text-sm font-bold text-gray-700 dark:text-gray-300 mb-2">
                            Bounty (Karma Points)
                        </label>
                        <div className="flex items-center gap-4">
                            <input
                                id="bounty"
                                type="range"
                                min="10"
                                max="500"
                                step="10"
                                value={bounty}
                                onChange={(e) => setBounty(Number(e.target.value))}
                                className="flex-1"
                            />
                            <div className="min-w-[80px] px-4 py-2 bg-[#FF8A00]/10 border border-[#FF8A00]/20 rounded-xl text-center">
                                <span className="text-2xl font-black text-[#FF8A00]">{bounty}</span>
                            </div>
                        </div>
                        <p className="text-xs text-gray-500 mt-2">
                            Your current karma: <span className="font-bold text-[#0052FF]">{currentUser.karma}</span>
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
                            disabled={isSubmitting || !title.trim() || !description.trim()}
                        >
                            {isSubmitting ? 'Posting...' : 'Post Request'}
                        </Button>
                    </div>
                </form>
            </div>
        </div>
    );
};
