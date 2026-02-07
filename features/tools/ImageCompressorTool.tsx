import { ArrowLeft, Download, Image as ImageIcon, Upload, X } from 'lucide-react';
import React, { useRef, useState } from 'react';

interface CompressedImage {
    id: string;
    originalFile: File;
    originalPreview: string;
    compressedBlob: Blob | null;
    compressedPreview: string | null;
    quality: number;
    scale: number;
    format: string;
    originalSize: number;
    compressedSize: number;
    isProcessing: boolean;
}

export const ImageCompressorTool = ({ onBack }: { onBack: () => void }) => {
    const [images, setImages] = useState<CompressedImage[]>([]);
    const [globalQuality, setGlobalQuality] = useState(0.8);
    const [globalScale, setGlobalScale] = useState(0.8); // Default 80% size
    const [globalFormat, setGlobalFormat] = useState<string>('image/jpeg'); // Default to JPEG for compression

    const fileInputRef = useRef<HTMLInputElement>(null);

    const formatSize = (bytes: number) => {
        if (bytes === 0) return '0 B';
        const k = 1024;
        const sizes = ['B', 'KB', 'MB', 'GB'];
        const i = Math.floor(Math.log(bytes) / Math.log(k));
        return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
    };

    const compressImage = async (img: CompressedImage, quality: number, scale: number, format: string) => {
        return new Promise<CompressedImage>((resolve) => {
            const canvas = document.createElement('canvas');
            const ctx = canvas.getContext('2d');
            const image = new Image();

            image.onload = () => {
                // Resize dimensions
                const width = Math.floor(image.width * scale);
                const height = Math.floor(image.height * scale);

                canvas.width = width;
                canvas.height = height;
                ctx?.drawImage(image, 0, 0, width, height);

                // Determine format
                const targetFormat = format === 'original' ? img.originalFile.type : format;

                canvas.toBlob((blob) => {
                    if (blob) {
                        const newPreview = URL.createObjectURL(blob);
                        resolve({
                            ...img,
                            compressedBlob: blob,
                            compressedPreview: newPreview,
                            compressedSize: blob.size,
                            quality,
                            scale,
                            format,
                            isProcessing: false
                        });
                    } else {
                        resolve({ ...img, isProcessing: false });
                    }
                }, targetFormat, quality);
            };
            image.src = img.originalPreview;
        });
    };

    const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files) {
            const newFiles = Array.from(e.target.files);
            const newImages: CompressedImage[] = newFiles.map(file => ({
                id: Math.random().toString(36).substr(2, 9),
                originalFile: file,
                originalPreview: URL.createObjectURL(file),
                compressedBlob: null,
                compressedPreview: null,
                quality: globalQuality,
                scale: globalScale,
                format: globalFormat,
                originalSize: file.size,
                compressedSize: 0,
                isProcessing: true
            }));

            setImages(prev => [...prev, ...newImages]);

            // Process immediately
            for (let i = 0; i < newImages.length; i++) {
                const processed = await compressImage(newImages[i], globalQuality, globalScale, globalFormat);
                setImages(prev => prev.map(img => img.id === processed.id ? processed : img));
            }
        }
    };

    const updateAllImages = async (newQuality: number, newScale: number, newFormat: string) => {
        setImages(prev => prev.map(img => ({ ...img, isProcessing: true })));
        const processedImages = await Promise.all(images.map(img => compressImage(img, newQuality, newScale, newFormat)));
        setImages(processedImages);
    };

    const handleQualityChange = (newQuality: number) => {
        setGlobalQuality(newQuality);
        updateAllImages(newQuality, globalScale, globalFormat);
    };

    const handleScaleChange = (newScale: number) => {
        setGlobalScale(newScale);
        updateAllImages(globalQuality, newScale, globalFormat);
    };

    const handleFormatChange = (newFormat: string) => {
        setGlobalFormat(newFormat);
        updateAllImages(globalQuality, globalScale, newFormat);
    };

    const removeImage = (id: string) => {
        setImages(prev => prev.filter(img => img.id !== id));
    };

    const downloadImage = (img: CompressedImage) => {
        if (img.compressedBlob) {
            const url = URL.createObjectURL(img.compressedBlob);
            const link = document.createElement('a');
            link.href = url;

            // Determine extension
            const ext = img.format === 'original'
                ? img.originalFile.name.split('.').pop()
                : img.format.split('/')[1];

            const name = img.originalFile.name.substring(0, img.originalFile.name.lastIndexOf('.'));
            link.download = `compressed-${name}.${ext}`;

            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
        }
    };

    const downloadAll = () => {
        images.forEach(img => downloadImage(img));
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
                <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">Image Compressor</h1>
                <p className="text-gray-600 dark:text-gray-400">
                    Reduce image size by adjusting dimensions, quality, and format.
                </p>
            </header>

            <div className="flex flex-col lg:flex-row gap-8">
                {/* Controls Area (Left/Top) */}
                <div className="w-full lg:w-1/3 space-y-6">
                    <div className="bg-white dark:bg-[#111] p-6 rounded-2xl border border-gray-200 dark:border-white/5 shadow-sm space-y-6">

                        {/* Quality Slider */}
                        <section>
                            <label className="flex justify-between text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                <span>Quality Level</span>
                                <span>{Math.round(globalQuality * 100)}%</span>
                            </label>
                            <input
                                type="range"
                                min="0.1"
                                max="1.0"
                                step="0.1"
                                value={globalQuality}
                                onChange={(e) => handleQualityChange(parseFloat(e.target.value))}
                                className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-primary-600"
                            />
                        </section>

                        {/* Scale Slider */}
                        <section>
                            <label className="flex justify-between text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                <span>Resize Dimensions</span>
                                <span>{Math.round(globalScale * 100)}%</span>
                            </label>
                            <input
                                type="range"
                                min="0.1"
                                max="1.0"
                                step="0.1"
                                value={globalScale}
                                onChange={(e) => handleScaleChange(parseFloat(e.target.value))}
                                className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-primary-600"
                            />
                            <div className="text-xs text-gray-400 mt-1">
                                Reduce width/height to save more space.
                            </div>
                        </section>

                        {/* Format Selector */}
                        <section>
                            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                Output Format
                            </label>
                            <div className="grid grid-cols-2 gap-2">
                                {['original', 'image/jpeg', 'image/png', 'image/webp'].map(fmt => (
                                    <button
                                        key={fmt}
                                        onClick={() => handleFormatChange(fmt)}
                                        className={`p-2 text-sm rounded-lg border transition-all ${globalFormat === fmt
                                                ? 'bg-primary-50 dark:bg-primary-900/20 border-primary-600 text-primary-600'
                                                : 'bg-white dark:bg-white/5 border-gray-200 dark:border-white/10 hover:border-gray-300'
                                            }`}
                                    >
                                        {fmt === 'original' ? 'Original' : fmt.split('/')[1].toUpperCase()}
                                    </button>
                                ))}
                            </div>
                            <div className="text-xs text-gray-400 mt-2">
                                JPEG offers best compression. WebP is modern & small.
                            </div>
                        </section>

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

                        {images.length > 0 && (
                            <button
                                onClick={downloadAll}
                                className="w-full py-3 bg-primary-600 text-white rounded-xl font-medium hover:bg-primary-700 transition-all flex items-center justify-center gap-2"
                            >
                                <Download size={20} /> Download All
                            </button>
                        )}
                    </div>
                </div>

                {/* Images Grid (Right/Bottom) */}
                <div className="flex-1">
                    {images.length === 0 ? (
                        <div className="h-full min-h-[400px] flex flex-col items-center justify-center bg-gray-50 dark:bg-white/5 rounded-2xl border border-dashed border-gray-200 dark:border-white/10 text-gray-400">
                            <ImageIcon size={48} className="mb-4 opacity-50" />
                            <p>No images selected</p>
                        </div>
                    ) : (
                        <div className="space-y-4">
                            {images.map((img) => (
                                <div key={img.id} className="bg-white dark:bg-[#111] p-4 rounded-xl border border-gray-200 dark:border-white/5 flex items-center gap-4 animate-scale-in">
                                    <div className="w-20 h-20 shrink-0 bg-gray-100 rounded-lg overflow-hidden relative">
                                        <img src={img.compressedPreview || img.originalPreview} className="w-full h-full object-cover" />
                                        {img.isProcessing && (
                                            <div className="absolute inset-0 bg-black/50 flex items-center justify-center">
                                                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                                            </div>
                                        )}
                                    </div>

                                    <div className="flex-1 min-w-0">
                                        <div className="flex justify-between mb-1">
                                            <h4 className="font-medium text-gray-900 dark:text-white truncate" title={img.originalFile.name}>{img.originalFile.name}</h4>
                                            <button onClick={() => removeImage(img.id)} className="text-gray-400 hover:text-red-500"><X size={18} /></button>
                                        </div>

                                        <div className="flex items-center gap-4 text-sm">
                                            <div>
                                                <span className="text-gray-500 block text-xs">Original</span>
                                                <span className="font-mono text-gray-900 dark:text-white">{formatSize(img.originalSize)}</span>
                                            </div>
                                            <div className="text-gray-300">→</div>
                                            <div>
                                                <span className="text-gray-500 block text-xs">Compressed</span>
                                                <span className="font-bold text-green-600 dark:text-green-400">{formatSize(img.compressedSize)}</span>
                                            </div>
                                            <div className="ml-auto">
                                                <span className="text-xs px-2 py-1 bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400 rounded-full">
                                                    -{Math.round(((img.originalSize - img.compressedSize) / img.originalSize) * 100)}%
                                                </span>
                                            </div>
                                        </div>
                                    </div>

                                    <button
                                        onClick={() => downloadImage(img)}
                                        className="p-3 bg-gray-100 dark:bg-white/5 rounded-lg hover:bg-gray-200 dark:hover:bg-white/10 text-primary-600 transition-colors"
                                        title="Download"
                                    >
                                        <Download size={20} />
                                    </button>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};
