/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      fontFamily: {
        serif: ['"Playfair Display"', 'Georgia', 'serif'],
        sans:  ['"Plus Jakarta Sans"', 'system-ui', 'sans-serif'],
        mono:  ['"JetBrains Mono"', 'monospace'],
      },
      colors: {
        paper: '#fffef7',
        panel: '#f7f5ec',
        ink: '#182521',
        muted: '#61746d',
        line: '#d8dfd4',
        accent: {
          DEFAULT: '#0f6654',
          hover:   '#0b5545',
          light:   '#358a76',
          muted:   '#dcece5',
        },
      },
      typography: {
        invert: {
          css: {
            '--tw-prose-body':        '#CBD5E1',
            '--tw-prose-headings':    '#F1F5F9',
            '--tw-prose-code':        '#34D399',
            '--tw-prose-pre-bg':      '#1E293B',
            '--tw-prose-blockquote':  '#94A3B8',
            '--tw-prose-links':       '#34D399',
          },
        },
      },
    },
  },
  plugins: [],
};
