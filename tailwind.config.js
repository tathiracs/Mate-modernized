/** @type {import('tailwindcss').Config} */
export default {
    content: [
        "./index.html",
        "./src/**/*.{js,ts,jsx,tsx}",
        "./components/**/*.{js,ts,jsx,tsx}",
        "./features/**/*.{js,ts,jsx,tsx}",
        "./app/**/*.{js,ts,jsx,tsx}",
        "./**/*.{js,ts,jsx,tsx}",
    ],
    darkMode: 'class',
    theme: {
        extend: {
            colors: {
                // Humanized Professionalism Palette (2026) ☁️⚡
                primary: {
                    DEFAULT: '#0052FF', // Electric Blue - Digital Trust
                    50: '#EEF2FF',
                    100: '#E0E7FF',
                    200: '#C7D2FE',
                    300: '#A5B4FC',
                    400: '#818CF8',
                    500: '#6366F1',
                    600: '#0052FF',
                    700: '#0040CC',
                    800: '#3730A3',
                    900: '#312E81',
                    950: '#1E1B4B',
                },
                secondary: {
                    DEFAULT: '#10B981',
                    50: '#ECFDF5',
                    100: '#D1FAE5',
                    200: '#A7F3D0',
                    300: '#6EE7B7',
                    400: '#34D399',
                    500: '#10B981',
                    600: '#059669',
                    700: '#047857',
                },
                // Backgrounds - Cloud Dancer & Obsidian
                background: {
                    light: '#F0EEE9', // Cloud Dancer - Warm, high-quality paper feel
                    dark: '#0B0F19',  // Obsidian
                },
                surface: {
                    light: '#FFFFFF', // Pure White for cards
                    dark: '#151B2B',
                },
                // Typography & Accents
                slate: {
                    DEFAULT: '#1E293B', // Deep Slate for headings
                    800: '#1E293B',
                },
                accent: {
                    DEFAULT: '#FF5733', // Persimmon - Sweet-heat orange-red
                    hover: '#E64A19',
                },
                gold: {
                    DEFAULT: '#F59E0B',
                    glow: '#FBBF24',
                }
            },
            fontFamily: {
                sans: ['Inter', 'system-ui', 'sans-serif'],
                display: ['Outfit', 'Inter', 'system-ui', 'sans-serif'],
            },
            animation: {
                'fade-in': 'fadeIn 0.5s ease-out',
                'slide-up': 'slideUp 0.5s ease-out',
                'float': 'float 3s ease-in-out infinite',
                'pulse-slow': 'pulse 4s cubic-bezier(0.4, 0, 0.6, 1) infinite',
            },
            keyframes: {
                fadeIn: {
                    '0%': { opacity: '0' },
                    '100%': { opacity: '1' },
                },
                slideUp: {
                    '0%': { transform: 'translateY(20px)', opacity: '0' },
                    '100%': { transform: 'translateY(0)', opacity: '1' },
                },
                float: {
                    '0%, 100%': { transform: 'translateY(0)' },
                    '50%': { transform: 'translateY(-10px)' },
                }
            }
        },
    },
    plugins: [],
}
