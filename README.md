# Lockup Masjid '27 · ENSLAVED!

Single-page event site for Youth Club's Lockup Masjid (Sat 16 Jan, 7 PM to Sun 17 Jan, 6 AM, Bahria Grand Jamia Mosque Lahore).

Built with React, Vite and Framer Motion.

```bash
npm install
npm run dev      # local preview
npm run build    # static site in dist/
```

Upload the contents of `dist/` to any static host (or connect this repo to Vercel / Netlify with build command `npm run build` and output folder `dist`).

- Event facts (date, price, phone) live in the `EVENT` object at the top of `src/App.jsx`.
- Speaker cutouts: `public/speakers/`. Two speakers still use placeholders (`img: null` in `SPEAKERS`).
- The registration form currently sends details to WhatsApp (0309 4923 923).
