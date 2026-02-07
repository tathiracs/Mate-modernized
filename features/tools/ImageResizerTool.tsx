import { ArrowLeft, Image as ImageIcon, RefreshCw, Upload, X } from 'lucide-react';
import React, { useEffect, useRef, useState } from 'react';

interface ResizableImage {
    id: string;
    originalFile: File;
    originalPreview: string;
    originalWidth: number;
    originalHeight: number;

    targetWidth: number;
    targetHeight: number;

    resizedBlob: Blob | null;
    resizedPreview: string | null;
    isProcessing: boolean;
    lockAspectRatio: boolean;
}

export const ImageResizerTool = ({ onBack }: { onBack: () => void }) => {
    const [images, setImages] = useState<ResizableImage[]>([]);
    const [globalFormat, setGlobalFormat] = useState<string>('image/jpeg');
    const [globalQuality, setGlobalQuality] = useState(0.9);

    const fileInputRef = useRef<HTMLInputElement>(null);

    const processImage = async (img: ResizableImage, width: number, height: number, format: string) => {
        return new Promise<ResizableImage>((resolve) => {
            const canvas = document.createElement('canvas');
            const ctx = canvas.getContext('2d');
            const image = new Image();

            image.onload = () => {
                canvas.width = width;
                canvas.height = height;
                ctx?.drawImage(image, 0, 0, width, height);

                const targetFormat = format === 'original' ? img.originalFile.type : format;

                canvas.toBlob((blob) => {
                    if (blob) {
                        const newPreview = URL.createObjectURL(blob);
                        resolve({
                            ...img,
                            targetWidth: width,
                            targetHeight: height,
                            resizedBlob: blob,
                            resizedPreview: newPreview,
                            isProcessing: false
                        });
                    } else {
                        resolve({ ...img, isProcessing: false });
                    }
                }, targetFormat, globalQuality);
            };
            image.src = img.originalPreview;
        });
    };

    const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files) {
            const newFiles = Array.from(e.target.files);

            // We need to load image dimensions first
            const newImagesPromises = newFiles.map(file => new Promise<ResizableImage>((resolve) => {
                const img = new Image();
                const url = URL.createObjectURL(file);
                img.onload = () => {
                    resolve({
                        id: Math.random().toString(36).substr(2, 9),
                        originalFile: file,
                        originalPreview: url,
                        originalWidth: img.width,
                        originalHeight: img.height,
                        targetWidth: img.width,
                        targetHeight: img.height,
                        resizedBlob: null,
                        resizedPreview: null,
                        isProcessing: true,
                        lockAspectRatio: true
                    });
                };
                img.src = url;
            }));

            const newImages = await Promise.all(newImagesPromises);
            setImages(prev => [...prev, ...newImages]);

            // Initial process (no resize, just load)
            const processed = await Promise.all(newImages.map(img => processImage(img, img.originalWidth, img.originalHeight, globalFormat)));
            setImages(prev => [...prev.filter(p => !newImages.find(n => n.id === p.id)), ...processed]);
        }
    };

    const handleDimensionChange = (id: string, dimension: 'width' | 'height', value: number) => {
        setImages(prev => prev.map(img => {
            if (img.id !== id) return img;

            let newWidth = img.targetWidth;
            let newHeight = img.targetHeight;

            if (dimension === 'width') {
                newWidth = value;
                if (img.lockAspectRatio) {
                    const ratio = img.originalHeight / img.originalWidth;
                    newHeight = Math.round(value * ratio);
                }
            } else {
                newHeight = value;
                if (img.lockAspectRatio) {
                    const ratio = img.originalWidth / img.originalHeight;
                    newWidth = Math.round(value * ratio);
                }
            }

            return { ...img, targetWidth: newWidth, targetHeight: newHeight, isProcessing: true };
        }));

        // Debounce resize processing
        // For simplicity in this tool, we'll process on blur or via a "Apply" button? 
        // Or just trigger effect. Let's trigger a timeout.
    };

    const toggleImageLock = (id: string) => {
        setImages(prev => prev.map(img =>
            img.id === id ? { ...img, lockAspectRatio: !img.lockAspectRatio } : img
        ));
    };

    // Effect to process images when targets change (debounced)
    useEffect(() => {
        const timeout = setTimeout(() => {
            const processingImages = images.filter(img => img.isProcessing);
            if (processingImages.length > 0) {
                Promise.all(processingImages.map(img => processImage(img, img.targetWidth, img.targetHeight, globalFormat)))
                    .then(processed => {
                        setImages(prev => prev.map(p => {
                            const updated = processed.find(u => u.id === p.id);
                            return updated || p;
                        }));
                    });
            }
        }, 500);
        return () => clearTimeout(timeout);
    }, [images, globalFormat]);


    const removeImage = (id: string) => {
        setImages(prev => prev.filter(img => img.id !== id));
    };

    const downloadImage = (img: ResizableImage) => {
        if (img.resizedBlob) {
            const url = URL.createObjectURL(img.resizedBlob);
            const link = document.createElement('a');
            link.href = url;
            const ext = globalFormat === 'original' ? img.originalFile.name.split('.').pop() : globalFormat.split('/')[1];
            link.download = `resized-${img.originalFile.name.split('.')[0]}.${ext}`;
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
        }
    };

    return (
        <div className="p-6 max-w-6xl mx-auto animate-fade-in">
            <button
                onClick={onBack}
                className="flex items-center text-gray-500 hover:text-gray-900 dark:hover:text-white mb-6 transition-colors"
            >
                <ArrowLeft size={20} className="mr-2" /> Back to Tools
            </button>

            <header className="mb-8 text-center">
                <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">Advanced Image Resizer</h1>
                <p className="text-gray-600 dark:text-gray-400">
                    Resize images to exact pixel dimensions.
                </p>
            </header>

            <div className="flex flex-col lg:flex-row gap-8">
                {/* Controls (Left) */}
                <div className="w-full lg:w-1/3 space-y-6">
                    <div className="bg-white dark:bg-[#111] p-6 rounded-2xl border border-gray-200 dark:border-white/5 shadow-sm space-y-6">

                        <div className="flex items-center justify-between">
                            <label className="font-medium text-gray-900 dark:text-white">Image Settings</label>
                        </div>

                        <div className="space-y-4">
                            <div>
                                <label className="block text-sm text-gray-600 dark:text-gray-400 mb-2">Output Format</label>
                                <select
                                    value={globalFormat}
                                    onChange={(e) => setGlobalFormat(e.target.value)}
                                    className="w-full px-3 py-2 bg-gray-50 dark:bg-white/5 border border-gray-200 dark:border-white/10 rounded-lg outline-none focus:ring-2 focus:ring-primary-500"
                                >
                                    <option value="original">Original Format</option>
                                    <option value="image/jpeg">JPEG (Best Compression)</option>
                                    <option value="image/png">PNG (Lossless)</option>
                                    <option value="image/webp">WebP (Modern)</option>
                                </select>
                            </div>
                        </div>

                        <div
                            onClick={() => fileInputRef.current?.click()}
                            className="border-2 border-dashed border-gray-300 dark:border-gray-700 rounded-xl p-6 text-center cursor-pointer hover:border-primary-500 hover:bg-primary-50 dark:hover:bg-primary-900/10 transition-all"
                        >
                            <input
                                type="file"
                                ref={fileInputRef}
                                onChange={handleFileSelect}
                                className="hidden"
                                multiple
                                accept="image/jpeg, image/png, image/webp"
                            />
                            <Upload className="mx-auto text-gray-400 mb-2" size={24} />
                            <p className="font-medium text-gray-700 dark:text-gray-300">
                                Add Images
                            </p>
                        </div>
                    </div>
                </div>

                {/* Images List (Right) */}
                <div className="flex-1 space-y-4">
                    {images.length === 0 ? (
                        <div className="h-64 flex flex-col items-center justify-center bg-gray-50 dark:bg-white/5 rounded-2xl border border-dashed border-gray-200 dark:border-white/10 text-gray-400">
                            <ImageIcon size={48} className="mb-4 opacity-50" />
                            <p>No images added</p>
                        </div>
                    ) : (
                        images.map((img) => (
                            <div key={img.id} className="bg-white dark:bg-[#111] p-4 rounded-xl border border-gray-200 dark:border-white/5 flex gap-4 animate-scale-in">
                                <div className="w-24 h-24 shrink-0 bg-gray-100 rounded-lg overflow-hidden relative">
                                    <img src={img.resizedPreview || img.originalPreview} className="w-full h-full object-contain" />
                                </div>

                                <div className="flex-1 space-y-3">
                                    <div className="flex justify-between">
                                        <h4 className="font-medium text-gray-900 dark:text-white truncate max-w-[200px]">{img.originalFile.name}</h4>
                                        <button onClick={() => removeImage(img.id)} className="text-gray-400 hover:text-red-500"><X size={16} /></button>
                                    </div>

                                    <div className="flex items-end gap-3 mb-3">
                                        <div className="flex-1">
                                            <label className="text-xs text-gray-500 block mb-1">Width (px)</label>
                                            <input
                                                type="number"
                                                value={img.targetWidth}
                                                onChange={(e) => handleDimensionChange(img.id, 'width', parseInt(e.target.value) || 0)}
                                                className="w-full px-2 py-1 bg-gray-50 dark:bg-white/5 border border-gray-200 dark:border-white/10 rounded text-sm"
                                            />
                                        </div>

                                        <div className="text-gray-300 pb-2">×</div>

                                        <div className="flex-1">
                                            <label className="text-xs text-gray-500 block mb-1">Height (px)</label>
                                            <input
                                                type="number"
                                                value={img.targetHeight}
                                                onChange={(e) => handleDimensionChange(img.id, 'height', parseInt(e.target.value) || 0)}
                                                className="w-full px-2 py-1 bg-gray-50 dark:bg-white/5 border border-gray-200 dark:border-white/10 rounded text-sm"
                                            />
                                        </div>
                                    </div>

                                    <div className="flex justify-between items-center text-xs text-gray-500">
                                        <div className="flex items-center gap-3">
                                            <span>Original: {img.originalWidth}×{img.originalHeight}</span>

                                            <div className="flex items-center gap-2 pl-3 border-l border-gray-200 dark:border-gray-800">
                                                <button
                                                    onClick={() => toggleImageLock(img.id)}
                                                    className={`w-8 h-4 rounded-full transition-colors relative ${img.lockAspectRatio ? 'bg-primary-600' : 'bg-gray-200 dark:bg-gray-700'
                                                        }`}
                                                >
                                                    <div className={`absolute top-0.5 left-0.5 w-3 h-3 bg-white rounded-full shadow-sm transition-transform ${img.lockAspectRatio ? 'translate-x-4' : 'translate-x-0'
                                                        }`} />
                                                </button>
                                                <span>Ratio Lock</span>
                                            </div>
                                        </div>

                                        {img.isProcessing ? (
                                            <span className="text-blue-500 flex items-center gap-1"><RefreshCw size={10} className="animate-spin" /> Processing</span>
                                        ) : (
                                            <button
                                                onClick={() => downloadImage(img)}
                                                className="text-primary-600 font-medium hover:underline"
                                            >
                                                Download
                                            </button>
                                        )}
                                    </div>
                                </div>
                            </div>
                        ))
                    )}
                </div>
            </div>
        </div>
    );
};
