import { ArrowRight, Download, Flag, Network, Sparkles, Star, Zap } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { Button } from '../../components/Button';
import { useData } from '../../contexts/DataContext';
import { ReportModal } from '../../components/ReportModal';
import { downloadMaterial, getUserRating, incrementViewCount, rateMaterial } from '../../services/materialService';
import { Material, User } from '../../types';

interface MaterialDetailViewProps {
    material: Material;
    onClose: () => void;
    onShowStudyBuddy: () => void;
    onShowFlashcards: () => void;
    onShowConceptMap: () => void;
    currentUser: User | null;
    onDownloadComplete?: () => void | Promise<void>;
}

export const MaterialDetailView = ({ material, onClose, onShowStudyBuddy, onShowFlashcards, onShowConceptMap, currentUser, onDownloadComplete }: MaterialDetailViewProps) => {
    const { refreshMaterials } = useData();
    const [isDownloading, setIsDownloading] = useState(false);
    const [downloadError, setDownloadError] = useState<string | null>(null);
    const [isLoadingPreview, setIsLoadingPreview] = useState(true);
    const [isReportModalOpen, setIsReportModalOpen] = useState(false);
    const hasIncrementedView = useRef(false);

    const [userRating, setUserRating] = useState<number | null>(null);
    const [hoverRating, setHoverRating] = useState<number>(0);

    // Increment view count when material is opened (only once)
    useEffect(() => {
        // Prevent double counting in React Strict Mode
        if (!hasIncrementedView.current) {
            hasIncrementedView.current = true;
            void incrementViewCount(material.id).catch(console.error);
        }
    }, [material.id]);

    useEffect(() => {
        if (currentUser) {
            getUserRating(material.id, currentUser.id).then(setUserRating).catch(console.error);
        }
    }, [currentUser, material.id]);

    const handleRate = async (rating: number) => {
        if (!currentUser) return;

        if (material.authorId === currentUser.id) {
            alert("You cannot rate your own material.");
            return;
        }

        const previousRating = userRating;
        setUserRating(rating);
        try {
            await rateMaterial(material.id, currentUser.id, rating);
            await onDownloadComplete?.();
        } catch (error) {
            console.error("Failed to rate", error);
            setUserRating(previousRating);
        }
    };

    const handleDownload = async () => {
        try {
            setIsDownloading(true);
            setDownloadError(null);
            await downloadMaterial(material);
            // Trigger callback to refresh material data in parent
            await onDownloadComplete?.();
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
                            <div
                                className="flex items-center gap-1"
                                onMouseLeave={() => setHoverRating(0)}
                            >
                                {[1, 2, 3, 4, 5].map((star) => (
                                    <Star
                                        key={star}
                                        size={20}
                                        className={`cursor-pointer transition-all ${star <= (hoverRating || userRating || 0)
                                            ? 'fill-yellow-400 text-yellow-400'
                                            : 'text-gray-300 dark:text-gray-600'
                                            }`}
                                        onMouseEnter={() => setHoverRating(star)}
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
                        <span>Mate Study Buddy</span> <Sparkles size={18} />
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
                                        await refreshMaterials();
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

                    <Button
                        variant="ghost"
                        className="w-full mt-2 text-gray-400 hover:text-red-500 justify-center gap-2"
                        onClick={() => setIsReportModalOpen(true)}
                    >
                        <Flag size={16} /> Report
                    </Button>
                </div>
            </div>

            {/* Document Viewer */}
            <div className="flex-1 bg-gray-100 dark:bg-black/50 relative overflow-hidden flex items-center justify-center group">
                {/* Buffer Icon / Loading State */}
                {isLoadingPreview && (
                    <div className="absolute inset-0 flex flex-col items-center justify-center bg-gray-100 dark:bg-[#111] z-10">
                        <div className="w-12 h-12 border-4 border-[#0052FF] border-t-transparent rounded-full animate-spin mb-4"></div>
                        <p className="text-gray-500 animate-pulse">Loading Preview...</p>
                    </div>
                )}

                {material.fileType === 'pdf' ? (
                    <iframe
                        src={`${material.downloadUrl}#toolbar=0`}
                        className="w-full h-full"
                        title={material.title}
                        onLoad={() => setIsLoadingPreview(false)}
                    />
                ) : ['jpg', 'jpeg', 'png', 'webp'].includes(material.fileType) ? (
                    <img
                        src={material.downloadUrl}
                        alt={material.title}
                        className="max-w-full max-h-full object-contain p-4 transition-opacity duration-300"
                        onLoad={() => setIsLoadingPreview(false)}
                        style={{ opacity: isLoadingPreview ? 0 : 1 }}
                    />
                ) : ['doc', 'docx', 'ppt', 'pptx'].includes(material.fileType) ? (
                    <iframe
                        src={`https://docs.google.com/gview?url=${encodeURIComponent(material.downloadUrl)}&embedded=true`}
                        className="w-full h-full"
                        title={material.title}
                        onLoad={() => setIsLoadingPreview(false)}
                    />
                ) : material.fileType === 'txt' ? (
                    // Note: Text files render instantly usually, but we can turn off loading immediately
                    <div className="w-full h-full p-8 overflow-y-auto bg-white dark:bg-[#111] text-gray-800 dark:text-gray-200 font-mono text-sm whitespace-pre-wrap"
                        ref={() => setIsLoadingPreview(false)} >
                        {material.content === "AI Analysis pending..." ? "Loading text content..." : material.extractedContent || material.content}
                    </div>
                ) : (
                    <div className="text-center p-8">
                        <Download size={64} className="mx-auto text-gray-400 mb-4" />
                        <p className="text-gray-500 mb-4">Preview not available for this file type.</p>
                        <Button onClick={handleDownload}>
                            <Download size={16} className="mr-2" /> Download to View
                        </Button>
                    </div>
                )}
            </div>

            {isReportModalOpen && currentUser && (
                <ReportModal
                    targetId={material.id}
                    targetType="material"
                    targetContent={material.title}
                    reportedAuthorId={material.authorId}
                    reportedAuthorName={material.authorName}
                    currentUser={currentUser}
                    onClose={() => setIsReportModalOpen(false)}
                />
            )}
        </div>
    );
};
