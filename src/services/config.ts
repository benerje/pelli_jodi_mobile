import { Platform } from 'react-native';

/**
 * Local FastAPI defaults work for Android emulators and the iOS simulator. On a physical phone,
 * set EXPO_PUBLIC_API_URL to the computer's LAN address, for example http://192.168.1.4:8000/api/v1.
 */
const LOCAL_API_URL = Platform.select({
  android: 'http://10.0.2.2:8000/api/v1',
  default: 'http://127.0.0.1:8000/api/v1',
});

/** Release builds without an explicit EXPO_PUBLIC_API_URL target the Cloudflare Worker. */
const CLOUDFLARE_API_URL = 'https://pelli-jodi-backend.benerjed.workers.dev/api/v1';

export const API_URL = process.env.EXPO_PUBLIC_API_URL ?? (__DEV__ ? LOCAL_API_URL : CLOUDFLARE_API_URL);
export const IS_LOCAL_API = /10\.0\.2\.2|127\.0\.0\.1|localhost|192\.168\./.test(API_URL);
