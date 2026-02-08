import * as pdfjsLib from 'pdfjs-dist';

// Import worker directly for Vite
// @ts-ignore - Vite worker import
import pdfWorker from 'pdfjs-dist/build/pdf.worker?url';

// Set worker source to local bundle
pdfjsLib.GlobalWorkerOptions.workerSrc = pdfWorker;

export const extractTextFromPDF = async (source: string | ArrayBuffer): Promise<string> => {
    try {
        const loadingTask = pdfjsLib.getDocument(source instanceof ArrayBuffer ? { data: source } : source);
        const pdf = await loadingTask.promise;
        let fullText = '';

        // Limit pages to avoid huge memory usage/time
        // Most study materials (notes) are < 50 pages.
        const maxPages = Math.min(pdf.numPages, 20);

        for (let i = 1; i <= maxPages; i++) {
            const page = await pdf.getPage(i);
            const textContent = await page.getTextContent();
            const pageText = textContent.items.map((item: any) => item.str).join(' ');
            fullText += pageText + '\n\n';
        }

        return fullText;
    } catch (error) {
        console.error("Error extracting PDF text:", error);
        throw new Error("Failed to read PDF file.");
    }
};
