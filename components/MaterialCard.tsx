
import { Bookmark, Download, Eye, Flag, Heart, Share2, Star } from 'lucide-react';
import React, { useState } from 'react';
import { useShare } from '../hooks/useShare';
import { Material, User } from '../types';
import { ReportModal } from './ReportModal';

interface MaterialCardProps {
    material: Material;
    isSaved: boolean;
    isUpvoted: boolean;
    onClick: (material: Material) => void;
    onUpvote: (id: string, e: React.MouseEvent) => void;
    onSave: (id: string, e: React.MouseEvent) => void;
    currentUser: User | null;
}

export const MaterialCard = React.memo(({ material, isSaved, isUpvoted, onClick, onUpvote, onSave, currentUser }: MaterialCardProps) => {
    const { handleShare } = useShare();
    const [isReportModalOpen, setIsReportModalOpen] = useState(false);

    // Use material data directly for display
    const avgRating = material.rating || 0;
    const ratingCount = material.ratingCount || 0;

    return (
        <>
            <div
                onClick={() => onClick(material)}
                className="bg-surface-light dark:bg-surface-dark rounded-2xl border border-gray-200 dark:border-white/5 p-5 cursor-pointer group hover-lift transition-smooth hover:border-primary-600/30 dark:hover:border-primary-600/30 relative overflow-hidden"
            >
                {/* Hover Gradient Background */}
                <div className="absolute inset-0 bg-gradient-to-br from-primary-600/0 to-secondary-500/0 group-hover:from-primary-600/5 group-hover:to-secondary-500/5 transition-all duration-500 pointer-events-none"></div>

                <div className="relative z-10">
                    {/* Header */}
                    <div className="flex items-start justify-between mb-3">
                        <div className="flex-1">
                            <h3 className="font-bold text-lg text-gray-900 dark:text-white mb-2 line-clamp-2 group-hover:text-primary-600 transition-colors">
                                {material.title}
                            </h3>
                            <div className="flex flex-wrap gap-2">
                                <span className="px-2 py-1 bg-primary-600/10 text-primary-600 text-xs font-bold rounded-lg">
                                    {material.subject}
                                </span>
                                {material.tags.slice(0, 2).map(tag => (
                                    <span key={tag} className="px-2 py-1 bg-gray-100 dark:bg-white/5 text-gray-600 dark:text-gray-300 text-xs rounded-lg">
                                        {tag}
                                    </span>
                                ))}
                                {material.tags.length > 2 && (
                                    <span className="px-2 py-1 bg-gray-100 dark:bg-white/5 text-gray-500 text-xs rounded-lg">
                                        +{material.tags.length - 2}
                                    </span>
                                )}
                            </div>
                        </div>

                        {/* Save Button */}
                        <button
                            onClick={(e) => onSave(material.id, e)}
                            className={`p-2 rounded-lg transition-all hover:scale-110 ${isSaved
                                ? 'bg-gold/10 text-gold'
                                : 'hover:bg-gray-100 dark:hover:bg-white/10 text-gray-400'
                                }`}
                            aria-label={isSaved ? 'Unsave' : 'Save'}
                        >
                            <Bookmark size={18} fill={isSaved ? 'currentColor' : 'none'} />
                        </button>
                    </div>

                    {/* Description */}
                    <p className="text-sm text-gray-600 dark:text-gray-400 mb-4 line-clamp-2">
                        {material.description}
                    </p>

                    {/* Author */}
                    <div className="flex items-center gap-2 mb-4 pb-4 border-b border-gray-100 dark:border-white/5">
                        <div className="w-8 h-8 rounded-full bg-[#0052FF] flex items-center justify-center text-white text-sm font-bold shadow-md">
                            {material.authorName.charAt(0)}
                        </div>
                        <div className="flex-1 min-w-0">
                            <div className="font-medium text-sm text-gray-900 dark:text-white truncate">
                                {material.authorName}
                            </div>
                            <div className="text-xs text-gray-500 truncate">
                                {material.authorUniversity}
                            </div>
                        </div>
                    </div>

                    {/* Stats and Actions */}
                    <div className="flex items-center justify-between mt-4 border-t border-gray-100 dark:border-white/5 pt-4">
                        <div className="flex items-center gap-4 text-sm text-gray-500">
                            <div className="flex items-center gap-1">
                                <div className="flex">
                                    {[1, 2, 3, 4, 5].map((star) => (
                                        <Star
                                            key={star}
                                            size={14}
                                            className={`${Math.round(avgRating) >= star ? 'fill-yellow-400 text-yellow-400' : 'text-gray-300 dark:text-gray-600'
                                                }`}
                                        />
                                    ))}
                                </div>
                                <span className="text-xs ml-1">({ratingCount})</span>
                            </div>
                            <div className="flex items-center gap-1 tooltip" data-tooltip="Views">
                                <Eye size={16} />
                                <span>{material.views}</span>
                            </div>
                            <div className="flex items-center gap-1 tooltip" data-tooltip="Downloads">
                                <Download size={16} />
                                <span>{material.downloads}</span>
                            </div>
                        </div>

                        <div className="flex items-center gap-2">
                            {/* Report Button */}
                            <button
                                onClick={(e) => {
                                    e.stopPropagation();
                                    setIsReportModalOpen(true);
                                }}
                                className="p-2 hover:bg-red-50 dark:hover:bg-red-900/10 rounded-lg text-gray-400 hover:text-red-500 transition-all hover:scale-110 tooltip"
                                data-tooltip="Report"
                            >
                                <Flag size={18} />
                            </button>

                            {/* Share Button */}
                            <button
                                onClick={(e) => {
                                    e.stopPropagation();
                                    handleShare(material.title, material.description, `${window.location.origin}/material/${material.id}`);
                                }}
                                className="p-2 hover:bg-gray-100 dark:hover:bg-white/10 rounded-lg text-gray-400 hover:text-primary-600 transition-all hover:scale-110 tooltip"
                                data-tooltip="Share"
                                aria-label="Share"
                            >
                                <Share2 size={18} />
                            </button>

                            {/* Upvote Button */}
                            {/* Like Button */}
                            <button
                                onClick={(e) => onUpvote(material.id, e)}
                                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg font-medium transition-all hover:scale-105 ${isUpvoted
                                    ? 'bg-red-500/10 text-red-500 hover:bg-red-500/20'
                                    : 'bg-gray-100 dark:bg-white/5 text-gray-600 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-white/10 hover:text-red-500'
                                    }`}
                                aria-label={isUpvoted ? 'Unlike' : 'Like'}
                            >
                                <Heart size={16} className={isUpvoted ? 'fill-current' : ''} />
                                <span className="text-sm">{material.upvotes}</span>
                            </button>
                        </div>
                    </div>

                    {/* Hover Indicator */}
                    <div className="absolute bottom-0 left-0 right-0 h-1 bg-gradient-to-r from-primary-600 to-secondary-500 transform scale-x-0 group-hover:scale-x-100 transition-transform duration-300 origin-left rounded-b-2xl"></div>
                </div>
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
        </>
    );
});

MaterialCard.displayName = 'MaterialCard';
