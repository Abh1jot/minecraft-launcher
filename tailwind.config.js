/** @type {import('tailwindcss').Config} */
export default {
    content: [
        "./index.html",
        "./src/**/*.{js,ts,jsx,tsx}",
    ],
    theme: {
        extend: {
            colors: {
                'mc-dark': {
                    900: '#0a0a0f',
                    800: '#0f1019',
                    700: '#141522',
                    600: '#1a1b2e',
                    500: '#22243a',
                    400: '#2a2d47',
                    300: '#363a56',
                },
                'mc-accent': {
                    DEFAULT: '#6c5ce7',
                    light: '#a29bfe',
                    dark: '#4a3fb5',
                    glow: 'rgba(108, 92, 231, 0.3)',
                },
                'mc-green': {
                    DEFAULT: '#00d67e',
                    light: '#55efc4',
                    dark: '#00a65a',
                    glow: 'rgba(0, 214, 126, 0.3)',
                },
                'mc-red': {
                    DEFAULT: '#ff4757',
                    light: '#ff6b81',
                },
                'mc-gold': {
                    DEFAULT: '#ffa502',
                    light: '#ffc048',
                },
                'mc-text': {
                    primary: '#e8e8f0',
                    secondary: '#9395ab',
                    muted: '#636580',
                },
            },
            backgroundImage: {
                'glass-gradient': 'linear-gradient(135deg, rgba(255,255,255,0.05) 0%, rgba(255,255,255,0.02) 100%)',
                'accent-gradient': 'linear-gradient(135deg, #6c5ce7 0%, #a29bfe 100%)',
                'green-gradient': 'linear-gradient(135deg, #00d67e 0%, #55efc4 100%)',
                'dark-gradient': 'linear-gradient(180deg, #0f1019 0%, #0a0a0f 100%)',
                'card-gradient': 'linear-gradient(135deg, rgba(26,27,46,0.8) 0%, rgba(20,21,34,0.9) 100%)',
            },
            boxShadow: {
                'glass': '0 8px 32px rgba(0, 0, 0, 0.3), inset 0 1px 0 rgba(255, 255, 255, 0.05)',
                'glow-accent': '0 0 20px rgba(108, 92, 231, 0.4), 0 0 60px rgba(108, 92, 231, 0.1)',
                'glow-green': '0 0 20px rgba(0, 214, 126, 0.4), 0 0 60px rgba(0, 214, 126, 0.1)',
                'card': '0 4px 24px rgba(0, 0, 0, 0.4)',
                'card-hover': '0 8px 40px rgba(0, 0, 0, 0.6)',
            },
            backdropBlur: {
                'glass': '20px',
            },
            animation: {
                'glow-pulse': 'glow-pulse 2s ease-in-out infinite alternate',
                'slide-in': 'slide-in 0.3s ease-out',
                'fade-in': 'fade-in 0.3s ease-out',
                'float': 'float 3s ease-in-out infinite',
                'shimmer': 'shimmer 2s linear infinite',
            },
            keyframes: {
                'glow-pulse': {
                    '0%': { boxShadow: '0 0 20px rgba(108, 92, 231, 0.3)' },
                    '100%': { boxShadow: '0 0 40px rgba(108, 92, 231, 0.6)' },
                },
                'slide-in': {
                    '0%': { transform: 'translateX(-20px)', opacity: '0' },
                    '100%': { transform: 'translateX(0)', opacity: '1' },
                },
                'fade-in': {
                    '0%': { opacity: '0', transform: 'translateY(10px)' },
                    '100%': { opacity: '1', transform: 'translateY(0)' },
                },
                'float': {
                    '0%, 100%': { transform: 'translateY(0)' },
                    '50%': { transform: 'translateY(-10px)' },
                },
                'shimmer': {
                    '0%': { backgroundPosition: '-200% 0' },
                    '100%': { backgroundPosition: '200% 0' },
                },
            },
            fontFamily: {
                'sans': ['Inter', 'system-ui', 'sans-serif'],
                'display': ['Outfit', 'Inter', 'system-ui', 'sans-serif'],
            },
        },
    },
    plugins: [],
};
