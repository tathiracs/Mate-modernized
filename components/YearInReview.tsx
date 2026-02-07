

import { BookOpen, Download, Share2, Star, Users, X, Zap } from 'lucide-react';
import React from 'react';
import { Button } from './Button';

export interface YearReviewStats {
    totalKarma: number;
    studentsHelped: number;
    contributions: number;
    superpower: string;
    superpowerDescription: string;
}

interface Props {
    onClose: () => void;
    username: string;
    stats?: YearReviewStats;
}

export const YearInReview: React.FC<Props> = ({ onClose, username, stats }) => {
    // Default values if no stats provided
    const data = stats || {
        totalKarma: 0,
        studentsHelped: 0,
        contributions: 0,
        superpower: "The Scholar",
        superpowerDescription: "Your journey is just beginning."
    };

    const contentRef = React.useRef<HTMLDivElement>(null);
    const [isGeneratingPdf, setIsGeneratingPdf] = React.useState(false);

    const handleShare = async () => {
        const shareData = {
            title: 'My Match 2025 Year in Review',
            text: `I earned ${data.totalKarma} Karma and helped ${data.studentsHelped} students on Mate! My superpower is ${data.superpower}. Check it out!`,
            url: window.location.origin
        };

        if (navigator.share) {
            try {
                await navigator.share(shareData);
            } catch (err) {
                console.error('Error sharing:', err);
            }
        } else {
            navigator.clipboard.writeText(`${shareData.title}\n${shareData.text}\n${shareData.url}`);
            alert('Stats copied to clipboard!');
        }
    };

    const handleSavePDF = async () => {
        if (!contentRef.current) return;

        try {
            setIsGeneratingPdf(true);
            const { default: html2canvas } = await import('html2canvas');
            const { jsPDF } = await import('jspdf');

            // Create a canvas from the element
            const canvas = await html2canvas(contentRef.current, {
                scale: 2, // Higher quality
                backgroundColor: '#1a1a1a', // Match background
                logging: false,
                useCORS: true
            });

            const imgData = canvas.toDataURL('image/png');
            const pdf = new jsPDF({
                orientation: 'portrait',
                unit: 'mm',
                format: 'a4'
            });

            const imgWidth = 210; // A4 width in mm
            const imgHeight = (canvas.height * imgWidth) / canvas.width;

            pdf.addImage(imgData, 'PNG', 0, 0, imgWidth, imgHeight);
            pdf.save(`Mate_YearInReview_${username}.pdf`);

        } catch (error) {
            console.error("Error generating PDF:", error);
            alert("Failed to generate PDF");
        } finally {
            setIsGeneratingPdf(false);
        }
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 backdrop-blur-xl animate-fade-in p-4">
            <div ref={contentRef} className="relative w-full max-w-lg bg-gradient-to-br from-[#1a1a1a] to-[#000] border border-white/10 rounded-3xl overflow-hidden shadow-2xl flex flex-col max-h-[90vh]">
                {/* Confetti / Decor */}
                <div className="absolute top-0 left-0 w-full h-full overflow-hidden pointer-events-none">
                    <div className="absolute top-[-10%] right-[-10%] w-64 h-64 bg-[#0052FF] opacity-20 blur-[80px] rounded-full"></div>
                    <div className="absolute bottom-[-10%] left-[-10%] w-64 h-64 bg-[#00FF85] opacity-20 blur-[80px] rounded-full"></div>
                </div>

                <button onClick={onClose} className="absolute top-4 right-4 text-white/50 hover:text-white z-20" data-html2canvas-ignore>
                    <X size={24} />
                </button>

                <div className="p-8 flex-1 overflow-y-auto text-center relative z-10">
                    <div className="inline-block px-3 py-1 rounded-full bg-white/10 border border-white/20 text-xs font-bold text-white mb-6 uppercase tracking-widest">
                        2025-2026 Transcript
                    </div>

                    <h2 className="text-3xl font-bold text-white mb-2">Year in Review</h2>
                    <p className="text-white/60 mb-8">You've left a legacy, {username}.</p>

                    {/* Main Stats Card */}
                    <div className="bg-gradient-to-br from-[#0052FF] to-[#0040CC] rounded-2xl p-8 mb-6 text-white shadow-xl transform hover:scale-105 transition-transform duration-300">
                        <div className="flex justify-center mb-4">
                            <div className="bg-white/20 p-4 rounded-full backdrop-blur-sm">
                                <Zap size={40} fill="currentColor" />
                            </div>
                        </div>
                        <div className="text-5xl font-black mb-2">{data.totalKarma.toLocaleString()}</div>
                        <div className="text-lg font-medium text-white/80">Karma Points Earned</div>
                    </div>

                    <div className="grid grid-cols-2 gap-4 mb-8">
                        <div className="bg-white/5 border border-white/10 rounded-2xl p-4 flex flex-col items-center">
                            <Users className="text-[#00FF85] mb-2" size={24} />
                            <div className="text-2xl font-bold text-white">{data.studentsHelped}</div>
                            <div className="text-xs text-white/50">Students Helped</div>
                        </div>
                        <div className="bg-white/5 border border-white/10 rounded-2xl p-4 flex flex-col items-center">
                            <BookOpen className="text-[#FF8A00] mb-2" size={24} />
                            <div className="text-2xl font-bold text-white">{data.contributions}</div>
                            <div className="text-xs text-white/50">Contributions</div>
                        </div>
                    </div>

                    {/* Superpower */}
                    <div className="mb-8">
                        <h3 className="text-sm font-bold text-white/40 uppercase mb-4 tracking-wider">Your Superpower</h3>
                        <div className="border-2 border-[#FFD700] bg-[#FFD700]/10 rounded-xl p-6 relative">
                            <Star className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-1/2 text-[#FFD700] fill-[#FFD700]" size={32} />
                            <h4 className="text-2xl font-bold text-[#FFD700] mb-2">{data.superpower}</h4>
                            <p className="text-sm text-[#FFD700]/80">{data.superpowerDescription}</p>
                        </div>
                    </div>

                    <div className="flex gap-3" data-html2canvas-ignore>
                        <Button className="flex-1 bg-white text-black hover:bg-gray-200" onClick={handleShare}>
                            <Share2 size={18} className="mr-2" /> Share
                        </Button>
                        <Button
                            variant="outline"
                            className="flex-1 border-white/20 text-white hover:bg-white/10"
                            onClick={handleSavePDF}
                            disabled={isGeneratingPdf}
                        >
                            <Download size={18} className="mr-2" /> {isGeneratingPdf ? 'Saving...' : 'Save PDF'}
                        </Button>
                    </div>
                </div>
            </div>
        </div>
    );
};
