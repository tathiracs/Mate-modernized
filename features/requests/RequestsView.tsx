import { MessageCircle, Zap } from 'lucide-react';
import { useState } from 'react';
import { AnswerPostModal } from '../../components/AnswerPostModal';
import { Button } from '../../components/Button';
import { Language, TRANSLATIONS } from '../../constants/translations';
import { postAnswer } from '../../services/questionService';
import { Question, User } from '../../types';
import { QuestionDetailView } from './QuestionDetailView';

interface RequestsViewProps {
    requests: Question[];
    onPostRequest: () => void;
    onRefresh: () => Promise<void>;
    lang: Language;
    currentUser: User;
}

export const RequestsView = ({ requests, onPostRequest, onRefresh, lang, currentUser }: RequestsViewProps) => {
    const t = TRANSLATIONS[lang];
    const [selectedQuestion, setSelectedQuestion] = useState<Question | null>(null);
    const [showAnswerModal, setShowAnswerModal] = useState(false);
    const [viewingQuestion, setViewingQuestion] = useState<Question | null>(null);
    const [refreshTrigger, setRefreshTrigger] = useState(0);

    const handleAnswerClick = (question: Question, e?: React.MouseEvent) => {
        e?.stopPropagation();
        setSelectedQuestion(question);
        setShowAnswerModal(true);
    };

    const handleAnswerSubmit = async (content: string, type: 'text' | 'link') => {
        if (!selectedQuestion) return;

        try {
            await postAnswer(selectedQuestion.id, content, currentUser);
            await onRefresh();
            setShowAnswerModal(false);
            setSelectedQuestion(null);
            // Trigger refresh of answers in QuestionDetailView
            setRefreshTrigger(prev => prev + 1);
        } catch (error) {
            console.error('Error posting answer:', error);
            throw error;
        }
    };


    // If viewing a question detail, show that view
    if (viewingQuestion) {
        return (
            <>
                <QuestionDetailView
                    question={requests.find(q => q.id === viewingQuestion.id) || viewingQuestion}
                    onBack={() => { setViewingQuestion(null); void onRefresh().catch(console.error); }}
                    onRefresh={onRefresh}
                    onPostAnswer={() => handleAnswerClick(viewingQuestion)}
                    currentUser={currentUser}
                    refreshTrigger={refreshTrigger}
                />

                {/* Answer Post Modal */}
                {showAnswerModal && selectedQuestion && (
                    <AnswerPostModal
                        onClose={() => setShowAnswerModal(false)}
                        onSubmit={handleAnswerSubmit}
                        questionTitle={selectedQuestion.title}
                        currentUser={currentUser}
                    />
                )}
            </>
        );
    }


    return (
        <div className="p-6 md:p-10 max-w-5xl mx-auto animate-fade-in pb-20">
            <div className="flex flex-col md:flex-row justify-between items-end mb-10 gap-4">
                <div>
                    <h2 className="text-4xl font-bold text-gray-900 dark:text-white mb-2">Q&A Board</h2>
                    <p className="text-gray-500 dark:text-gray-400 text-lg">Earn Spark Points by helping others solving their doubts.</p>
                </div>
                <Button onClick={onPostRequest} size="lg" className="shadow-lg shadow-blue-500/20">
                    <span className="mr-2 text-xl">+</span> Post Request
                </Button>
            </div>

            <div className="space-y-4">
                {requests.map(req => (
                    <div
                        key={req.id}
                        onClick={() => setViewingQuestion(req)}
                        className="bg-white dark:bg-[#111] p-6 rounded-2xl border border-gray-200 dark:border-white/5 hover:border-[#0052FF]/50 transition-all hover:shadow-lg group relative overflow-hidden cursor-pointer"
                    >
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
                                        Posted by {req.authorName}
                                    </span>
                                    {req.answerCount > 0 && (
                                        <span className="text-xs font-bold text-[#00FF85] bg-[#00FF85]/10 px-2 py-0.5 rounded flex items-center gap-1">
                                            <MessageCircle size={12} /> {req.answerCount} Answers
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
                            <button
                                onClick={(e) => {
                                    e.stopPropagation();
                                    setViewingQuestion(req);
                                }}
                                className="text-sm font-medium text-[#0052FF] hover:text-[#0052FF]/80 transition-colors"
                            >
                                See More →
                            </button>
                            <span className="text-xs text-gray-400 font-medium">2 hours ago</span>
                        </div>
                    </div>
                ))}
            </div>

            {/* Answer Post Modal */}
            {showAnswerModal && selectedQuestion && (
                <AnswerPostModal
                    onClose={() => setShowAnswerModal(false)}
                    onSubmit={handleAnswerSubmit}
                    questionTitle={selectedQuestion.title}
                    currentUser={currentUser}
                />
            )}
        </div>
    );
};
