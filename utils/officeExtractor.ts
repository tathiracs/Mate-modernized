import JSZip from 'jszip';

/**
 * Extract raw text from a DOCX file (Word)
 * DOCX is a ZIP containing XML files. Text is in word/document.xml
 */
export const extractTextFromDocx = async (file: File | ArrayBuffer): Promise<string> => {
    try {
        const zip = await JSZip.loadAsync(file);
        const docXml = await zip.file("word/document.xml")?.async("string");

        if (!docXml) {
            throw new Error("Invalid DOCX: word/document.xml not found");
        }

        // Simple XML tag stripping to get text
        // <w:t> contains text
        const parser = new DOMParser();
        const xmlDoc = parser.parseFromString(docXml, "text/xml");
        const paragraphs = xmlDoc.getElementsByTagName("w:p");

        let fullText = "";

        for (let i = 0; i < paragraphs.length; i++) {
            const p = paragraphs[i];
            const texts = p.getElementsByTagName("w:t");
            for (let j = 0; j < texts.length; j++) {
                fullText += texts[j].textContent;
            }
            fullText += "\n";
        }

        return fullText;
    } catch (error) {
        console.error("DOCX Extraction Error:", error);
        throw new Error("Failed to read DOCX file.");
    }
};

/**
 * Extract raw text from a PPTX file (PowerPoint)
 * PPTX is a ZIP. Text is in ppt/slides/slideX.xml
 */
export const extractTextFromPptx = async (file: File | ArrayBuffer): Promise<string> => {
    try {
        const zip = await JSZip.loadAsync(file);
        const slideFiles = Object.keys(zip.files).filter(path => path.startsWith("ppt/slides/slide") && path.endsWith(".xml"));

        // Sort slides by number (not guaranteed by file listing, usually slide1, slide2...)
        // Simple numeric sort on extracted number
        slideFiles.sort((a, b) => {
            const numA = parseInt(a.match(/slide(\d+)\.xml/)?.[1] || "0");
            const numB = parseInt(b.match(/slide(\d+)\.xml/)?.[1] || "0");
            return numA - numB;
        });

        let fullText = "";

        for (const slidePath of slideFiles) {
            const slideXml = await zip.file(slidePath)?.async("string");
            if (slideXml) {
                const parser = new DOMParser();
                const xmlDoc = parser.parseFromString(slideXml, "text/xml");
                // Text in PPTX is often in <a:t>
                const texts = xmlDoc.getElementsByTagName("a:t");

                let slideText = "";
                for (let i = 0; i < texts.length; i++) {
                    slideText += texts[i].textContent + " ";
                }
                fullText += `--- Slide ---\n${slideText}\n\n`;
            }
        }

        return fullText;

    } catch (error) {
        console.error("PPTX Extraction Error:", error);
        throw new Error("Failed to read PPTX file.");
    }
};
