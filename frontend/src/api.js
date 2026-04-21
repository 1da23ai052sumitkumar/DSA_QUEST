// Base URL for API calls — uses env var in production, proxy in dev
const API_BASE = import.meta.env.VITE_API_URL || '';

export default API_BASE;
