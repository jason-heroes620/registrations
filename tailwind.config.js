import defaultTheme from 'tailwindcss/defaultTheme';
import forms from '@tailwindcss/forms';

/** @type {import('tailwindcss').Config} */
export default {
    content: [
        './vendor/laravel/framework/src/Illuminate/Pagination/resources/views/*.blade.php',
        './storage/framework/views/*.php',
        './resources/views/**/*.blade.php',
        './resources/js/**/*.tsx',
    ],

    theme: {
        extend: {
            fontFamily: {
                sans: ['Figtree', ...defaultTheme.fontFamily.sans],
            },
            colors: {
                brand: {
                    DEFAULT: '#F90606',
                    50: '#FFF1F1',
                    100: '#FFE0E0',
                    200: '#FFC7C7',
                    300: '#FFA0A0',
                    400: '#FF6B6B',
                    500: '#F90606',
                    600: '#E10606',
                    700: '#BD0505',
                    800: '#9C0A0A',
                    900: '#811010',
                },
            },
        },
    },

    plugins: [forms],
};
