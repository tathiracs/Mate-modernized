import { Check, ChevronDown, Filter, X } from 'lucide-react';
import React, { useState } from 'react';
import { Button } from './Button';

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

interface AdvancedFilterProps {
    options: FilterOptions;
    activeFilters: ActiveFilters;
    onFilterChange: (filters: ActiveFilters) => void;
    onClear: () => void;
}

export const AdvancedFilter: React.FC<AdvancedFilterProps> = ({ options, activeFilters, onFilterChange, onClear }) => {
    const [isOpen, setIsOpen] = useState(false);
    const [expandedSection, setExpandedSection] = useState<string | null>(null);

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

    const activeCount = Object.values(activeFilters).flat().length;

    const FilterSection = ({ title, category, items }: { title: string; category: keyof ActiveFilters; items: string[] }) => {
        const isExpanded = expandedSection === category;
        const activeItems = activeFilters[category];

        return (
            <div className="border-b border-gray-200 dark:border-white/10 last:border-0">
                <button
                    onClick={() => setExpandedSection(isExpanded ? null : category)}
                    className="w-full flex items-center justify-between p-4 hover:bg-gray-50 dark:hover:bg-white/5 transition-colors"
                >
                    <div className="flex items-center gap-2">
                        <span className="font-medium text-gray-900 dark:text-white">{title}</span>
                        {activeItems.length > 0 && (
                            <span className="px-2 py-0.5 bg-[#0052FF] text-white text-xs font-bold rounded-full">
                                {activeItems.length}
                            </span>
                        )}
                    </div>
                    <ChevronDown
                        size={18}
                        className={`text-gray-500 transition-transform ${isExpanded ? 'rotate-180' : ''}`}
                    />
                </button>

                {isExpanded && (
                    <div className="px-4 pb-4 space-y-2 animate-slide-down">
                        {items.map(item => (
                            <label
                                key={item}
                                className="flex items-center gap-3 p-2 rounded-lg hover:bg-gray-50 dark:hover:bg-white/5 cursor-pointer group transition-colors"
                            >
                                <div className={`w-5 h-5 rounded border-2 flex items-center justify-center transition-all ${activeItems.includes(item)
                                        ? 'bg-[#0052FF] border-[#0052FF]'
                                        : 'border-gray-300 dark:border-white/20 group-hover:border-[#0052FF]'
                                    }`}>
                                    {activeItems.includes(item) && (
                                        <Check size={14} className="text-white" strokeWidth={3} />
                                    )}
                                </div>
                                <input
                                    type="checkbox"
                                    checked={activeItems.includes(item)}
                                    onChange={() => toggleFilter(category, item)}
                                    className="sr-only"
                                />
                                <span className="text-sm text-gray-700 dark:text-gray-300 flex-1">{item}</span>
                            </label>
                        ))}
                    </div>
                )}
            </div>
        );
    };

    return (
        <div className="relative">
            {/* Filter Button */}
            <button
                onClick={() => setIsOpen(!isOpen)}
                className={`flex items-center gap-2 px-4 py-2 rounded-xl font-medium transition-all hover:scale-105 ${activeCount > 0
                        ? 'bg-[#0052FF] text-white shadow-lg shadow-blue-500/30'
                        : 'bg-gray-100 dark:bg-white/10 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-white/20'
                    }`}
            >
                <Filter size={18} />
                <span className="text-sm">Filters</span>
                {activeCount > 0 && (
                    <span className="px-2 py-0.5 bg-white/20 rounded-full text-xs font-bold">
                        {activeCount}
                    </span>
                )}
            </button>

            {/* Filter Dropdown */}
            {isOpen && (
                <>
                    {/* Backdrop */}
                    <div
                        className="fixed inset-0 z-40"
                        onClick={() => setIsOpen(false)}
                    />

                    {/* Filter Panel */}
                    <div className="absolute right-0 top-full mt-2 w-80 bg-white dark:bg-[#111] rounded-2xl shadow-2xl border border-gray-200 dark:border-white/10 z-50 animate-slide-down overflow-hidden">
                        {/* Header */}
                        <div className="flex items-center justify-between p-4 border-b border-gray-200 dark:border-white/10">
                            <h3 className="font-bold text-gray-900 dark:text-white">Advanced Filters</h3>
                            <button
                                onClick={() => setIsOpen(false)}
                                className="p-1 hover:bg-gray-100 dark:hover:bg-white/10 rounded-lg transition-colors"
                            >
                                <X size={18} className="text-gray-500" />
                            </button>
                        </div>

                        {/* Filter Sections */}
                        <div className="max-h-[400px] overflow-y-auto">
                            <FilterSection title="Subject" category="subjects" items={options.subjects} />
                            <FilterSection title="Tags" category="tags" items={options.tags} />
                            <FilterSection title="University" category="universities" items={options.universities} />
                            <FilterSection title="File Type" category="fileTypes" items={options.fileTypes} />
                        </div>

                        {/* Footer */}
                        {activeCount > 0 && (
                            <div className="p-4 border-t border-gray-200 dark:border-white/10 bg-gray-50 dark:bg-white/5">
                                <Button
                                    variant="outline"
                                    onClick={() => {
                                        onClear();
                                        setExpandedSection(null);
                                    }}
                                    className="w-full"
                                >
                                    Clear All Filters
                                </Button>
                            </div>
                        )}
                    </div>
                </>
            )}
        </div>
    );
};
