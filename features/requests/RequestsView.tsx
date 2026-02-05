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
        <div className="p-6 md:p-10 max-w-5xl mx-auto animate-fade-in pb-20">
            <div className="flex flex-col md:flex-row justify-between items-end mb-10 gap-4">
                <div>
                    <h2 className="text-4xl font-bold text-gray-900 dark:text-white mb-2">Q&A Board</h2>
                    <p className="text-gray-500 dark:text-gray-400 text-lg">Earn Karma by helping others solving their doubts.</p>
                </div>
                <Button onClick={onPostRequest} size="lg" className="shadow-lg shadow-blue-500/20">
                    <span className="mr-2 text-xl">+</span> Post Request
                </Button>
            </div>

            <div className="space-y-4">
                {requests.map(req => (
                    <div key={req.id} className="bg-white dark:bg-[#111] p-6 rounded-2xl border border-gray-200 dark:border-white/5 hover:border-[#0052FF]/50 transition-all hover:shadow-lg group relative overflow-hidden">
                        {/* Status Indicator (Mock logic for now, assuming open) */}
                        <div className="absolute top-0 right-0 w-2 h-full bg-gray-100 dark:bg-white/5 group-hover:bg-[#0052FF] transition-colors"></div>

                        <div className="flex flex-col md:flex-row justify-between items-start gap-4 mb-4">
                            <div className="flex-1">
                                <div className="flex flex-wrap items-center gap-2 mb-3">
                                    <span className="text-xs font-bold text-[#0052FF] bg-[#0052FF]/10 px-2.5 py-1 rounded-lg border border-[#0052FF]/20">
                                        {req.subject}
                                    </span>
                                    <span className="text-xs font-medium text-gray-500 flex items-center gap-1">
                                        <div className="w-1.5 h-1.5 rounded-full bg-gray-300"></div>
                                        Posted by {req.requesterName}
                                    </span>
                                    {req.responses.length > 0 && (
                                        <span className="text-xs font-bold text-[#00FF85] bg-[#00FF85]/10 px-2 py-0.5 rounded flex items-center gap-1">
                                            <MessageCircle size={12} /> {req.responses.length} Answers
                                        </span>
                                    )}
                                </div>
                                <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-2 group-hover:text-[#0052FF] transition-colors leading-tight">
                                    {req.title}
                                </h3>
                                <p className="text-gray-600 dark:text-gray-400 text-sm leading-relaxed line-clamp-2">
                                    {req.description}
                                </p>
                            </div>

                            {/* Bounty Card */}
                            <div className="flex items-center gap-2 bg-[#FF8A00]/5 border border-[#FF8A00]/20 px-4 py-3 rounded-xl min-w-max">
                                <div className="p-2 bg-[#FF8A00]/10 rounded-lg text-[#FF8A00]">
                                    <Zap size={20} fill="currentColor" />
                                </div>
                                <div>
                                    <div className="text-lg font-black text-[#FF8A00] leading-none">{req.bounty}</div>
                                    <div className="text-[10px] font-bold text-gray-500 uppercase tracking-wide">Bounty</div>
                                </div>
                            </div>
                        </div>

                        <div className="flex items-center justify-between mt-6 pt-4 border-t border-gray-100 dark:border-white/5">
                            <div className="flex gap-4">
                                <button className="flex items-center gap-2 text-sm font-medium text-gray-500 hover:text-[#0052FF] transition-colors">
                                    <MessageCircle size={18} />
                                    <span>Answer</span>
                                </button>
                                <button className="flex items-center gap-2 text-sm font-medium text-gray-500 hover:text-[#0052FF] transition-colors">
                                    <Share2 size={18} />
                                    <span>Share</span>
                                </button>
                            </div>
                            <span className="text-xs text-gray-400 font-medium">2 hours ago</span>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
};
