import { ArrowLeft, Download, Upload } from 'lucide-react';
import { QRCodeCanvas } from 'qrcode.react';
import React, { useRef, useState } from 'react';

export const QrCodeGeneratorTool = ({ onBack }: { onBack: () => void }) => {
    const [text, setText] = useState('https://example.com');
    const [fgColor, setFgColor] = useState('#000000');
    const [bgColor, setBgColor] = useState('#ffffff');
    const [size, setSize] = useState(300);
    const [logo, setLogo] = useState<string | null>(null);
    const [level, setLevel] = useState<'L' | 'M' | 'Q' | 'H'>('M');

    const qrRef = useRef<HTMLDivElement>(null);
    const logoInputRef = useRef<HTMLInputElement>(null);

    const handleLogoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files[0]) {
            const reader = new FileReader();
            reader.onload = (e) => {
                if (e.target?.result && typeof e.target.result === 'string') {
                    setLogo(e.target.result);
                }
            };
            reader.readAsDataURL(e.target.files[0]);
        }
    };

    const downloadQr = (format: 'png') => {
        const canvas = qrRef.current?.querySelector('canvas');
        if (canvas) {
            const url = canvas.toDataURL(`image/${format}`);
            const link = document.createElement('a');
            link.href = url;
            link.download = `qrcode-${Date.now()}.${format}`;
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
                <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">QR Code Generator</h1>
                <p className="text-gray-600 dark:text-gray-400">
                    Create custom QR codes with logos, colors, and high-resolution output.
                </p>
            </header>

            <div className="flex flex-col lg:flex-row gap-8">
                {/* Controls (Left) */}
                <div className="w-full lg:w-1/3 space-y-6">
                    <div className="bg-white dark:bg-[#111] p-6 rounded-2xl border border-gray-200 dark:border-white/5 shadow-sm space-y-6">

                        <div>
                            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Content</label>
                            <textarea
                                value={text}
                                onChange={(e) => setText(e.target.value)}
                                placeholder="Enter URL or text here..."
                                className="w-full px-4 py-3 bg-gray-50 dark:bg-white/5 border border-gray-200 dark:border-white/10 rounded-xl focus:ring-2 focus:ring-primary-500 outline-none transition-all h-32 resize-none"
                            />
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Foreground</label>
                                <div className="flex items-center gap-2">
                                    <input
                                        type="color"
                                        value={fgColor}
                                        onChange={(e) => setFgColor(e.target.value)}
                                        className="w-10 h-10 rounded-lg cursor-pointer border-none bg-transparent"
                                    />
                                    <span className="text-xs text-gray-500 font-mono">{fgColor}</span>
                                </div>
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Background</label>
                                <div className="flex items-center gap-2">
                                    <input
                                        type="color"
                                        value={bgColor}
                                        onChange={(e) => setBgColor(e.target.value)}
                                        className="w-10 h-10 rounded-lg cursor-pointer border-none bg-transparent"
                                    />
                                    <span className="text-xs text-gray-500 font-mono">{bgColor}</span>
                                </div>
                            </div>
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Error Correction</label>
                            <div className="grid grid-cols-4 gap-2">
                                {['L', 'M', 'Q', 'H'].map((l) => (
                                    <button
                                        key={l}
                                        onClick={() => setLevel(l as any)}
                                        className={`py-2 rounded-lg text-sm font-medium transition-all ${level === l
                                                ? 'bg-primary-600 text-white shadow-lg shadow-primary-600/20'
                                                : 'bg-gray-100 dark:bg-white/5 text-gray-600 dark:text-gray-400 hover:bg-gray-200 dark:hover:bg-white/10'
                                            }`}
                                    >
                                        {l}
                                    </button>
                                ))}
                            </div>
                            <p className="text-xs text-gray-400 mt-2">
                                Higher levels allow for more damage/logos but darker codes.
                            </p>
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Logo (Optional)</label>
                            <div
                                onClick={() => logoInputRef.current?.click()}
                                className="border-2 border-dashed border-gray-300 dark:border-gray-700 rounded-xl p-4 text-center cursor-pointer hover:border-primary-500 hover:bg-primary-50 dark:hover:bg-primary-900/10 transition-all flex items-center justify-center gap-2 h-16"
                            >
                                <input
                                    type="file"
                                    ref={logoInputRef}
                                    onChange={handleLogoUpload}
                                    className="hidden"
                                    accept="image/*"
                                />
                                {logo ? (
                                    <>
                                        <img src={logo} className="h-full w-auto object-contain" />
                                        <span className="text-sm text-primary-600 font-medium">Change</span>
                                    </>
                                ) : (
                                    <>
                                        <Upload size={18} className="text-gray-400" />
                                        <span className="text-sm text-gray-500">Upload Logo</span>
                                    </>
                                )}
                            </div>
                            {logo && (
                                <button onClick={() => setLogo(null)} className="text-xs text-red-500 hover:underline mt-1 w-full text-right">Remove Logo</button>
                            )}
                        </div>

                    </div>
                </div>

                {/* Preview (Right) */}
                <div className="flex-1 flex flex-col">
                    <div className="flex-1 bg-gray-100 dark:bg-[#0a0a0a] rounded-3xl border border-gray-200 dark:border-white/5 flex items-center justify-center p-8 relative overflow-hidden">
                        <div className="absolute inset-0 bg-[linear-gradient(to_right,#80808012_1px,transparent_1px),linear-gradient(to_bottom,#80808012_1px,transparent_1px)] bg-[size:24px_24px]"></div>

                        <div
                            ref={qrRef}
                            className="bg-white p-4 rounded-xl shadow-2xl animate-scale-in"
                        >
                            <QRCodeCanvas
                                value={text}
                                size={size}
                                bgColor={bgColor}
                                fgColor={fgColor}
                                level={level}
                                includeMargin={true}
                                imageSettings={logo ? {
                                    src: logo,
                                    x: undefined,
                                    y: undefined,
                                    height: size * 0.2,
                                    width: size * 0.2,
                                    excavate: true,
                                } : undefined}
                            />
                        </div>
                    </div>

                    <div className="mt-6 flex justify-center gap-4">
                        <button
                            onClick={() => downloadQr('png')}
                            className="px-8 py-4 bg-primary-600 text-white rounded-xl font-bold text-lg hover:bg-primary-700 transition-all flex items-center gap-2 shadow-lg shadow-primary-600/30 hover:shadow-primary-600/40 hover:-translate-y-1"
                        >
                            <Download size={24} /> Download PNG
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};
