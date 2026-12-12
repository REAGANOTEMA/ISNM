export const typography = {
  display: "'Playfair Display', Georgia, 'Times New Roman', serif",
  heading: "'Poppins', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
  body: "'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif",
  scale: {
    display: 'clamp(2.9rem, 6.6vw, 5.6rem)',
    h1: 'clamp(2rem, 4vw, 3rem)',
    h2: 'clamp(1.6rem, 3vw, 2.3rem)',
    h3: '1.28rem',
    body: '1rem',
    caption: '0.82rem',
  },
} as const;
