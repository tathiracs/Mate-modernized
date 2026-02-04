import { Bookmark, ThumbsUp } from 'lucide-react';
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

export const MaterialCard = React.memo(({ material, isSaved, isUpvoted, onClick, onUpvote, onSave }: MaterialCardProps) => (
    <div
        onClick={() => onClick(material)}
        className="bg-white dark:bg-[#111] rounded-2xl p-5 border border-gray-200 dark:border-white/5 hover:border-[#0052FF]/50 dark:hover:border-[#0052FF]/50 transition-all cursor-pointer group shadow-sm hover:shadow-md"
    >
        <div className="flex justify-between items-start mb-3">
            <div className="flex gap-2">
                <span className="px-2 py-1 rounded-md bg-gray-100 dark:bg-white/10 text-xs font-bold text-gray-600 dark:text-gray-300 uppercase tracking-wider">
                    {material.fileType}
                </span>
                <span className="px-2 py-1 rounded-md bg-[#0052FF]/10 text-xs font-bold text-[#0052FF]">
                    {material.subject}
                </span>
            </div>
            <button
                onClick={(e) => onSave(material.id, e)}
                className={`p-2 rounded-full transition-colors ${isSaved ? 'text-[#FF8A00] bg-[#FF8A00]/10' : 'text-gray-400 hover:bg-gray-100 dark:hover:bg-white/10'}`}
            >
                <Bookmark size={18} fill={isSaved ? "currentColor" : "none"} />
            </button>
        </div>

        <h3 className="font-bold text-lg text-gray-900 dark:text-white mb-2 line-clamp-2 group-hover:text-[#0052FF] transition-colors">
            {material.title}
        </h3>
        <p className="text-sm text-gray-500 dark:text-gray-400 line-clamp-2 mb-4">
            {material.description}
        </p>

        <div className="flex items-center justify-between text-xs text-gray-500 dark:text-gray-400 border-t border-gray-100 dark:border-white/5 pt-4">
            <div className="flex items-center gap-2">
                <div className="w-5 h-5 rounded-full bg-gray-200 dark:bg-gray-700 flex items-center justify-center text-[10px] font-bold text-gray-700 dark:text-white">
                    {material.author.name.charAt(0)}
                </div>
                <span>{material.author.name}</span>
                <span>•</span>
                <span>{material.uploadDate}</span>
            </div>

            <button
                onClick={(e) => onUpvote(material.id, e)}
                className={`flex items-center gap-1.5 px-2 py-1 rounded-full transition-colors ${isUpvoted ? 'text-[#00FF85] bg-[#00FF85]/10' : 'hover:bg-gray-100 dark:hover:bg-white/10'}`}
            >
                <ThumbsUp size={14} className={isUpvoted ? "fill-current" : ""} />
                <span className="font-bold">{material.upvotes}</span>
            </button>
        </div>
    </div>
));

MaterialCard.displayName = 'MaterialCard';
