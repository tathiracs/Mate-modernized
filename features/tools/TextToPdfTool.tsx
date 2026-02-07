import { jsPDF } from 'jspdf';
import { ArrowLeft, FileDown } from 'lucide-react';
import { useState } from 'react';

export const TextToPdfTool = ({ onBack }: { onBack: () => void }) => {
    const [text, setText] = useState('');
    const [title, setTitle] = useState('');
    const [isGenerating, setIsGenerating] = useState(false);

    const generatePdf = () => {
        if (!text.trim()) return;
        setIsGenerating(true);

        try {
            const doc = new jsPDF();

            // Add Title
            if (title) {
                doc.setFontSize(24);
                doc.text(title, 20, 20);
                doc.setFontSize(12);
            }

            // Add Content
            const splitText = doc.splitTextToSize(text, 170); // A4 width - margins
            const startY = title ? 30 : 20;
            doc.text(splitText, 20, startY);

            // Save
            const fileName = title ? `${title.toLowerCase().replace(/\s+/g, '-')}.pdf` : 'mate-note.pdf';
            doc.save(fileName);
        } catch (error) {
            console.error("PDF Generation failed", error);
            alert("Failed to generate PDF.");
        } finally {
            setIsGenerating(false);
        }
    };

    return (
        <div className="p-6 max-w-4xl mx-auto animate-fade-in">
            <button
                onClick={onBack}
                className="flex items-center text-gray-500 hover:text-gray-900 dark:hover:text-white mb-6 transition-colors"
            >
                <ArrowLeft size={20} className="mr-2" /> Back to Tools
            </button>

            <header className="mb-8 text-center">
                <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">Text to PDF</h1>
                <p className="text-gray-600 dark:text-gray-400">
                    Create simple PDF documents from your text notes.
                </p>
            </header>

            <div className="bg-white dark:bg-[#0B0F19] rounded-2xl border border-gray-200 dark:border-white/5 p-8 shadow-sm">
                <div className="space-y-6">
                    <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                            Document Title (Optional)
                        </label>
                        <input
                            type="text"
                            value={title}
                            onChange={(e) => setTitle(e.target.value)}
                            placeholder="e.g. My Study Notes"
                            className="w-full px-4 py-3 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-transparent outline-none transition-all"
                        />
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                            Content
                        </label>
                        <textarea
                            value={text}
                            onChange={(e) => setText(e.target.value)}
                            placeholder="Type or paste your text here..."
                            className="w-full h-96 p-4 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-transparent outline-none transition-all resize-none font-mono text-sm leading-relaxed"
                        />
                    </div>

                    <div className="flex justify-end pt-4 border-t border-gray-200 dark:border-white/5">
                        <button
                            onClick={generatePdf}
                            disabled={!text.trim() || isGenerating}
                            className="flex items-center gap-2 px-6 py-3 bg-primary-600 text-white rounded-xl font-medium hover:bg-primary-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all hover:scale-105 active:scale-95 shadow-lg shadow-primary-600/20"
                        >
                            {isGenerating ? (
                                <>Processing...</>
                            ) : (
                                <>
                                    <FileDown size={20} />
                                    Generate PDF
                                </>
                            )}
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};
