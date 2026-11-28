import { ArrowLeft, ArrowUp, CheckCircle, Flag, MessageCircle, Share2, Zap } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Button } from '../../components/Button';
import { ReportModal } from '../../components/ReportModal';
import { useShare } from '../../hooks/useShare';
import { getAnswers, incrementQuestionViews, markAnswerAsAccepted, upvoteAnswer } from '../../services/questionService';
import { Answer, Question, User } from '../../types';

interface QuestionDetailViewProps {
    question: Question;
    onBack: () => void;
    onPostAnswer: () => void;
    currentUser: User;
    refreshTrigger?: number;
    onRefresh: () => Promise<void>;
}

export const QuestionDetailView = ({ question, onBack, onPostAnswer, currentUser, refreshTrigger, onRefresh }: QuestionDetailViewProps) => {
    const { handleShare } = useShare();
    const [answers, setAnswers] = useState<Answer[]>([]);
    const [actionError, setActionError] = useState<string | null>(null);
    const [pendingAnswer, setPendingAnswer] = useState<string | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [reportTarget, setReportTarget] = useState<{ id: string; type: 'question' | 'answer'; content: string; authorId: string; authorName: string } | null>(null);

    useEffect(() => {
        void incrementQuestionViews(question.id).catch(console.error);
    }, [question.id]);

    const handleAnswerAction = async (answerId: string, action: 'upvote' | 'accept') => {
        if (pendingAnswer) return;
        setPendingAnswer(answerId);
        setActionError(null);
        try {
            if (action === 'accept') await markAnswerAsAccepted(question.id, answerId);
            else await upvoteAnswer(question.id, answerId);
            setAnswers(await getAnswers(question.id));
            await onRefresh();
        } catch (err) {
            setActionError(err instanceof Error ? err.message : 'Failed to update answer.');
        } finally { setPendingAnswer(null); }
    };

    useEffect(() => {
        const loadAnswers = async () => {
            setIsLoading(true);
            try {
                const fetchedAnswers = await getAnswers(question.id);
                setAnswers(fetchedAnswers);
            } catch (error) {
                console.error('Error loading answers:', error);
            } finally {
                setIsLoading(false);
            }
        };

        loadAnswers();
    }, [question.id, refreshTrigger]);

    return (
        <div className="p-6 md:p-10 max-w-4xl mx-auto animate-fade-in pb-20">
            {/* Back Button */}
            <button
                onClick={onBack}
                className="flex items-center gap-2 text-gray-600 dark:text-gray-400 hover:text-[#0052FF] transition-colors mb-6"
            >
                <ArrowLeft size={20} />
                <span className="font-medium">Back to Q&A Board</span>
            </button>

            {/* Question Card */}
            <div className="bg-white dark:bg-[#111] rounded-2xl border border-gray-200 dark:border-white/5 p-8 mb-6 relative group">
                {/* Header */}
                <div className="flex items-start justify-between mb-6">
                    <div className="flex-1">
                        <div className="flex items-center gap-2 mb-3">
                            <span className="text-xs font-bold text-[#0052FF] bg-[#0052FF]/10 px-2.5 py-1 rounded-lg border border-[#0052FF]/20">
                                {question.subject}
                            </span>
                            <span className={`text-xs font-bold px-2.5 py-1 rounded-lg ${question.status === 'fulfilled'
                                ? 'text-[#00FF85] bg-[#00FF85]/10 border border-[#00FF85]/20'
                                : 'text-gray-500 bg-gray-100 dark:bg-white/5 border border-gray-200 dark:border-white/10'
                                }`}>
                                {question.status === 'fulfilled' ? '✓ Solved' : 'Open'}
                            </span>
                        </div>
                        <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-4">
                            {question.title}
                        </h1>
                        <p className="text-gray-700 dark:text-gray-300 leading-relaxed whitespace-pre-wrap">
                            {question.description}
                        </p>
                    </div>

                    {/* Bounty */}
                    <div className="ml-6 flex items-center gap-2 bg-[#FF8A00]/5 border border-[#FF8A00]/20 px-4 py-3 rounded-xl min-w-max">
                        <div className="p-2 bg-[#FF8A00]/10 rounded-lg text-[#FF8A00]">
                            <Zap size={20} fill="currentColor" />
                        </div>
                        <div>
                            <div className="text-lg font-black text-[#FF8A00] leading-none">{question.bounty}</div>
                            <div className="text-[10px] font-bold text-gray-500 uppercase tracking-wide">Bounty</div>
                        </div>
                    </div>
                </div>

                {/* Meta Info */}
                <div className="flex items-center justify-between pt-4 border-t border-gray-100 dark:border-white/5">
                    <div className="flex items-center gap-4 text-sm text-gray-500">
                        <span>Asked by <span className="font-bold text-gray-900 dark:text-white">{question.authorName}</span></span>
                        <span>•</span>
                        <span>{question.authorUniversity}</span>
                        <span>•</span>
                        <span>{question.views} views</span>
                    </div>
                    <div className="flex gap-2">
                        {currentUser.id === question.authorId && (
                            <Button
                                variant="outline"
                                size="sm"
                                className="text-red-500 hover:text-red-600 border-red-200 hover:bg-red-50 dark:border-red-900/30 dark:hover:bg-red-900/10"
                                onClick={async () => {
                                    if (confirm("Delete this question?")) {
                                        try {
                                            const { deleteQuestion } = await import('../../services/questionService');
                                            await deleteQuestion(question.id, currentUser.id);
                                            onBack();
                                        } catch (e) {
                                            alert("Failed to delete question");
                                        }
                                    }
                                }}
                            >
                                Delete
                            </Button>
                        )}
                        <Button variant="ghost" size="sm" onClick={() => handleShare(question.title, question.description, `${window.location.origin}/request/${question.id}`)}>
                            <Share2 size={16} className="mr-2" /> Share
                        </Button>
                        <Button onClick={onPostAnswer} size="sm">
                            <MessageCircle size={16} className="mr-2" />
                            Post Answer
                        </Button>
                        <Button
                            variant="ghost"
                            size="sm"
                            className="text-gray-400 hover:text-red-500"
                            onClick={() => setReportTarget({
                                id: question.id,
                                type: 'question',
                                content: question.title,
                                authorId: question.authorId,
                                authorName: question.authorName
                            })}
                        >
                            <Flag size={16} />
                        </Button>
                    </div>
                </div>
            </div>

            {actionError && <p role="alert" className="text-red-500 mb-4">{actionError}</p>}
            {/* Answers Section */}
            <div className="mb-4">
                <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-1">
                    {answers.length} {answers.length === 1 ? 'Answer' : 'Answers'}
                </h2>
                <p className="text-gray-500 text-sm">Sorted by votes</p>
            </div>

            {/* Loading State */}
            {
                isLoading && (
                    <div className="text-center py-12">
                        <div className="inline-block animate-spin rounded-full h-8 w-8 border-4 border-gray-200 border-t-[#0052FF]"></div>
                        <p className="text-gray-500 mt-4">Loading answers...</p>
                    </div>
                )
            }

            {/* Answers List */}
            {
                !isLoading && (
                    <div className="space-y-4">
                        {answers.length === 0 ? (
                            <div className="bg-white dark:bg-[#111] rounded-2xl border border-dashed border-gray-200 dark:border-white/10 p-12 text-center">
                                <MessageCircle size={48} className="mx-auto mb-4 text-gray-300 dark:text-gray-700" />
                                <p className="text-gray-500 mb-4">No answers yet. Be the first to help!</p>
                                <Button onClick={onPostAnswer}>Post the First Answer</Button>
                            </div>
                        ) : (
                            answers.map((answer) => (
                                <div
                                    key={answer.id}
                                    className={`bg-white dark:bg-[#111] rounded-2xl border p-6 transition-all relative group ${answer.isAccepted
                                        ? 'border-[#00FF85] bg-[#00FF85]/5'
                                        : 'border-gray-200 dark:border-white/5 hover:border-[#0052FF]/30'
                                        }`}
                                >
                                    {/* Answer Header */}
                                    <div className="flex items-start gap-4">
                                        {/* Upvote Section */}
                                        <div className="flex flex-col items-center gap-2">
                                            <button aria-label="Upvote answer" disabled={!!pendingAnswer} onClick={() => void handleAnswerAction(answer.id, 'upvote')} className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-white/5 transition-colors text-gray-400 hover:text-[#0052FF]">
                                                <ArrowUp size={20} />
                                            </button>
                                            <span className="text-lg font-bold text-gray-900 dark:text-white">
                                                {answer.upvotes}
                                            </span>
                                            {answer.isAccepted && (
                                                <div className="p-2 bg-[#00FF85]/10 rounded-lg text-[#00FF85]" title="Accepted Answer">
                                                    <CheckCircle size={20} fill="currentColor" />
                                                </div>
                                            )}
                                        </div>

                                        {/* Answer Content */}
                                        <div className="flex-1 pr-6">
                                            {answer.isAccepted && (
                                                <div className="flex items-center gap-2 mb-3">
                                                    <CheckCircle size={16} className="text-[#00FF85]" fill="currentColor" />
                                                    <span className="text-sm font-bold text-[#00FF85]">Accepted Answer</span>
                                                </div>
                                            )}
                                            <p className="text-gray-700 dark:text-gray-300 leading-relaxed whitespace-pre-wrap mb-4">
                                                {answer.content}
                                            </p>

                                            {/* Answer Meta */}
                                            <div className="flex items-center justify-between mt-4">
                                                <div className="flex items-center gap-3 text-sm text-gray-500">
                                                    <span>Answered by <span className="font-bold text-gray-900 dark:text-white">{answer.authorName}</span></span>
                                                    <span>•</span>
                                                    <span className={`px-2 py-0.5 rounded text-xs font-bold ${answer.authorRole === 'verified_student'
                                                        ? 'bg-blue-100 dark:bg-blue-900/20 text-blue-600 dark:text-blue-400'
                                                        : answer.authorRole === 'moderator'
                                                            ? 'bg-purple-100 dark:bg-purple-900/20 text-purple-600 dark:text-purple-400'
                                                            : 'bg-gray-100 dark:bg-white/5 text-gray-600 dark:text-gray-400'
                                                        }`}>
                                                        {answer.authorRole === 'verified_student' ? 'Verified' : answer.authorRole === 'moderator' ? 'Moderator' : 'Student'}
                                                    </span>
                                                </div>
                                                <div className="flex items-center gap-2">
                                                    <button
                                                        onClick={() => setReportTarget({
                                                            id: answer.id,
                                                            type: 'answer',
                                                            content: answer.content,
                                                            authorId: answer.authorId,
                                                            authorName: answer.authorName
                                                        })}
                                                        className="text-xs text-gray-400 hover:text-red-500 font-medium px-2 py-1 rounded hover:bg-red-50 dark:hover:bg-red-900/10 transition-colors flex items-center gap-1"
                                                        title="Report Answer"
                                                    >
                                                        <Flag size={12} /> Report
                                                    </button>

                                                    {currentUser.id === question.authorId && !answer.isAccepted && question.status === 'open' && (
                                                        <button disabled={!!pendingAnswer} onClick={() => void handleAnswerAction(answer.id, 'accept')} className="text-xs text-green-600 font-bold px-2 py-1">Accept answer</button>
                                                    )}
                                                    {currentUser.id === answer.authorId && (
                                                        <button
                                                            onClick={async () => {
                                                                if (confirm("Delete your answer?")) {
                                                                    try {
                                                                        const { deleteAnswer } = await import('../../services/questionService');
                                                                        await deleteAnswer(question.id, answer.id, currentUser.id);
                                                                        await onRefresh();
                                                                        setAnswers(prev => prev.filter(a => a.id !== answer.id));
                                                                    } catch (e) {
                                                                        alert("Failed to delete answer");
                                                                    }
                                                                }
                                                            }}
                                                            className="text-xs text-red-500 hover:text-red-700 font-medium px-2 py-1 rounded hover:bg-red-50 dark:hover:bg-red-900/10 transition-colors"
                                                        >
                                                            Delete
                                                        </button>
                                                    )}
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            ))
                        )}
                    </div>
                )
            }

            {/* Report Modal */}
            {reportTarget && (
                <ReportModal
                    targetId={reportTarget.id}
                    targetType={reportTarget.type}
                    targetContent={reportTarget.content}
                    reportedAuthorId={reportTarget.authorId}
                    reportedAuthorName={reportTarget.authorName}
                    currentUser={currentUser}
                    onClose={() => setReportTarget(null)}
                />
            )}
        </div >
    );
};
