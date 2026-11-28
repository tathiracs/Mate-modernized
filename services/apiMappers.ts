import { Material, User } from '../types';

// PostgreSQL records use snake_case; the existing UI uses camelCase.
// Apply this only to database records, never to AI-generated content.
export function mapRecord<T>(value: unknown): T {
    if (Array.isArray(value)) return value.map(item => mapRecord(item)) as T;
    if (value && typeof value === 'object') {
        return Object.fromEntries(Object.entries(value).map(([key, item]) => [
            key.replace(/_([a-z])/g, (_, letter: string) => letter.toUpperCase()),
            mapRecord(item)
        ])) as T;
    }
    return value as T;
}

export function mapUser(value: unknown): User {
    const user = mapRecord<User>(value);
    return {
        ...user,
        university: user.university || '',
        recentActivity: user.recentActivity?.map(activity => ({
            ...activity,
            time: new Date(activity.createdAt).toLocaleString(),
            // The activity endpoint records actions; it does not promise a karma award.
            karma: activity.type === 'upload' ? 150 : 0
        }))
    };
}

export function mapMaterial(value: unknown): Material {
    const material = mapRecord<Material>(value);
    return {
        ...material,
        description: material.description || '',
        tags: material.tags || [],
        upvotedBy: material.upvotedBy || [],
        author: {
            id: material.authorId, name: material.authorName,
            university: material.authorUniversity || '', role: material.authorRole,
            karma: 0, badges: []
        }
    };
}
