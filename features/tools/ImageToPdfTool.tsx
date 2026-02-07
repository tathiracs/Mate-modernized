import { jsPDF } from 'jspdf';
import { ArrowLeft, FileDown, Upload, X } from 'lucide-react';
import React, { useRef, useState } from 'react';

interface ImageFile {
    id: string;
    file: File;
    preview: string;
}

export const ImageToPdfTool = ({ onBack }: { onBack: () => void }) => {
    const [images, setImages] = useState<ImageFile[]>([]);
    const [isGenerating, setIsGenerating] = useState(false);
    const fileInputRef = useRef<HTMLInputElement>(null);

    const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files) {
            const newImages: ImageFile[] = Array.from(e.target.files).map(file => ({
                id: Math.random().toString(36).substr(2, 9),
                file,
                preview: URL.createObjectURL(file)
            }));
            setImages(prev => [...prev, ...newImages]);
        }
    };

    const removeImage = (id: string) => {
        setImages(prev => prev.filter(img => img.id !== id));
    };

    const moveImage = (index: number, direction: 'up' | 'down') => {
        if (
            (direction === 'up' && index === 0) ||
            (direction === 'down' && index === images.length - 1)
        ) return;

        const newImages = [...images];
        const swapIndex = direction === 'up' ? index - 1 : index + 1;
        [newImages[index], newImages[swapIndex]] = [newImages[swapIndex], newImages[index]];
        setImages(newImages);
    };

    const generatePdf = async () => {
        if (images.length === 0) return;
        setIsGenerating(true);

        try {
            // A4 size: 210 x 297 mm
            const pdf = new jsPDF();

            for (let i = 0; i < images.length; i++) {
                if (i > 0) pdf.addPage();

                const img = images[i];
                const imgProps = pdf.getImageProperties(img.preview);
                const pdfWidth = pdf.internal.pageSize.getWidth();
                const pdfHeight = pdf.internal.pageSize.getHeight();

                // Calculate scale to fit page while maintaining aspect ratio
                const ratio = imgProps.width / imgProps.height;
                let finalWidth = pdfWidth - 20; // 10mm margin
                let finalHeight = finalWidth / ratio;

                if (finalHeight > pdfHeight - 20) {
                    finalHeight = pdfHeight - 20;
                    finalWidth = finalHeight * ratio;
                }

                const x = (pdfWidth - finalWidth) / 2;
                const y = (pdfHeight - finalHeight) / 2;

                pdf.addImage(img.preview, 'JPEG', x, y, finalWidth, finalHeight);
                pdf.text(`Page ${i + 1}`, pdfWidth / 2, pdfHeight - 10, { align: 'center' });
            }

            pdf.save('mate-document.pdf');
        } catch (error) {
            console.error('PDF Generation failed:', error);
            alert('Failed to generate PDF. Please try with smaller images.');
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
                <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">Image to PDF</h1>
                <p className="text-gray-600 dark:text-gray-400">
                    Convert your images to PDF instantly. Processed locally on your device.
                </p>
            </header>

            <div className="bg-white dark:bg-[#0B0F19] rounded-2xl border border-gray-200 dark:border-white/5 p-8 shadow-sm">
                {/* Drop Zone / Upload Button */}
                <div
                    onClick={() => fileInputRef.current?.click()}
                    className="border-2 border-dashed border-gray-300 dark:border-gray-700 rounded-xl p-10 text-center cursor-pointer hover:border-primary-500 hover:bg-primary-50 dark:hover:bg-primary-900/10 transition-all mb-8"
                >
                    <input
                        type="file"
                        ref={fileInputRef}
                        onChange={handleFileSelect}
                        className="hidden"
                        multiple
                        accept="image/*"
                    />
                    <Upload className="mx-auto text-gray-400 mb-4" size={48} />
                    <p className="text-lg font-medium text-gray-700 dark:text-gray-300">
                        Click to upload images
                    </p>
                    <p className="text-sm text-gray-500 mt-2">
                        JPG, PNG supported
                    </p>
                </div>

                {/* Selected Images Grid */}
                {images.length > 0 && (
                    <div className="grid grid-cols-2 md:grid-cols-3 gap-4 mb-8">
                        {images.map((img, index) => (
                            <div key={img.id} className="relative group bg-gray-100 dark:bg-gray-800 rounded-lg overflow-hidden border border-gray-200 dark:border-white/10">
                                <img src={img.preview} alt={`Upload ${index + 1}`} className="w-full h-48 object-cover" />

                                {/* Overlay Actions */}
                                <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
                                    <button
                                        onClick={() => moveImage(index, 'up')}
                                        disabled={index === 0}
                                        className="p-2 bg-white/20 hover:bg-white/40 rounded-full text-white disabled:opacity-30"
                                        title="Move Left/Up"
                                    >
                                        <ArrowLeft className="rotate-90" size={16} />
                                    </button>
                                    <button
                                        onClick={() => moveImage(index, 'down')}
                                        disabled={index === images.length - 1}
                                        className="p-2 bg-white/20 hover:bg-white/40 rounded-full text-white disabled:opacity-30"
                                        title="Move Right/Down"
                                    >
                                        <ArrowLeft className="-rotate-90" size={16} />
                                    </button>
                                    <button
                                        onClick={() => removeImage(img.id)}
                                        className="p-2 bg-red-500/80 hover:bg-red-600 rounded-full text-white"
                                        title="Remove"
                                    >
                                        <X size={16} />
                                    </button>
                                </div>

                                <div className="absolute top-2 left-2 bg-black/60 text-white text-xs px-2 py-1 rounded">
                                    Page {index + 1}
                                </div>
                            </div>
                        ))}
                    </div>
                )}

                {/* Generate Button */}
                <div className="flex justify-end pt-4 border-t border-gray-200 dark:border-white/5">
                    <button
                        onClick={generatePdf}
                        disabled={images.length === 0 || isGenerating}
                        className="flex items-center gap-2 px-6 py-3 bg-primary-600 text-white rounded-xl font-medium hover:bg-primary-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all hover:scale-105 active:scale-95 shadow-lg shadow-primary-600/20"
                    >
                        {isGenerating ? (
                            <>Processing...</>
                        ) : (
                            <>
                                <FileDown size={20} />
                                Generate PDF ({images.length} pages)
                            </>
                        )}
                    </button>
                </div>
            </div>
        </div>
    );
};
