module.exports = {
    content: ['./app/**/*.{js,ts,jsx,tsx}', './components/**/*.{js,ts,jsx,tsx}'],
    presets: [require('@navikt/ds-tailwind')],
    theme: {
        extend: {
            boxShadow: {
                'tab-shadow': 'inset 0 -2px 0 var(--ax-border-accent-strong)',
            },
            keyframes: {
                fadeIn: {
                    from: { opacity: '0', transform: 'translateY(-10px)' },
                    to: { opacity: '1', transform: 'translateY(0)' },
                },
                glow: {
                    '0%, 100%': {
                        boxShadow: '0 0 4px 1px var(--glow-color), 0 0 10px 3px var(--glow-color)',
                    },
                    '50%': {
                        boxShadow: '0 0 2px 0 var(--glow-color), 0 0 4px 1px var(--glow-color)',
                    },
                },
                snowfall: {
                    from: { transform: 'translate3d(0, 0, 0) rotate(0deg)' },
                    to: { transform: 'translate3d(var(--snow-drift), 105vh, 0) rotate(var(--snow-spin))' },
                },
            },
            animation: {
                'fade-in': 'fadeIn 0.2s ease-in-out forwards',
                glow: 'glow 2.4s ease-in-out infinite',
                snowfall: 'snowfall 15s linear infinite',
            },
        },
    },
    plugins: [
        function ({ addUtilities }) {
            addUtilities({
                '.scrollbar-gutter-stable': {
                    'scrollbar-gutter': 'stable',
                },
            })
        },
    ],
}
