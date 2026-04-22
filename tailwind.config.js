/** @type {import('tailwindcss').Config} */
export default {
    mode: 'jit',
    darkMode: ["class"],
    content: [
        "./pages/**/*.{ts,tsx}",
        "./components/**/*.{ts,tsx}",
        "./app/**/*.{ts,tsx}",
        "./src/**/*.{ts,tsx}",
    ],
    important: true,
    prefix: "",
    theme: {
        extend: {
            fontFamily: {
                sans: ["Ubuntu", "sans-serif"],
            },
            colors: {
                app: {
                    primary: {
                        DEFAULT: '#1DA1F2',
                        variant: '#1991DA',
                        muted: '#A5D7F9',
                        on: '#FFFFFF',
                    },
                    semantic: {
                        error: '#FF4B4B',
                        success: '#00BA7C',
                        warning: '#FFD43B',
                        info: '#1DA1F2',
                    },
                    surface: {
                        dark: '#0F1117',
                        light: '#F0F4F7',
                        onDark: '#E8E8E8',
                        onLight: '#13161D',
                    },
                    // Theme Specific Extensions
                    dark: {
                        variant: '#1A1D27',
                        elevated: '#232735',
                        muted: '#8B8D97',
                        subtle: '#5A5C66',
                        divider: '#2A2D37',
                        border: '#33363F',
                        shimmer: {
                            base: '#1A1D27',
                            highlight: '#2A2D37',
                        }
                    },
                    light: {
                        variant: '#EBF0F5',
                        elevated: '#FFFFFF',
                        muted: '#5A6372',
                        subtle: '#8E9AAA',
                        divider: '#E1E8EF',
                        border: '#DDE3E9',
                        shimmer: {
                            base: '#E1E9F1',
                            highlight: '#F0F5FA',
                        }
                    }
                }
            }
        },
    }
};
