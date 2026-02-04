export interface Notification {
    id: number;
    text: string;
    points: number;
}

export const createNotification = (text: string, points: number): Notification => {
    return {
        id: Date.now(),
        text,
        points
    };
};
