import { ArrowUp, Bookmark, Download, Eye, Share2 } from 'lucide-react';
import React from 'react';
import { Material } from '../types';

interface MaterialCardProps {
    material: Material;
    isSaved: boolean;
    isUpvoted: boolean;
    onClick: (material: Material) => void;
    onUpvote: (id: string, e: React.MouseEvent) => void;
    onSave: (id: string, e: React.MouseEvent) => void;
}

export const MaterialCard = React.memo(({ material, isSaved, isUpvoted, onClick, onUpvote, onSave }: MaterialCardProps) => {
    return (
        <div
            onClick={() => onClick(material)}
            className="bg-white dark:bg-[#111] rounded-2xl border border-gray-200 dark:border-white/5 p-5 cursor-pointer group hover-lift transition-smooth hover:border-[#0052FF]/30 dark:hover:border-[#0052FF]/30 relative overflow-hidden"
        >
            {/* Hover Gradient Background */}
            <div className="absolute inset-0 bg-gradient-to-br from-[#0052FF]/0 to-[#00FF85]/0 group-hover:from-[#0052FF]/5 group-hover:to-[#00FF85]/5 transition-all duration-500 pointer-events-none"></div>

            <div className="relative z-10">
                {/* Header */}
                <div className="flex items-start justify-between mb-3">
                    <div className="flex-1">
                        <h3 className="font-bold text-lg text-gray-900 dark:text-white mb-2 line-clamp-2 group-hover:text-[#0052FF] transition-colors">
                            {material.title}
                        </h3>
                        <div className="flex flex-wrap gap-2">
                            <span className="px-2 py-1 bg-[#0052FF]/10 text-[#0052FF] text-xs font-bold rounded-lg">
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
                                ? 'bg-[#FF8A00]/10 text-[#FF8A00]'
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
                    <div className="w-8 h-8 rounded-full bg-gradient-to-br from-[#0052FF] to-[#00FF85] flex items-center justify-center text-white text-sm font-bold">
                        {material.author.name.charAt(0)}
                    </div>
                    <div className="flex-1 min-w-0">
                        <div className="font-medium text-sm text-gray-900 dark:text-white truncate">
                            {material.author.name}
                        </div>
                        <div className="text-xs text-gray-500 truncate">
                            {material.author.university}
                        </div>
                    </div>
                </div>

                {/* Stats and Actions */}
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4 text-sm text-gray-500">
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
                        {/* Share Button */}
                        <button
                            onClick={(e) => { e.stopPropagation(); }}
                            className="p-2 hover:bg-gray-100 dark:hover:bg-white/10 rounded-lg text-gray-400 hover:text-[#0052FF] transition-all hover:scale-110 tooltip"
                            data-tooltip="Share"
                            aria-label="Share"
                        >
                            <Share2 size={18} />
                        </button>

                        {/* Upvote Button */}
                        <button
                            onClick={(e) => onUpvote(material.id, e)}
                            disabled={isUpvoted}
                            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg font-medium transition-all hover:scale-105 ${isUpvoted
                                    ? 'bg-[#00FF85]/10 text-[#00CC6A] dark:text-[#00FF85] cursor-default'
                                    : 'bg-gray-100 dark:bg-white/5 text-gray-600 dark:text-gray-300 hover:bg-[#0052FF]/10 hover:text-[#0052FF]'
                                }`}
                            aria-label="Upvote"
                        >
                            <ArrowUp size={16} fill={isUpvoted ? 'currentColor' : 'none'} />
                            <span className="text-sm">{material.upvotes}</span>
                        </button>
                    </div>
                </div>

                {/* Hover Indicator */}
                <div className="absolute bottom-0 left-0 right-0 h-1 bg-gradient-to-r from-[#0052FF] to-[#00FF85] transform scale-x-0 group-hover:scale-x-100 transition-transform duration-300 origin-left rounded-b-2xl"></div>
            </div>
        </div>
    );
});

MaterialCard.displayName = 'MaterialCard';
