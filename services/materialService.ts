import { addDoc, collection, getDocs, limit, onSnapshot, orderBy, query, serverTimestamp } from 'firebase/firestore';
import { getDownloadURL, ref, uploadBytes } from 'firebase/storage';
import { Material, User } from '../types';
import { db, storage } from './firebase';

export const uploadMaterial = async (
    file: File,
    title: string,
    subject: string,
    description: string,
    tags: string[],
    user: User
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

            // AI Mock (placeholder until AI service is built)
            content: "AI Analysis pending...",

            createdAt: serverTimestamp()
        };

        const docRef = await addDoc(collection(db, 'materials'), materialData);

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
