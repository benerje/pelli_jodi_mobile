import * as SecureStore from 'expo-secure-store';

const ACCESS_TOKEN_KEY = 'pellijodi.accessToken';
const REFRESH_TOKEN_KEY = 'pellijodi.refreshToken';

export type AuthTokens = {
  accessToken: string;
  refreshToken: string;
};

/** JWTs are only ever stored in the platform secure enclave/keystore, never in AsyncStorage. */
export async function saveTokens(tokens: AuthTokens): Promise<void> {
  await SecureStore.setItemAsync(ACCESS_TOKEN_KEY, tokens.accessToken);
  await SecureStore.setItemAsync(REFRESH_TOKEN_KEY, tokens.refreshToken);
}

export async function getAccessToken(): Promise<string | null> {
  return SecureStore.getItemAsync(ACCESS_TOKEN_KEY);
}

export async function getRefreshToken(): Promise<string | null> {
  return SecureStore.getItemAsync(REFRESH_TOKEN_KEY);
}

export async function clearTokens(): Promise<void> {
  await SecureStore.deleteItemAsync(ACCESS_TOKEN_KEY);
  await SecureStore.deleteItemAsync(REFRESH_TOKEN_KEY);
}
