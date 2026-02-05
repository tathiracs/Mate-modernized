import { useCallback, useState } from 'react';
import { Notification, createNotification } from '../utils/notificationUtils';

export const useKarma = (initialKarma: number) => {
    const [userKarma, setUserKarma] = useState(initialKarma);
    const [notifications, setNotifications] = useState<Notification[]>([]);

    const addNotification = useCallback((text: string, points: number) => {
        const notification = createNotification(text, points);
        setNotifications(prev => [...prev, notification]);
        setUserKarma(prev => prev + points);

        setTimeout(() => {
            setNotifications(prev => prev.filter(n => n.id !== notification.id));
        }, 3000);
    }, []);

    const resetKarma = useCallback((initialValue: number) => {
        setUserKarma(initialValue);
        setNotifications([]);
    }, []);

    return { userKarma, setUserKarma, notifications, addNotification, resetKarma };
};
