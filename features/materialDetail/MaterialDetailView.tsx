import { ArrowRight, Download, Network, Sparkles, Star, Zap } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { Button } from '../../components/Button';
import { downloadMaterial, getUserRating, incrementViewCount, rateMaterial } from '../../services/materialService';
import { Material, User } from '../../types';

interface MaterialDetailViewProps {
    material: Material;
    onClose: () => void;
    onShowStudyBuddy: () => void;
    onShowFlashcards: () => void;
    onShowConceptMap: () => void;
    currentUser: User | null;
}

export const MaterialDetailView = ({ material, onClose, onShowStudyBuddy, onShowFlashcards, onShowConceptMap, currentUser }: MaterialDetailViewProps) => {
    const [isDownloading, setIsDownloading] = useState(false);
    const [downloadError, setDownloadError] = useState<string | null>(null);
    const hasIncrementedView = useRef(false);

    const [userRating, setUserRating] = useState<number | null>(null);

    // Increment view count when material is opened (only once)
    useEffect(() => {
        // Prevent double counting in React Strict Mode
        if (!hasIncrementedView.current) {
            hasIncrementedView.current = true;
            incrementViewCount(material.id);
        }
    }, [material.id]);

    useEffect(() => {
        if (currentUser) {
            getUserRating(material.id, currentUser.id).then(setUserRating);
        }
    }, [currentUser, material.id]);

    const handleRate = async (rating: number) => {
        if (!currentUser) return;

        if (material.authorId === currentUser.id) {
            alert("You cannot rate your own material.");
            return;
        }

        setUserRating(rating);
        try {
            await rateMaterial(material.id, currentUser.id, rating);
        } catch (error) {
            console.error("Failed to rate", error);
            // Revert on error?
        }
    };

    const handleDownload = async () => {
        try {
            setIsDownloading(true);
            setDownloadError(null);
            await downloadMaterial(material);
        } catch (error) {
            console.error('Download failed:', error);
            setDownloadError('Failed to download file. Please try again.');
        } finally {
            setIsDownloading(false);
        }
    };

    return (
        <div className="fixed inset-0 z-50 bg-white dark:bg-[#050505] flex flex-col md:flex-row animate-slide-up overflow-hidden">
            {/* Material View Sidebar (Metadata) */}
            <div className="w-full md:w-96 border-r border-gray-200 dark:border-white/10 bg-gray-50 dark:bg-[#0A0A0A] p-6 flex flex-col h-full overflow-y-auto">
                <button onClick={onClose} className="mb-6 flex items-center text-gray-500 hover:text-gray-900 dark:hover:text-white">
                    <ArrowRight className="rotate-180 mr-2" size={20} /> Back
                </button>

                <div className="mb-6">
                    <div className="flex justify-between items-start mb-2">
                        <h1 className="text-2xl font-bold text-gray-900 dark:text-white leading-tight">{material.title}</h1>
                        <div className="flex flex-col items-end">
                            <div className="flex items-center gap-1">
                                {[1, 2, 3, 4, 5].map((star) => (
                                    <Star
                                        key={star}
                                        size={20}
                                        className={`cursor-pointer transition-colors ${(userRating || 0) >= star ? 'fill-yellow-400 text-yellow-400' : 'text-gray-300 dark:text-gray-600'
                                            } hover:fill-yellow-400 hover:text-yellow-400`}
                                        onClick={() => handleRate(star)}
                                    />
                                ))}
                            </div>
                            <span className="text-xs text-gray-500 mt-1">Rate this material</span>
                        </div>
                    </div>

                    <div className="flex flex-wrap gap-2 mb-4">
                        <span className="px-2 py-1 bg-[#0052FF]/10 text-[#0052FF] text-xs font-bold rounded">{material.subject}</span>
                        {material.tags.map(tag => (
                            <span key={tag} className="px-2 py-1 bg-gray-200 dark:bg-white/10 text-gray-600 dark:text-gray-300 text-xs rounded">{tag}</span>
                        ))}
                    </div>
                    <p className="text-sm text-gray-600 dark:text-gray-400 leading-relaxed">
                        {material.description}
                    </p>
                </div>

                <div className="space-y-3 mb-8">
                    {/* Download Button */}
                    <Button
                        className="w-full justify-between bg-primary-600 hover:bg-primary-700 text-white"
                        onClick={handleDownload}
                        disabled={isDownloading}
                    >
                        <span>{isDownloading ? 'Downloading...' : 'Download Material'}</span>
                        <div className="flex items-center gap-2">
                            {material.downloads !== undefined && (
                                <span className="text-xs bg-white/20 px-2 py-0.5 rounded-full">
                                    {material.downloads}
                                </span>
                            )}
                            <Download size={18} className={isDownloading ? 'animate-pulse' : ''} />
                        </div>
                    </Button>

                    {/* Error Message */}
                    {downloadError && (
                        <div className="text-sm text-red-500 bg-red-50 dark:bg-red-900/20 p-3 rounded-lg">
                            {downloadError}
                        </div>
                    )}

                    <Button className="w-full justify-between" onClick={onShowStudyBuddy}>
                        <span>Study Buddy AI</span> <Sparkles size={18} />
                    </Button>
                    <Button variant="secondary" className="w-full justify-between" onClick={onShowFlashcards}>
                        <span>Generate Flashcards</span> <Zap size={18} />
                    </Button>
                    <Button variant="outline" className="w-full justify-between" onClick={onShowConceptMap}>
                        <span>Concept Map</span> <Network size={18} />
                    </Button>
                </div>

                <div className="mt-auto pt-6 border-t border-gray-200 dark:border-white/10">
                    <div className="flex items-center gap-3 mb-4">
                        <div className="w-10 h-10 rounded-full bg-gray-200 dark:bg-gray-700 flex items-center justify-center font-bold">
                            {material.authorName.charAt(0)}
                        </div>
                        <div>
                            <div className="font-bold text-gray-900 dark:text-white">{material.authorName}</div>
                            <div className="text-xs text-gray-500">{material.authorUniversity}</div>
                        </div>
                    </div>

                    {currentUser && currentUser.id === material.authorId && (
                        <Button
                            variant="outline"
                            className="w-full text-red-500 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-900/10 border-red-200 dark:border-red-900/30"
                            onClick={async () => {
                                if (confirm("Are you sure you want to delete this material? This cannot be undone.")) {
                                    try {
                                        const { deleteMaterial } = await import('../../services/materialService');
                                        await deleteMaterial(material.id, currentUser.id);
                                        onClose();
                                    } catch (e) {
                                        alert("Failed to delete material");
                                    }
                                }
                            }}
                        >
                            Delete Material
                        </Button>
                    )}
                </div>
            </div>

            {/* Content Viewer (Mock) */}
            <div className="flex-1 bg-white dark:bg-[#111] p-8 md:p-16 overflow-y-auto flex justify-center">
                <div className="max-w-3xl w-full bg-white dark:bg-white text-black shadow-2xl min-h-[1000px] p-12 rounded-sm relative">
                    {/* Document Content */}
                    <div className="min-h-[600px]">
                        {material.downloadUrl ? (
                            <>
                                {['jpg', 'jpeg', 'png', 'gif'].includes(material.fileType.toLowerCase()) ? (
                                    <div className="flex justify-center">
                                        <img
                                            src={material.downloadUrl}
                                            alt={material.title}
                                            className="max-w-full h-auto rounded-lg shadow-md"
                                        />
                                    </div>
                                ) : material.fileType.toLowerCase() === 'pdf' ? (
                                    <iframe
                                        src={material.downloadUrl}
                                        className="w-full h-[800px] border-none rounded-lg shadow-sm"
                                        title={material.title}
                                    />
                                ) : (
                                    <div className="text-center py-20">
                                        <p className="text-xl text-gray-500 mb-4">Preview not available for this file type.</p>
                                        <p className="font-serif text-lg leading-loose whitespace-pre-wrap text-left bg-gray-50 p-6 rounded-lg">
                                            {material.content}
                                        </p>
                                    </div>
                                )}
                            </>
                        ) : (
                            <div>
                                <h2 className="text-3xl font-serif font-bold mb-6 border-b-2 border-black pb-4">{material.title}</h2>
                                <p className="font-serif text-lg leading-loose whitespace-pre-wrap">
                                    {material.content}
                                </p>
                            </div>
                        )}
                    </div>
                    <div className="h-64 bg-gray-100 rounded mb-6 flex items-center justify-center text-gray-400 font-serif italic">
                        [Diagram: Calculus Visualization]
                    </div>
                    <p className="font-serif text-lg leading-loose">
                        Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore et dolore magna aliqua.
                        Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat.
                    </p>
                </div>
            </div>
        </div>
    );
};
