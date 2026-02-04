import { useState } from 'react';
import { Language } from '../constants/translations';

export const useLanguage = () => {
    const [lang, setLang] = useState<Language>('en');

    const toggleLanguage = () => {
        setLang(prev => prev === 'en' ? 'si' : 'en');
    };

    return { lang, setLang, toggleLanguage };
};
