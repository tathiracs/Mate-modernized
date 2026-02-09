import { Check, ChevronDown, Filter, X } from 'lucide-react';
import React, { useEffect, useRef, useState } from 'react';

interface FilterOptions {
    subjects: string[];
    tags: string[];
    universities: string[];
    fileTypes: string[];
}

interface ActiveFilters {
    subjects: string[];
    tags: string[];
    universities: string[];
    fileTypes: string[];
}

interface FilterBarProps {
    options: FilterOptions;
    activeFilters: ActiveFilters;
    onFilterChange: (filters: ActiveFilters) => void;
    onClear: () => void;
    feedType: 'global' | 'university';
}

export const FilterBar: React.FC<FilterBarProps> = ({ options, activeFilters, onFilterChange, onClear, feedType }) => {
    const [openDropdown, setOpenDropdown] = useState<string | null>(null);
    const dropdownRef = useRef<HTMLDivElement>(null);

    // Close dropdown when clicking outside
    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
                setOpenDropdown(null);
            }
        };

        document.addEventListener('mousedown', handleClickOutside);
        return () => {
            document.removeEventListener('mousedown', handleClickOutside);
        };
    }, []);

    const toggleFilter = (category: keyof ActiveFilters, value: string) => {
        const current = activeFilters[category];
        const updated = current.includes(value)
            ? current.filter(v => v !== value)
            : [...current, value];

        onFilterChange({
            ...activeFilters,
            [category]: updated
        });
    };

    const FilterDropdown = ({ title, category, items }: { title: string; category: keyof ActiveFilters; items: string[] }) => {
        const isOpen = openDropdown === category;
        const activeCount = activeFilters[category].length;

        // Don't show University filter if in University Feed (redundant)
        // Wait, the user might want to see materials from OTHER universities?
        // Actually, if feedType is 'university', it IS filtered to the user's university.
        // So this filter would only show one option (the user's university) or be empty if we filter options based on view?
        // The mock logic in FeedView filters materials first by Feed Type.
        // If Feed Type is User's University, then ALL materials have that university.
        // So filtering by University inside University Feed is useless (only 1 option).
        // So we hide it.
        if (category === 'universities' && feedType === 'university') return null;

        return (
            <div className="relative">
                <button
                    onClick={() => setOpenDropdown(isOpen ? null : category)}
                    className={`flex items-center gap-2 px-4 py-2.5 rounded-xl border transition-all text-sm font-medium ${isOpen || activeCount > 0
                        ? 'border-[#0052FF] bg-[#0052FF]/5 text-[#0052FF]'
                        : 'border-gray-200 dark:border-white/10 bg-white dark:bg-[#111] text-gray-700 dark:text-gray-300 hover:border-gray-300 dark:hover:border-white/20'
                        }`}
                >
                    {title}
                    {activeCount > 0 && (
                        <span className="flex items-center justify-center w-5 h-5 bg-[#0052FF] text-white text-[10px] rounded-full">
                            {activeCount}
                        </span>
                    )}
                    <ChevronDown size={14} className={`transition-transform duration-200 ${isOpen ? 'rotate-180' : ''}`} />
                </button>

                {isOpen && (
                    <div className="absolute top-full left-0 mt-2 w-56 max-h-80 overflow-y-auto bg-white dark:bg-[#111] rounded-2xl shadow-xl border border-gray-200 dark:border-white/10 z-50 animate-slide-down">
                        <div className="p-2 space-y-1">
                            {items.length === 0 ? (
                                <div className="p-3 text-center text-gray-400 text-xs">No options available</div>
                            ) : (
                                items.map(item => {
                                    const isActive = activeFilters[category].includes(item);
                                    return (
                                        <button
                                            key={item}
                                            onClick={() => toggleFilter(category, item)}
                                            className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm transition-colors text-left ${isActive
                                                ? 'bg-[#0052FF]/10 text-[#0052FF]'
                                                : 'hover:bg-gray-50 dark:hover:bg-white/5 text-gray-700 dark:text-gray-300'
                                                }`}
                                        >
                                            <div className={`w-4 h-4 rounded border flex items-center justify-center transition-all ${isActive
                                                ? 'bg-[#0052FF] border-[#0052FF]'
                                                : 'border-gray-300 dark:border-white/20'
                                                }`}>
                                                {isActive && <Check size={10} className="text-white" strokeWidth={4} />}
                                            </div>
                                            <span className="truncate">{item}</span>
                                        </button>
                                    );
                                })
                            )}
                        </div>
                    </div>
                )}
            </div>
        );
    };

    const totalActiveCount = Object.values(activeFilters).flat().length;

    return (
        <div className="flex flex-wrap items-center gap-3" ref={dropdownRef}>
            <div className="flex items-center gap-2 text-gray-500 mr-2">
                <Filter size={18} />
                <span className="text-sm font-medium hidden sm:block">Filter by:</span>
            </div>

            <FilterDropdown title="Subject" category="subjects" items={options.subjects} />
            {options.universities.length > 1 && <FilterDropdown title="University" category="universities" items={options.universities} />}
            <FilterDropdown title="Type" category="fileTypes" items={options.fileTypes} />
            <FilterDropdown title="Tags" category="tags" items={options.tags} />

            {totalActiveCount > 0 && (
                <button
                    onClick={onClear}
                    className="flex items-center gap-1.5 px-3 py-2 text-sm font-medium text-red-500 hover:bg-red-50 dark:hover:bg-red-500/10 rounded-xl transition-colors ml-auto"
                >
                    <X size={14} />
                    Clear Filters
                </button>
            )}
        </div>
    );
};
