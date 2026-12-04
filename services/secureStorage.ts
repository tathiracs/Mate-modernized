import CryptoJS from 'crypto-js';
import Cookies from 'js-cookie';

const SECRET_KEY = import.meta.env.VITE_STORAGE_ENCRYPTION_KEY || 'mate-secure-super-secret-key-2024';

export const secureStorage = {
    /**
     * Encrypt and save data to LocalStorage
     */
    setItem: (key: string, value: any) => {
        try {
            const json = JSON.stringify(value);
            const encrypted = CryptoJS.AES.encrypt(json, SECRET_KEY).toString();
            localStorage.setItem(key, encrypted);
        } catch (error) {
            console.error('Error saving to secure storage:', error);
        }
    },

    /**
     * Retrieve and decrypt data from LocalStorage
     */
    getItem: <T>(key: string): T | null => {
        try {
            const encrypted = localStorage.getItem(key);
            if (!encrypted) return null;

            const bytes = CryptoJS.AES.decrypt(encrypted, SECRET_KEY);
            const decrypted = bytes.toString(CryptoJS.enc.Utf8);

            if (!decrypted) return null;

            return JSON.parse(decrypted) as T;
        } catch (error) {
            console.error('Error reading from secure storage:', error);
            return null;
        }
    },

    /**
     * Remove item from LocalStorage
     */
    removeItem: (key: string) => {
        localStorage.removeItem(key);
    },

    /**
     * Encrypt and save data to Cookies
     * @param expiresDays - Number of days until cookie expires
     */
    setCookie: (key: string, value: any, expiresDays = 7) => {
        try {
            const json = JSON.stringify(value);
            const encrypted = CryptoJS.AES.encrypt(json, SECRET_KEY).toString();
            Cookies.set(key, encrypted, { expires: expiresDays, secure: true, sameSite: 'Strict' });
        } catch (error) {
            console.error('Error setting secure cookie:', error);
        }
    },

    /**
     * Retrieve and decrypt data from Cookies
     */
    getCookie: <T>(key: string): T | null => {
        try {
            const encrypted = Cookies.get(key);
            if (!encrypted) return null;

            const bytes = CryptoJS.AES.decrypt(encrypted, SECRET_KEY);
            const decrypted = bytes.toString(CryptoJS.enc.Utf8);

            if (!decrypted) return null;

            return JSON.parse(decrypted) as T;
        } catch (error) {
            // Silent error for missing cookies
            return null;
        }
    },

    removeCookie: (key: string) => {
        Cookies.remove(key);
    }
};
