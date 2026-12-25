import * as SecureStore from 'expo-secure-store';

/**
 * Partner JWTs live under their own secure-store keys so a partner session never collides
 * with (or overwrites) the member session tokens in `tokenStorage.ts`.
 */
const PARTNER_ACCESS_TOKEN_KEY = 'pellijodi.partnerAccessToken';
const PARTNER_REFRESH_TOKEN_KEY = 'pellijodi.partnerRefreshToken';

export type PartnerTokens = {
  access: string;
  refresh: string;
};

export async function savePartnerTokens(tokens: PartnerTokens): Promise<void> {
  await SecureStore.setItemAsync(PARTNER_ACCESS_TOKEN_KEY, tokens.access);
  await SecureStore.setItemAsync(PARTNER_REFRESH_TOKEN_KEY, tokens.refresh);
}

export async function getPartnerAccessToken(): Promise<string | null> {
  return SecureStore.getItemAsync(PARTNER_ACCESS_TOKEN_KEY);
}

export async function getPartnerRefreshToken(): Promise<string | null> {
  return SecureStore.getItemAsync(PARTNER_REFRESH_TOKEN_KEY);
}

export async function clearPartnerTokens(): Promise<void> {
  await SecureStore.deleteItemAsync(PARTNER_ACCESS_TOKEN_KEY);
  await SecureStore.deleteItemAsync(PARTNER_REFRESH_TOKEN_KEY);
}
