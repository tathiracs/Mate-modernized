import { ArrowRight, Network, Sparkles, Zap } from 'lucide-react';
import { Button } from '../../components/Button';
import { Material } from '../../types';

interface MaterialDetailViewProps {
    material: Material;
    onClose: () => void;
    onShowStudyBuddy: () => void;
    onShowFlashcards: () => void;
    onShowConceptMap: () => void;
}

export const MaterialDetailView = ({ material, onClose, onShowStudyBuddy, onShowFlashcards, onShowConceptMap }: MaterialDetailViewProps) => {
    return (
        <div className="fixed inset-0 z-50 bg-white dark:bg-[#050505] flex flex-col md:flex-row animate-slide-up overflow-hidden">
            {/* Material View Sidebar (Metadata) */}
            <div className="w-full md:w-96 border-r border-gray-200 dark:border-white/10 bg-gray-50 dark:bg-[#0A0A0A] p-6 flex flex-col h-full overflow-y-auto">
                <button onClick={onClose} className="mb-6 flex items-center text-gray-500 hover:text-gray-900 dark:hover:text-white">
                    <ArrowRight className="rotate-180 mr-2" size={20} /> Back
                </button>

                <div className="mb-6">
                    <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-2 leading-tight">{material.title}</h1>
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
                    <div className="flex items-center gap-3 mb-2">
                        <div className="w-10 h-10 rounded-full bg-gray-200 dark:bg-gray-700 flex items-center justify-center font-bold">
                            {material.author.name.charAt(0)}
                        </div>
                        <div>
                            <div className="font-bold text-gray-900 dark:text-white">{material.author.name}</div>
                            <div className="text-xs text-gray-500">{material.author.university}</div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Content Viewer (Mock) */}
            <div className="flex-1 bg-white dark:bg-[#111] p-8 md:p-16 overflow-y-auto flex justify-center">
                <div className="max-w-3xl w-full bg-white dark:bg-white text-black shadow-2xl min-h-[1000px] p-12 rounded-sm relative">
                    {/* Mock Document Content */}
                    <h2 className="text-3xl font-serif font-bold mb-6 border-b-2 border-black pb-4">{material.title}</h2>
                    <p className="font-serif text-lg leading-loose mb-6">
                        {material.content}
                    </p>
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
