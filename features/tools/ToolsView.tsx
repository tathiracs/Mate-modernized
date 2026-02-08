import {
    Calculator as Calculators,
    FileText,
    Image as ImageIcon,
    Info,
    Settings,
    WifiOff
} from 'lucide-react';
import { useState } from 'react';
import { GpaCalculatorTool } from './GpaCalculatorTool';
import { ImageCompressorTool } from './ImageCompressorTool';
import { ImageResizerTool } from './ImageResizerTool';
import { ImageToPdfTool } from './ImageToPdfTool';
import { QrCodeGeneratorTool } from './QrCodeGeneratorTool';
import { TextToPdfTool } from './TextToPdfTool';

type ToolType = 'dashboard' | 'image-to-pdf' | 'text-to-pdf' | 'compress' | 'gpa' | 'resize' | 'qrcode';

export const ToolsView = () => {
    const [currentTool, setCurrentTool] = useState<ToolType>('dashboard');
    const [showTooltip, setShowTooltip] = useState(false);

    const renderTool = () => {
        switch (currentTool) {
            case 'image-to-pdf':
                return <ImageToPdfTool onBack={() => setCurrentTool('dashboard')} />;
            case 'text-to-pdf':
                return <TextToPdfTool onBack={() => setCurrentTool('dashboard')} />;
            case 'compress':
                return <ImageCompressorTool onBack={() => setCurrentTool('dashboard')} />;
            case 'gpa':
                return <GpaCalculatorTool onBack={() => setCurrentTool('dashboard')} />;
            case 'resize':
                return <ImageResizerTool onBack={() => setCurrentTool('dashboard')} />;
            case 'qrcode':
                return <QrCodeGeneratorTool onBack={() => setCurrentTool('dashboard')} />;
            default:
                return (
                    <div className="p-6 max-w-6xl mx-auto animate-fade-in">
                        <header className="mb-8">
                            <div className="flex items-center gap-3 mb-2">
                                <div className="p-3 bg-primary-600 rounded-xl shadow-lg shadow-primary-600/20">
                                    <Settings className="text-white" size={24} />
                                </div>
                                <h1 className="text-2xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
                                    Offline Tools
                                    <div className="relative inline-block">
                                        <div
                                            className="cursor-pointer"
                                            onMouseEnter={() => setShowTooltip(true)}
                                            onMouseLeave={() => setShowTooltip(false)}
                                            onClick={() => setShowTooltip(!showTooltip)}
                                        >
                                            <Info size={18} className="text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300 transition-colors" />
                                        </div>
                                        {showTooltip && (
                                            <div className="absolute left-0 top-full mt-2 w-72 bg-gray-900 dark:bg-gray-800 text-white text-sm rounded-lg shadow-xl p-3 z-50 animate-fade-in">
                                                <div className="flex items-start gap-2">
                                                    <WifiOff size={16} className="flex-shrink-0 mt-0.5" />
                                                    <p>All tools run 100% offline on your device. No data is uploaded.</p>
                                                </div>
                                                <div className="absolute -top-1 left-4 w-2 h-2 bg-gray-900 dark:bg-gray-800 rotate-45"></div>
                                            </div>
                                        )}
                                    </div>
                                </h1>
                            </div>
                        </header>

                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                            {/* Image to PDF Card */}
                            <div
                                onClick={() => setCurrentTool('image-to-pdf')}
                                className="group bg-white p-6 rounded-2xl border border-gray-200 dark:border-white/5 hover:border-primary-600/50 cursor-pointer transition-all hover:shadow-xl hover:-translate-y-1"
                            >
                                <div className="w-12 h-12 rounded-lg bg-blue-50 dark:bg-blue-900/20 text-blue-600 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                                    <ImageIcon size={24} />
                                </div>
                                <h3 className="text-lg font-bold text-gray-900 mb-2">Image to PDF</h3>
                                <p className="text-sm text-gray-500">
                                    Convert multiple images into a single PDF document. Rearrange, resize, and download instantly.
                                </p>
                            </div>

                            {/* Text to PDF Card */}
                            <div
                                onClick={() => setCurrentTool('text-to-pdf')}
                                className="group bg-white p-6 rounded-2xl border border-gray-200 dark:border-white/5 hover:border-primary-600/50 cursor-pointer transition-all hover:shadow-xl hover:-translate-y-1"
                            >
                                <div className="w-12 h-12 rounded-lg bg-green-50 dark:bg-green-900/20 text-green-600 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                                    <FileText size={24} />
                                </div>
                                <h3 className="text-lg font-bold text-gray-900 mb-2">Text to PDF</h3>
                                <p className="text-sm text-gray-500">
                                    Write notes or paste text to generate a clean, formatted PDF document.
                                </p>
                            </div>

                            {/* Image Compressor Card */}
                            <div
                                onClick={() => setCurrentTool('compress')}
                                className="group bg-white p-6 rounded-2xl border border-gray-200 dark:border-white/5 hover:border-primary-600/50 cursor-pointer transition-all hover:shadow-xl hover:-translate-y-1"
                            >
                                <div className="w-12 h-12 rounded-lg bg-orange-50 dark:bg-orange-900/20 text-orange-600 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                                    <ImageIcon size={24} />
                                </div>
                                <h3 className="text-lg font-bold text-gray-900 mb-2">Compress Image</h3>
                                <p className="text-sm text-gray-500">
                                    Reduce image file size instantly. Adjust compression quality to save space.
                                </p>
                            </div>

                            {/* GPA Calculator Card */}
                            <div
                                onClick={() => setCurrentTool('gpa')}
                                className="group bg-white p-6 rounded-2xl border border-gray-200 dark:border-white/5 hover:border-primary-600/50 cursor-pointer transition-all hover:shadow-xl hover:-translate-y-1"
                            >
                                <div className="w-12 h-12 rounded-lg bg-purple-50 dark:bg-purple-900/20 text-purple-600 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                                    <Calculators size={24} />
                                </div>
                                <h3 className="text-lg font-bold text-gray-900 mb-2">GPA Calculator</h3>
                                <p className="text-sm text-gray-500">
                                    Calculate your Semester and Cumulative GPA. Auto-saves your progress.
                                </p>
                            </div>

                            {/* Image Resizer Card */}
                            <div
                                onClick={() => setCurrentTool('resize')}
                                className="group bg-white p-6 rounded-2xl border border-gray-200 dark:border-white/5 hover:border-primary-600/50 cursor-pointer transition-all hover:shadow-xl hover:-translate-y-1"
                            >
                                <div className="w-12 h-12 rounded-lg bg-pink-50 dark:bg-pink-900/20 text-pink-600 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                                    <ImageIcon size={24} />
                                </div>
                                <h3 className="text-lg font-bold text-gray-900 mb-2">Advanced Resizer</h3>
                                <p className="text-sm text-gray-500">
                                    Scale images to exact custom resolutions. Lock aspect ratio or crop freely.
                                </p>
                            </div>

                            {/* QR Code Generator Card */}
                            <div
                                onClick={() => setCurrentTool('qrcode')}
                                className="group bg-white p-6 rounded-2xl border border-gray-200 dark:border-white/5 hover:border-primary-600/50 cursor-pointer transition-all hover:shadow-xl hover:-translate-y-1"
                            >
                                <div className="w-12 h-12 rounded-lg bg-teal-50 dark:bg-teal-900/20 text-teal-600 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                                    <div className="relative">
                                        <div className="absolute top-0 right-0 w-2 h-2 bg-teal-500 rounded-full animate-ping" />
                                        <div className="w-6 h-6 border-2 border-current rounded-md flex items-center justify-center">
                                            <div className="w-2 h-2 bg-current rounded-[1px]" />
                                        </div>
                                    </div>
                                </div>
                                <h3 className="text-lg font-bold text-gray-900 mb-2">QR Generator</h3>
                                <p className="text-sm text-gray-500">
                                    Create custom QR codes with logos, colors, and designs. Download in high quality.
                                </p>
                            </div>
                        </div>
                    </div>
                );
        }
    };

    return (
        <div className="flex-1 overflow-y-auto">
            {renderTool()}
        </div>
    );
};
