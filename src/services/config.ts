/**
 * Set EXPO_PUBLIC_API_URL to the deployed Django API (for example https://api.pellijodi.com/api/v1).
 * Until then the app runs in preview mode with local sample data.
 */
export const API_URL = process.env.EXPO_PUBLIC_API_URL ?? '';

export const USE_MOCK_DATA = API_URL.length === 0;
