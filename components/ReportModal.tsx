
import { AlertTriangle, X } from 'lucide-react';
import { useState } from 'react';
import { submitReport } from '../services/reportService';
import { Report } from '../types';
import { Button } from './Button';

interface ReportModalProps {
    targetId: string;
    targetType: Report['targetType'];
    targetContent?: string;
    reportedAuthorId: string;
    reportedAuthorName: string;
    currentUser: { id: string; name: string };
    onClose: () => void;
}

const REPORT_REASONS = [
    "Inappropriate content",
    "Spam or misleading",
    "Copyright violation",
    "Harassment or hate speech",
    "Incorrect information",
    "Other"
];

export const ReportModal = ({
    targetId,
    targetType,
    targetContent,
    reportedAuthorId,
    reportedAuthorName,
    currentUser,
    onClose
}: ReportModalProps) => {
    const [selectedReason, setSelectedReason] = useState<string>('');
    const [description, setDescription] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [isSuccess, setIsSuccess] = useState(false);

    const handleSubmit = async () => {
        if (!selectedReason) return;

        setIsSubmitting(true);
        try {
            await submitReport({
                targetId,
                targetType,
                targetContent: targetContent?.slice(0, 100) || '', // Brief preview
                reportedAuthorId,
                reportedAuthorName,
                reporterId: currentUser.id,
                reporterName: currentUser.name,
                reason: selectedReason,
                description
            });
            setIsSuccess(true);
            setTimeout(() => {
                onClose();
            }, 2000);
        } catch (error) {
            console.error(error);
            alert("Failed to submit report. Please try again.");
            setIsSubmitting(false);
        }
    };

    if (isSuccess) {
        return (
            <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm animate-fade-in">
                <div className="bg-white dark:bg-[#111] rounded-2xl p-8 max-w-sm w-full text-center border border-gray-200 dark:border-white/10 shadow-2xl animate-scale-in">
                    <div className="w-16 h-16 bg-green-500/10 text-green-500 rounded-full flex items-center justify-center mx-auto mb-4">
                        <svg className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                        </svg>
                    </div>
                    <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-2">Report Submitted</h3>
                    <p className="text-gray-500 dark:text-gray-400">Thank you for helping keep our community safe.</p>
                </div>
            </div>
        );
    }

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm animate-fade-in">
            <div className="bg-white dark:bg-[#111] rounded-2xl w-full max-w-md border border-gray-200 dark:border-white/10 shadow-2xl animate-scale-in flex flex-col max-h-[90vh]">
                {/* Header */}
                <div className="flex items-center justify-between p-6 border-b border-gray-100 dark:border-white/5">
                    <div className="flex items-center gap-3">
                        <div className="p-2 bg-red-500/10 rounded-lg text-red-500">
                            <AlertTriangle size={20} />
                        </div>
                        <div>
                            <h3 className="text-lg font-bold text-gray-900 dark:text-white">Report Content</h3>
                            <p className="text-xs text-gray-500">Flagging {targetType} by {reportedAuthorName}</p>
                        </div>
                    </div>
                    <button onClick={onClose} className="p-2 hover:bg-gray-100 dark:hover:bg-white/5 rounded-lg transition-colors text-gray-400">
                        <X size={20} />
                    </button>
                </div>

                {/* Body */}
                <div className="p-6 overflow-y-auto custom-scrollbar">
                    <p className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-4">
                        Why are you reporting this?
                    </p>

                    <div className="space-y-3 mb-6">
                        {REPORT_REASONS.map((reason) => (
                            <label
                                key={reason}
                                className={`flex items-center p-3 rounded-xl border cursor-pointer transition-all ${selectedReason === reason
                                    ? 'border-red-500 bg-red-50 dark:bg-red-500/10'
                                    : 'border-gray-200 dark:border-white/10 hover:border-gray-300 dark:hover:border-white/20'
                                    }`}
                            >
                                <input
                                    type="radio"
                                    name="reportReason"
                                    value={reason}
                                    checked={selectedReason === reason}
                                    onChange={(e) => setSelectedReason(e.target.value)}
                                    className="mr-3 w-4 h-4 text-red-600 focus:ring-red-500"
                                />
                                <span className={`text-sm ${selectedReason === reason ? 'font-medium text-red-700 dark:text-red-400' : 'text-gray-600 dark:text-gray-400'}`}>
                                    {reason}
                                </span>
                            </label>
                        ))}
                    </div>

                    <div className="mb-2">
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                            Additional Details (Optional)
                        </label>
                        <textarea
                            value={description}
                            onChange={(e) => setDescription(e.target.value)}
                            placeholder="Provide any extra context..."
                            className="w-full px-4 py-3 bg-gray-50 dark:bg-black/20 border border-gray-200 dark:border-white/10 rounded-xl focus:ring-2 focus:ring-red-500/20 focus:border-red-500 outline-none transition-all resize-none h-24 text-sm"
                        />
                    </div>
                </div>

                {/* Footer */}
                <div className="p-6 border-t border-gray-100 dark:border-white/5 bg-gray-50 dark:bg-white/5 rounded-b-2xl flex justify-end gap-3">
                    <Button variant="ghost" onClick={onClose} disabled={isSubmitting}>
                        Cancel
                    </Button>
                    <Button
                        onClick={handleSubmit}
                        disabled={!selectedReason || isSubmitting}
                        className="bg-red-600 hover:bg-red-700 text-white border-transparent"
                    >
                        {isSubmitting ? 'Submitting...' : 'Submit Report'}
                    </Button>
                </div>
            </div>
        </div>
    );
};
