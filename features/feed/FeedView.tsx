import { ExternalLink, Globe, School, Search, Sparkles, X } from 'lucide-react';
import React, { useMemo, useState } from 'react';
import { Button } from '../../components/Button';
import { FilterBar } from '../../components/FilterBar';
import { MaterialCard } from '../../components/MaterialCard';
import { Language, TRANSLATIONS } from '../../constants/translations';
import { performAISearch } from '../../services/geminiService';
import { Material, Question, User } from '../../types';

interface FeedViewProps {
    materials: Material[];
    savedMaterialIds: Set<string>;
    hasUpvoted: Record<string, boolean>;
    onMaterialClick: (material: Material) => void;
    onUpvote: (id: string, e: React.MouseEvent) => void;
    onSave: (id: string, e: React.MouseEvent) => void;
    setView: (view: string) => void;
    requests: Question[];
    onSelectRequest: (request: Question) => void;
    onPostRequest: () => void;
    userUniversity: string;
    lang: Language;
    currentUser: User | null;
}

export const FeedView = ({ materials, savedMaterialIds, hasUpvoted, onMaterialClick, onUpvote, onSave, setView, requests, onSelectRequest, onPostRequest, userUniversity, lang, currentUser }: FeedViewProps) => {
    const [feedType, setFeedType] = useState<'global' | 'university'>('university');
    const [searchQuery, setSearchQuery] = useState('');
    const [aiAnswer, setAiAnswer] = useState<{ text: string, sources: any[] } | null>(null);
    const [isSearchingAI, setIsSearchingAI] = useState(false);
    const [activeFilters, setActiveFilters] = useState({
        subjects: [] as string[],
        tags: [] as string[],
        universities: [] as string[],
        fileTypes: [] as string[]
    });
    const t = TRANSLATIONS[lang];

    // Extract unique filter options from materials
    const filterOptions = useMemo(() => {
        const subjects = new Set<string>();
        const tags = new Set<string>();
        const universities = new Set<string>();
        const fileTypes = new Set<string>();

        materials.forEach(m => {
            subjects.add(m.subject);
            m.tags.forEach(tag => tags.add(tag));
            universities.add(m.authorUniversity);
            fileTypes.add(m.fileType);
        });

        return {
            subjects: Array.from(subjects).sort(),
            tags: Array.from(tags).sort(),
            universities: Array.from(universities).sort(),
            fileTypes: Array.from(fileTypes).sort()
        };
    }, [materials]);

    const handleSearch = async (e: React.KeyboardEvent) => {
        if (e.key === 'Enter' && searchQuery.trim()) {
            setIsSearchingAI(true);
            try {
                const result = await performAISearch(searchQuery);
                setAiAnswer(result);
            } catch (err) {
                setAiAnswer({ text: err instanceof Error ? err.message : 'Search failed. Please try again.', sources: [] });
            } finally { setIsSearchingAI(false); }
        }
    };

    const clearSearch = () => {
        setSearchQuery('');
        setAiAnswer(null);
    }

    const clearFilters = () => {
        setActiveFilters({
            subjects: [],
            tags: [],
            universities: [],
            fileTypes: []
        });
    };

    // Filter based on feed type, search, and advanced filters
    const displayedMaterials = useMemo(() => {
        let filtered = materials;

        // Feed type filter
        if (feedType === 'university') {
            filtered = filtered.filter((m: Material) => m.authorUniversity === userUniversity);
        }

        // Search filter
        if (searchQuery && !aiAnswer) {
            filtered = filtered.filter((m: Material) =>
                m.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                m.description.toLowerCase().includes(searchQuery.toLowerCase())
            );
        }

        // Advanced filters
        if (activeFilters.subjects.length > 0) {
            filtered = filtered.filter(m => activeFilters.subjects.includes(m.subject));
        }
        if (activeFilters.tags.length > 0) {
            filtered = filtered.filter(m => m.tags.some(tag => activeFilters.tags.includes(tag)));
        }
        if (activeFilters.universities.length > 0) {
            filtered = filtered.filter(m => activeFilters.universities.includes(m.authorUniversity));
        }
        if (activeFilters.fileTypes.length > 0) {
            filtered = filtered.filter(m => activeFilters.fileTypes.includes(m.fileType));
        }

        return filtered;
    }, [materials, feedType, userUniversity, searchQuery, aiAnswer, activeFilters]);

    return (
        <div className="p-6 md:p-10 max-w-7xl mx-auto animate-fade-in">
            <div className="flex flex-col md:flex-row gap-8">
                <div className="flex-1">
                    {/* Enhanced Search Bar */}
                    <div className="relative mb-8 group">
                        <div className="absolute inset-y-0 left-4 flex items-center pointer-events-none">
                            <Search className="text-gray-400 group-focus-within:text-[#0052FF] transition-colors" size={20} />
                        </div>
                        <input
                            type="text"
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            onKeyDown={handleSearch}
                            placeholder={t.feed.search}
                            className="w-full bg-white dark:bg-[#111] border border-gray-200 dark:border-white/10 rounded-2xl pl-12 pr-14 py-4 shadow-sm focus:outline-none focus:ring-2 focus:ring-[#0052FF] transition-all dark:text-white"
                        />
                        {searchQuery && (
                            <button
                                onClick={clearSearch}
                                className="absolute inset-y-0 right-14 flex items-center text-gray-400 hover:text-gray-900 dark:hover:text-white"
                            >
                                <X size={18} />
                            </button>
                        )}
                        <div className="absolute inset-y-0 right-2 flex items-center">
                            <button
                                onClick={() => handleSearch({ key: 'Enter' } as any)}
                                className="p-2 bg-[#0052FF]/10 text-[#0052FF] rounded-xl hover:bg-[#0052FF] hover:text-white transition-all"
                                title="AI Search"
                            >
                                <Sparkles size={20} />
                            </button>
                        </div>
                    </div>

                    {/* AI Search Result Card */}
                    {isSearchingAI && (
                        <div className="mb-8 bg-white dark:bg-[#111] rounded-2xl p-6 border border-[#0052FF]/30 shadow-lg animate-pulse">
                            <div className="flex items-center gap-2 mb-4 text-[#0052FF]">
                                <Sparkles size={20} className="animate-spin-slow" />
                                <span className="font-bold">AI is searching the knowledge base...</span>
                            </div>
                            <div className="h-4 bg-gray-200 dark:bg-white/5 rounded w-3/4 mb-2"></div>
                            <div className="h-4 bg-gray-200 dark:bg-white/5 rounded w-1/2"></div>
                        </div>
                    )}

                    {aiAnswer && (
                        <div className="mb-8 bg-gradient-to-br from-[#0052FF]/5 to-[#00FF85]/5 dark:from-[#0052FF]/10 dark:to-[#00FF85]/10 rounded-2xl p-6 border border-[#0052FF]/20 relative overflow-hidden">
                            <div className="flex items-start gap-4 relative z-10">
                                <div className="p-3 bg-white dark:bg-[#111] rounded-xl shadow-sm text-[#0052FF]">
                                    <Sparkles size={24} />
                                </div>
                                <div className="flex-1">
                                    <h3 className="font-bold text-gray-900 dark:text-white mb-2 text-lg">AI Summary</h3>
                                    <p className="text-gray-700 dark:text-gray-300 leading-relaxed mb-4">{aiAnswer.text}</p>

                                    {aiAnswer.sources && aiAnswer.sources.length > 0 && (
                                        <div className="flex flex-wrap gap-2 mt-4 pt-4 border-t border-gray-200 dark:border-white/10">
                                            <span className="text-xs font-bold text-gray-500 uppercase tracking-wider w-full">Sources</span>
                                            {aiAnswer.sources.map((source: any, idx: number) => (
                                                <a
                                                    key={idx}
                                                    href={source.uri}
                                                    target="_blank"
                                                    rel="noopener noreferrer"
                                                    className="flex items-center gap-1 text-xs bg-white dark:bg-black/20 px-3 py-1.5 rounded-full text-[#0052FF] hover:bg-[#0052FF] hover:text-white transition-all border border-[#0052FF]/20"
                                                >
                                                    <Globe size={10} />
                                                    <span className="truncate max-w-[150px]">{source.title}</span>
                                                    <ExternalLink size={10} />
                                                </a>
                                            ))}
                                        </div>
                                    )}
                                </div>
                                <button onClick={clearSearch} className="text-gray-400 hover:text-gray-900 dark:hover:text-white">
                                    <X size={20} />
                                </button>
                            </div>
                        </div>
                    )}

                    {/* Feed Tabs & Filter Bar - RESTUCTURED */}
                    <div className="flex flex-col gap-4 mb-6">
                        <div className="flex items-center gap-4 border-b border-gray-200 dark:border-white/10 pb-2">
                            <button
                                onClick={() => setFeedType('university')}
                                className={`text-lg font-bold transition-all relative px-2 py-1 ${feedType === 'university' ? 'text-gray-900 dark:text-white' : 'text-gray-400 hover:text-gray-600 dark:hover:text-gray-300'}`}
                            >
                                {userUniversity.split(' ')[0]} {t.feed.hub}
                                {feedType === 'university' && <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-[#0052FF] rounded-full"></span>}
                            </button>
                            <button
                                onClick={() => setFeedType('global')}
                                className={`text-lg font-bold transition-all relative px-2 py-1 ${feedType === 'global' ? 'text-gray-900 dark:text-white' : 'text-gray-400 hover:text-gray-600 dark:hover:text-gray-300'}`}
                            >
                                {t.feed.global}
                                {feedType === 'global' && <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-[#0052FF] rounded-full"></span>}
                            </button>
                        </div>

                        {/* New Filter Bar */}
                        <FilterBar
                            options={filterOptions}
                            activeFilters={activeFilters}
                            onFilterChange={setActiveFilters}
                            onClear={clearFilters}
                            feedType={feedType}
                        />
                    </div>

                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                        {displayedMaterials.map((material: Material) => (
                            <MaterialCard
                                key={material.id}
                                material={material}
                                isSaved={savedMaterialIds.has(material.id)}
                                isUpvoted={!!hasUpvoted[material.id]}
                                onClick={onMaterialClick}
                                onUpvote={onUpvote}
                                onSave={onSave}
                                currentUser={currentUser}
                            />
                        ))}
                        {displayedMaterials.length === 0 && (
                            <div className="col-span-full py-20 text-center text-gray-500 border border-dashed border-gray-200 dark:border-white/10 rounded-2xl">
                                <School size={48} className="mx-auto mb-4 opacity-20" />
                                <p>{t.feed.noMaterials}</p>
                            </div>
                        )}
                    </div>
                </div>

                <div className="w-full md:w-80 shrink-0">
                    <div className="bg-white dark:bg-[#111] rounded-2xl border border-gray-200 dark:border-white/5 p-5 sticky top-24">
                        <div className="flex justify-between items-center mb-4">
                            <h3 className="font-bold text-gray-900 dark:text-white">{t.feed.openRequests}</h3>
                            <button onClick={() => setView('requests')} className="text-xs text-[#0052FF] hover:underline">{t.feed.viewAll}</button>
                        </div>
                        <div className="space-y-3 mb-4">
                            {requests.slice(0, 3).map((req: Question) => (
                                <div
                                    key={req.id}
                                    onClick={() => onSelectRequest(req)}
                                    className="p-3 rounded-xl bg-gray-50 dark:bg-white/5 hover:bg-gray-100 dark:hover:bg-white/10 cursor-pointer border border-transparent hover:border-[#0052FF]/20 transition-all"
                                >
                                    <div className="text-xs font-bold text-[#0052FF] mb-1 uppercase">{req.subject}</div>
                                    <div className="text-sm font-medium text-gray-900 dark:text-white line-clamp-2 mb-2">{req.title}</div>
                                    <div className="flex justify-between items-center text-xs text-gray-500">
                                        <span>{req.answerCount} {t.qa.responses}</span>
                                        <span className="font-bold text-[#FF8A00]">{req.bounty} pts</span>
                                    </div>
                                </div>
                            ))}
                        </div>
                        <Button variant="outline" className="w-full" onClick={onPostRequest}>{t.feed.postRequest}</Button>
                    </div>
                </div>
            </div>
        </div>
    );
};
