import { addDoc, arrayUnion, collection, doc, getDoc, getDocs, increment, limit, onSnapshot, orderBy, query, runTransaction, serverTimestamp, updateDoc } from 'firebase/firestore';
import { getDownloadURL, ref, uploadBytes } from 'firebase/storage';
import { Material, User } from '../types';
import { db, storage } from './firebase';

export const uploadMaterial = async (
    file: File,
    title: string,
    subject: string,
    description: string,
    tags: string[],
    user: User,
    extractedText: string | null = null
): Promise<Material> => {
    try {
        // 1. Create a reference to storage
        // Path: uploads/{userId}/{timestamp}_{filename}
        const timestamp = Date.now();
        const storagePath = `uploads/${user.id}/${timestamp}_${file.name}`;
        const storageRef = ref(storage, storagePath);

        // 2. Upload file
        const snapshot = await uploadBytes(storageRef, file);
        const downloadUrl = await getDownloadURL(snapshot.ref);

        // 3. Create Firestore Document
        const materialData = {
            title,
            subject,
            description,
            tags,

            // Denormalized Author Data
            authorId: user.id,
            authorName: user.name,
            authorUniversity: user.university,
            authorRole: user.role,

            // File Data
            fileType: file.name.split('.').pop()?.toLowerCase() || 'unknown',
            downloadUrl,
            storagePath,
            uploadDate: new Date().toISOString(), // Use serverTimestamp() for strict sorting if needed, but string is easier for UI initially

            // Metrics
            upvotes: 0,
            views: 0,
            downloads: 0,

            // AI Content (Cached)
            extractedContent: extractedText,
            content: "AI Analysis pending...", // Placeholder for backward compatibility

            createdAt: serverTimestamp()
        };

        const docRef = await addDoc(collection(db, 'materials'), materialData);

        // Award karma to uploader
        try {
            const { incrementUserKarma } = await import('./userService');
            const { logUserActivity } = await import('./activityService');

            await Promise.all([
                incrementUserKarma(user.id, 150),
                logUserActivity(
                    user.id,
                    'upload',
                    `Uploaded ${title}`,
                    subject,
                    docRef.id
                )
            ]);
        } catch (error) {
            console.error("Error awarding upload karma:", error);
            // Don't fail the upload if karma update fails
        }

        // 4. Return the complete object
        return {
            id: docRef.id,
            ...materialData,
            // Reconstruct author object for UI compatibility if needed, though we should prefer flat fields
            author: user
        } as unknown as Material;

    } catch (error) {
        console.error("Error uploading material:", error);
        throw error;
    }
};

export const getMaterials = async (limitCount = 20): Promise<Material[]> => {
    try {
        const q = query(
            collection(db, 'materials'),
            orderBy('createdAt', 'desc'),
            limit(limitCount)
        );

        const querySnapshot = await getDocs(q);
        return querySnapshot.docs.map(doc => ({
            id: doc.id,
            ...doc.data(),
            // Map flat fields to nested author object for UI compatibility if needed
            author: {
                id: doc.data().authorId,
                name: doc.data().authorName,
                university: doc.data().authorUniversity,
                role: doc.data().authorRole,
                karma: 0, // Not stored on material
                badges: [], // Not stored
            }
        })) as Material[];
    } catch (error) {
        console.error("Error fetching materials:", error);
        return [];
    }
};


export const subscribeToMaterials = (onUpdate: (materials: Material[]) => void) => {
    const q = query(
        collection(db, 'materials'),
        orderBy('createdAt', 'desc'),
        limit(50)
    );

    return onSnapshot(q, (snapshot) => {
        const materials = snapshot.docs.map(doc => {
            const data = doc.data();
            return {
                id: doc.id,
                ...data,
                author: {
                    id: data.authorId,
                    name: data.authorName,
                    university: data.authorUniversity,
                    role: data.authorRole,
                    karma: 0,
                    badges: []
                }
            } as Material;
        });
        onUpdate(materials);
    });
};

/**
 * Download a material file and increment the download count
 * @param material - The material to download
 * @returns Promise that resolves when download is complete
 */
export const downloadMaterial = async (material: Material): Promise<void> => {
    try {
        // 1. Fetch the file as a blob
        // This avoids opening a new tab and forces a download behavior
        const response = await fetch(material.downloadUrl);
        if (!response.ok) throw new Error("Network response was not ok");

        const blob = await response.blob();
        const url = window.URL.createObjectURL(blob);

        // 2. Create a temporary anchor element
        const link = document.createElement('a');
        link.href = url;

        // Set filename: use title + file extension
        // Use the extension from the fileType or infer from MIME type if needed
        const fileExtension = material.fileType || 'file';
        const filename = `${material.title.replace(/[^a-z0-9]/gi, '_')}.${fileExtension}`;
        link.download = filename;

        // 3. Trigger download
        document.body.appendChild(link);
        link.click();

        // 4. Cleanup
        document.body.removeChild(link);
        window.URL.revokeObjectURL(url); // Free up memory

        // 5. Increment download count in Firestore (atomic operation)
        const materialRef = doc(db, 'materials', material.id);
        await updateDoc(materialRef, {
            downloads: increment(1)
        });

    } catch (error) {
        console.error('Error downloading material, falling back to direct link:', error);

        // Fallback Strategy
        const type = material.fileType?.toLowerCase();
        const browserRenderable = ['pdf', 'jpg', 'jpeg', 'png', 'webp', 'txt', 'html'];

        if (browserRenderable.includes(type || '')) {
            // For PDFs/Images, we MUST open in a new tab to ensure they are accessible
            // if the blob fetch failed (likely CORS). Hidden iframe won't work (silent render).
            window.open(material.downloadUrl, '_blank');
        } else {
            // For Office files/Zips, hidden iframe works perfectly (silent download)
            const iframe = document.createElement('iframe');
            iframe.style.display = 'none';
            iframe.src = material.downloadUrl;
            document.body.appendChild(iframe);
            setTimeout(() => document.body.removeChild(iframe), 60000);
        }

        // Ensure download count is still incremented in fallback case
        // We do this optimistically here
        try {
            const materialRef = doc(db, 'materials', material.id);
            await updateDoc(materialRef, {
                downloads: increment(1)
            });
        } catch (incError) {
            console.error("Failed to increment download count in fallback:", incError);
        }
    }
};

/**
 * Increment the view count for a material
 * @param materialId - The ID of the material being viewed
 * @returns Promise that resolves when the count is incremented
 */
export const incrementViewCount = async (materialId: string): Promise<void> => {
    try {
        const materialRef = doc(db, 'materials', materialId);
        await updateDoc(materialRef, {
            views: increment(1)
        });
    } catch (error) {
        console.error('Error incrementing view count:', error);
        // Don't throw error - view count is not critical
    }
};

/**
 * Upvote a material and award karma to both upvoter and author
 * @param materialId - ID of the material to upvote
 * @param upvoterId - ID of the user upvoting
 * @returns Promise that resolves when upvote is complete
 */
export const upvoteMaterial = async (materialId: string, upvoterId: string): Promise<void> => {
    try {
        // 1. Get material to find author
        const materialRef = doc(db, 'materials', materialId);
        const materialSnap = await getDoc(materialRef);

        if (!materialSnap.exists()) {
            throw new Error('Material not found');
        }

        const materialData = materialSnap.data();
        const authorId = materialData.authorId;

        // 2. Increment upvote count on material
        await updateDoc(materialRef, {
            upvotes: increment(1),
            upvotedBy: arrayUnion(upvoterId) // Track who upvoted
        });

        // 3. Award karma to upvoter (+5 points)
        const { incrementUserKarma } = await import('./userService');
        await incrementUserKarma(upvoterId, 5);

        // 4. Award karma to material author (+20 points)
        if (authorId !== upvoterId) { // Don't award if upvoting own material
            await incrementUserKarma(authorId, 20);
        }

    } catch (error) {
        console.error('Error upvoting material:', error);
        throw error;
    }
};

export const rateMaterial = async (materialId: string, userId: string, rating: number) => {
    try {
        await runTransaction(db, async (transaction) => {
            const materialRef = doc(db, 'materials', materialId);
            const ratingRef = doc(db, 'materials', materialId, 'ratings', userId);

            const materialDoc = await transaction.get(materialRef);
            const ratingDoc = await transaction.get(ratingRef);

            if (!materialDoc.exists()) {
                throw "Material does not exist!";
            }

            const data = materialDoc.data();
            let currentAvg = data.rating || 0;
            let currentCount = data.ratingCount || 0;
            let oldRating = 0;

            if (ratingDoc.exists()) {
                oldRating = ratingDoc.data().value;
                // Update
                const newTotal = (currentAvg * currentCount) - oldRating + rating;
                const newAvg = currentCount > 0 ? newTotal / currentCount : rating;

                transaction.update(materialRef, { rating: newAvg });
                transaction.update(ratingRef, { value: rating, updatedAt: serverTimestamp() });
            } else {
                // New
                const newTotal = (currentAvg * currentCount) + rating;
                const newCount = currentCount + 1;
                const newAvg = newTotal / newCount;

                transaction.update(materialRef, { rating: newAvg, ratingCount: newCount });
                transaction.set(ratingRef, { value: rating, updatedAt: serverTimestamp() });
            }
        });
        return true;
    } catch (error) {
        console.error("Error rating material:", error);
        throw error;
    }
};

export const getUserRating = async (materialId: string, userId: string): Promise<number | null> => {
    try {
        const ratingDoc = await getDoc(doc(db, 'materials', materialId, 'ratings', userId));
        if (ratingDoc.exists()) {
            return ratingDoc.data().value;
        }
        return null;
    } catch (error) {
        console.error("Error getting user rating:", error);
        return null;
    }
};

/**
 * Delete a material
 * @param materialId - ID of the material
 * @param userId - ID of the user requesting deletion (must be author)
 */
export const deleteMaterial = async (materialId: string, userId: string): Promise<void> => {
    try {
        const docRef = doc(db, 'materials', materialId);
        const docSnap = await getDoc(docRef);

        if (!docSnap.exists()) {
            throw new Error("Material not found");
        }

        const data = docSnap.data();
        if (data.authorId !== userId) {
            throw new Error("Unauthorized: You can only delete your own materials");
        }

        // Delete Firestore document
        const { deleteDoc } = await import('firebase/firestore');
        await deleteDoc(docRef);

        // Delete from Storage (if path exists)
        if (data.storagePath) {
            try {
                const { deleteObject, ref } = await import('firebase/storage');
                const fileRef = ref(storage, data.storagePath);
                await deleteObject(fileRef);
            } catch (storageError) {
                console.warn("Error deleting file from storage:", storageError);
                // Continue execution
            }
        }

        // Delete Activity Log
        try {
            const { deleteActivityByRelatedId } = await import('./activityService');
            await deleteActivityByRelatedId(userId, materialId);
        } catch (activityError) {
            console.warn("Error deleting activity log:", activityError);
        }

    } catch (error) {
        console.error("Error deleting material:", error);
        throw error;
    }
};
/**
 * Save extracted text content for a material to Firestore
 * This acts as a cache to avoid re-downloading/re-parsing
 */
export const saveExtractedContent = async (materialId: string, content: string) => {
    try {
        const materialRef = doc(db, 'materials', materialId);
        await updateDoc(materialRef, {
            extractedContent: content
        });
    } catch (error) {
        console.error("Error saving extracted content:", error);
        // Don't throw, just log.
    }
};

/**
 * Get extracted text content for a material from Firestore
 */
export const getExtractedContent = async (materialId: string): Promise<string | null> => {
    try {
        const materialRef = doc(db, 'materials', materialId);
        const docSnap = await getDoc(materialRef);
        if (docSnap.exists()) {
            return docSnap.data().extractedContent || null;
        }
        return null;
    } catch (error) {
        console.error("Error fetching extracted content:", error);
        return null;
    }
};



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
