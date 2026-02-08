import { Sparkles, Upload } from 'lucide-react';
import { useState } from 'react';
import { Button } from '../../components/Button';
import { Language, TRANSLATIONS } from '../../constants/translations';
import { analyzeFileMetadata } from '../../services/geminiService';
import { uploadMaterial } from '../../services/materialService';
import { Group, User } from '../../types';

interface UploadViewProps {
    onBack: () => void;
    onUpload: (groupId: string) => void;
    groups: Group[];
    preSelectedGroupId?: string;
    lang: Language;
    currentUser: User;
}

export const UploadView = ({ onBack, onUpload, groups, preSelectedGroupId, lang, currentUser }: UploadViewProps) => {
    const [target, setTarget] = useState(preSelectedGroupId || 'public');
    const [formData, setFormData] = useState({ title: '', subject: '', description: '', tags: '' });
    const [isAnalyzing, setIsAnalyzing] = useState(false);
    const [selectedFile, setSelectedFile] = useState<File | null>(null);
    const [isUploading, setIsUploading] = useState(false);
    const t = TRANSLATIONS[lang];

    const [extractedText, setExtractedText] = useState<string | null>(null);

    const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files[0]) {
            const file = e.target.files[0];

            // File Type Validation
            const allowedExtensions = ['.pdf', '.doc', '.docx', '.ppt', '.pptx', '.jpg', '.jpeg', '.png', '.webp'];
            const fileName = file.name.toLowerCase();
            const isValidType = allowedExtensions.some(ext => fileName.endsWith(ext));

            if (!isValidType) {
                alert("File type not supported. Please upload PDF, Word, PowerPoint, or Image files.");
                e.target.value = '';
                return;
            }

            // File Size Validation (10MB)
            const MAX_SIZE = 10 * 1024 * 1024; // 10MB in bytes
            if (file.size > MAX_SIZE) {
                alert("File is too large. Maximum size is 10MB.");
                e.target.value = '';
                return;
            }

            setSelectedFile(file);
            setExtractedText(null); // Reset

            setIsAnalyzing(true);
            try {
                // 1. Analyze Metadata (Mock/AI)
                const result = await analyzeFileMetadata(file.name);
                setFormData({
                    title: result.title,
                    subject: result.subject,
                    description: result.description,
                    tags: result.tags.join(', ')
                });

                // 2. Extract Text (for AI Features)
                let text = "";

                if (file.type === 'application/pdf' || fileName.endsWith('.pdf')) {
                    try {
                        const { extractTextFromPDF } = await import('../../utils/pdfExtractor');
                        const arrayBuffer = await file.arrayBuffer();
                        text = await extractTextFromPDF(arrayBuffer);
                    } catch (e) {
                        console.error("PDF Extraction Failed", e);
                    }
                } else if (fileName.endsWith('.docx')) {
                    try {
                        const { extractTextFromDocx } = await import('../../utils/officeExtractor');
                        text = await extractTextFromDocx(file);
                    } catch (e) {
                        console.error("DOCX Extraction Failed", e);
                    }
                } else if (fileName.endsWith('.pptx')) {
                    try {
                        const { extractTextFromPptx } = await import('../../utils/officeExtractor');
                        text = await extractTextFromPptx(file);
                    } catch (e) {
                        console.error("PPTX Extraction Failed", e);
                    }
                }

                if (text && text.length > 0) {
                    setExtractedText(text);
                    console.log("Text Extracted:", text.length, "chars");
                } else if (fileName.endsWith('.pdf') || fileName.endsWith('.docx') || fileName.endsWith('.pptx')) {
                    console.warn("Text Extraction returned empty string");
                    // alert("Warning: Could not read text from this file.");
                }
            } catch (error) {
                console.error("Analysis failed", error);
            } finally {
                setIsAnalyzing(false);
            }
        }
    };

    const handleUploadClick = async () => {
        if (!selectedFile) return;
        setIsUploading(true);
        try {
            await uploadMaterial(
                selectedFile,
                formData.title,
                formData.subject,
                formData.description,
                formData.tags.split(',').map(tag => tag.trim()),
                currentUser,
                extractedText // Pass extracted text
            );
            onUpload(target);
        } catch (error) {
            console.error("Upload failed", error);
            alert("Upload failed. Please try again.");
        } finally {
            setIsUploading(false);
        }
    };

    return (
        <div className="p-6 md:p-10 max-w-3xl mx-auto animate-fade-in">
            <button onClick={onBack} className="flex items-center text-gray-500 hover:text-gray-900 dark:hover:text-white mb-6">
                <span className="mr-2">←</span> {t.common.cancel}
            </button>

            <h2 className="text-3xl font-bold text-gray-900 dark:text-white mb-8">{t.nav.upload}</h2>

            <div className="bg-white dark:bg-[#111] p-8 rounded-3xl border border-gray-200 dark:border-white/5 shadow-xl">
                <div className="relative">
                    <input
                        type="file"
                        onChange={handleFileSelect}
                        className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-20"
                    />
                    <div
                        className={`border-2 border-dashed rounded-2xl p-12 text-center mb-8 transition-all relative overflow-hidden group
                            ${selectedFile ? 'border-[#00FF85] bg-[#00FF85]/5' : 'border-gray-200 dark:border-white/10 hover:border-[#0052FF] hover:bg-[#0052FF]/5'}
                        `}
                    >
                        {isAnalyzing && (
                            <div className="absolute inset-0 bg-white/80 dark:bg-black/80 flex items-center justify-center z-30 backdrop-blur-sm">
                                <div className="flex flex-col items-center animate-pulse">
                                    <Sparkles className="text-[#0052FF] mb-2" />
                                    <span className="font-bold text-[#0052FF]">AI Analyzing File...</span>
                                </div>
                            </div>
                        )}
                        <div className={`w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4 group-hover:scale-110 transition-transform ${selectedFile ? 'bg-[#00FF85]/10 text-[#00FF85]' : 'bg-[#0052FF]/10 text-[#0052FF]'}`}>
                            {selectedFile ? <Sparkles size={32} /> : <Upload size={32} />}
                        </div>
                        <h3 className="font-bold text-lg mb-2 dark:text-white">
                            {selectedFile ? selectedFile.name : "Click to Upload"}
                        </h3>
                        <p className="text-gray-500 text-sm">PDF, DOCX, PPTX, Images (Max 10MB)</p>
                        <div className="mt-4 flex gap-2 justify-center">
                            <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-gradient-to-r from-[#0052FF]/10 to-[#00FF85]/10 text-xs font-bold text-[#0052FF]">
                                <Sparkles size={12} /> Auto-Fill Enabled
                            </span>
                            {extractedText && (
                                <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#00FF85]/10 text-xs font-bold text-[#00CC6A]">
                                    <Sparkles size={12} /> AI Ready
                                </span>
                            )}
                        </div>
                    </div>
                </div>

                <div className="space-y-6">
                    <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Title</label>
                        <input
                            type="text"
                            value={formData.title}
                            onChange={e => setFormData({ ...formData, title: e.target.value })}
                            className="w-full bg-gray-50 dark:bg-[#050505] border border-gray-200 dark:border-white/10 rounded-xl px-4 py-3 outline-none focus:border-[#0052FF] dark:text-white"
                            placeholder="e.g., Calculus 101 Notes"
                        />
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Subject</label>
                            <input
                                type="text"
                                value={formData.subject}
                                onChange={e => setFormData({ ...formData, subject: e.target.value })}
                                className="w-full bg-gray-50 dark:bg-[#050505] border border-gray-200 dark:border-white/10 rounded-xl px-4 py-3 outline-none focus:border-[#0052FF] dark:text-white"
                                placeholder="Mathematics"
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Share To</label>
                            <select
                                value={target}
                                onChange={(e) => setTarget(e.target.value)}
                                className="w-full bg-gray-50 dark:bg-[#050505] border border-gray-200 dark:border-white/10 rounded-xl px-4 py-3 outline-none focus:border-[#0052FF] dark:text-white"
                            >
                                <option value="public">{t.feed.global}</option>
                                <option value="university">Uni Hub - {currentUser.university || 'My University'}</option>
                            </select>
                        </div>
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Description</label>
                        <textarea
                            value={formData.description}
                            onChange={e => setFormData({ ...formData, description: e.target.value })}
                            className="w-full bg-gray-50 dark:bg-[#050505] border border-gray-200 dark:border-white/10 rounded-xl px-4 py-3 outline-none focus:border-[#0052FF] h-32 resize-none dark:text-white"
                            placeholder="What's this material about?"
                        ></textarea>
                    </div>

                    <Button className="w-full py-4" size="lg" onClick={handleUploadClick} disabled={!selectedFile || isUploading}>
                        {isUploading ? 'Uploading...' : 'Upload & Earn 150 Spark Points'}
                    </Button>
                </div>
            </div>
        </div>
    );
};
