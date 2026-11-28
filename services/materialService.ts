import { Material, User } from '../types';
import { api, pathId } from './apiClient';
import { mapMaterial } from './apiMappers';

export const uploadMaterial = async (
    file: File, title: string, subject: string, description: string, tags: string[],
    _user: User, extractedText: string | null = null
): Promise<Material> => {
    const upload = await api.post<{ signed_url: string; storage_path: string; download_url: string }>(
        '/api/storage/upload-url', { file_name: file.name, content_type: file.type || 'application/octet-stream' }
    );
    const response = await fetch(upload.signed_url, {
        method: 'PUT', body: file,
        headers: { 'Content-Type': file.type || 'application/octet-stream' }
    });
    if (!response.ok) throw new Error(`File upload failed (${response.status}).`);
    return mapMaterial(await api.post('/api/materials', {
        title, subject, description, tags, storage_path: upload.storage_path,
        download_url: upload.download_url,
        file_type: file.name.split('.').pop()?.toLowerCase() || 'unknown',
        extracted_text: extractedText
    }));
};

export const getMaterials = async (limitCount = 50): Promise<Material[]> =>
    (await api.get<unknown[]>(`/api/materials?limit=${limitCount}`)).map(mapMaterial);
export const refreshMaterials = () => getMaterials();
export const getMaterial = async (id: string) => mapMaterial(await api.get(`/api/materials/${pathId(id)}`));

export const downloadMaterial = async (material: Material): Promise<void> => {
    const response = await fetch(material.downloadUrl);
    if (!response.ok) throw new Error(`File download failed (${response.status}).`);
    const blob = await response.blob();
    await api.post(`/api/materials/${pathId(material.id)}/download`);
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${material.title.replace(/[^a-z0-9]/gi, '_')}.${material.fileType}`;
    document.body.appendChild(link);
    link.click();
    setTimeout(() => { link.remove(); URL.revokeObjectURL(url); }, 100);
};

export const incrementViewCount = (id: string) => api.post(`/api/materials/${pathId(id)}/view`);
export const upvoteMaterial = (id: string, _userId?: string) => api.post(`/api/materials/${pathId(id)}/upvote`);
export const rateMaterial = (id: string, _userId: string, rating: number) =>
    api.post(`/api/materials/${pathId(id)}/rate`, { rating });
export const getUserRating = async (id: string, _userId?: string): Promise<number | null> =>
    (await api.get<{ rating: number | null }>(`/api/materials/${pathId(id)}/rating`)).rating;
export const deleteMaterial = (id: string, _userId?: string) => api.delete(`/api/materials/${pathId(id)}`);
export const getExtractedContent = async (id: string): Promise<string | null> =>
    (await api.get<{ content: string | null }>(`/api/materials/${pathId(id)}/content`)).content;
export const saveExtractedContent = (id: string, content: string) =>
    api.put(`/api/materials/${pathId(id)}/content`, { content });

export const getOrExtractContent = async (material: Material): Promise<string> => {
    // 1. Return cached content if available
    if (material.extractedContent && material.extractedContent.length > 50) {
        return material.extractedContent;
    }

    // 2. Mock content check (ignore placeholders)
    if (material.content && material.content !== "AI Analysis pending..." && material.content.length > 50) {
        return material.content;
    }

    // 3. Extract on demand
    console.log("Extracting content on-demand for:", material.title);
    try {
        const response = await fetch(material.downloadUrl);
        if (!response.ok) throw new Error('Failed to download material content.');
        const arrayBuffer = await response.arrayBuffer();
        let text = "";

        const fileType = material.fileType?.toLowerCase();

        if (fileType === 'pdf') {
            const { extractTextFromPDF } = await import('../utils/pdfExtractor');
            text = await extractTextFromPDF(arrayBuffer);
        } else if (fileType === 'docx') {
            const { extractTextFromDocx } = await import('../utils/officeExtractor');
            text = await extractTextFromDocx(arrayBuffer);
        } else if (fileType === 'pptx') {
            const { extractTextFromPptx } = await import('../utils/officeExtractor');
            text = await extractTextFromPptx(arrayBuffer);
        } else if (fileType === 'txt') {
            text = new TextDecoder().decode(arrayBuffer);
        }

        if (text && text.length > 0) {
            // Cache it!
            await saveExtractedContent(material.id, text);
            return text;
        }

    } catch (error) {
        console.error("On-demand extraction failed:", error);
    }

    return "Content could not be extracted. Please try downloading the file.";
};
