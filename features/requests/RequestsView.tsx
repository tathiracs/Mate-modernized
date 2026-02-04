import { MessageCircle, Share2, Zap } from 'lucide-react';
import { Button } from '../../components/Button';
import { Language, TRANSLATIONS } from '../../constants/translations';
import { Request } from '../../types';

interface RequestsViewProps {
    requests: Request[];
    onPostRequest: () => void;
    lang: Language;
}

export const RequestsView = ({ requests, onPostRequest, lang }: RequestsViewProps) => {
    const t = TRANSLATIONS[lang];

    return (
        <div className="p-6 md:p-10 max-w-5xl mx-auto animate-fade-in">
            <div className="flex justify-between items-center mb-8">
                <h2 className="text-3xl font-bold text-gray-900 dark:text-white">Q&A Board</h2>
                <Button onClick={onPostRequest}>Post Request</Button>
            </div>

            <div className="space-y-4">
                {requests.map(req => (
                    <div key={req.id} className="bg-white dark:bg-[#111] p-6 rounded-2xl border border-gray-200 dark:border-white/5 hover:border-[#0052FF]/30 transition-all">
                        <div className="flex justify-between items-start">
                            <div>
                                <div className="flex items-center gap-2 mb-2">
                                    <span className="text-xs font-bold text-[#0052FF] bg-[#0052FF]/10 px-2 py-1 rounded">
                                        {req.subject}
                                    </span>
                                    <span className="text-xs text-gray-500">{req.requesterName}</span>
                                </div>
                                <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-2">{req.title}</h3>
                                <p className="text-gray-600 dark:text-gray-400 text-sm mb-4">{req.description}</p>
                            </div>
                            <div className="flex flex-col items-end gap-2">
                                <div className="flex items-center gap-1 text-[#FF8A00] font-bold bg-[#FF8A00]/10 px-3 py-1 rounded-full">
                                    <Zap size={16} fill="currentColor" /> {req.bounty}
                                </div>
                            </div>
                        </div>

                        <div className="flex items-center gap-4 mt-4 pt-4 border-t border-gray-100 dark:border-white/5">
                            <button className="flex items-center gap-2 text-sm text-gray-500 hover:text-[#0052FF]">
                                <MessageCircle size={16} /> {req.responses.length} Answers
                            </button>
                            <button className="flex items-center gap-2 text-sm text-gray-500 hover:text-[#0052FF]">
                                <Share2 size={16} /> Share
                            </button>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
};
