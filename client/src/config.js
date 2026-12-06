export const SITE_URL = import.meta.env.VITE_SITE_URL || "https://greatread.himaiz.com";
// An empty VITE_API_BASE_URL (as in .env.development) means same-origin, so `npm run dev` goes
// through the Vite proxy; unset means production.
export const API_BASE_URL = import.meta.env.VITE_API_BASE_URL ?? "https://api.greatread.himaiz.com";
export const RECAPTCHA_SITE_KEY = import.meta.env.VITE_RECAPTCHA_SITE_KEY ?? "6LdJoSsuAAAAAFOhxjEi7UgYJVnhWCDyx_w6eS0f";
