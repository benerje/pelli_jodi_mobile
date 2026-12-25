import * as ImagePicker from 'expo-image-picker';

export const MAX_IMAGE_BYTES = 5 * 1024 * 1024;
export const MAX_PROFILE_PHOTOS = 10;
const ACCEPTED_MIME_TYPES = ['image/jpeg', 'image/png', 'image/webp'];
const ACCEPTED_EXTENSIONS = ['jpg', 'jpeg', 'png', 'webp'];

/** Client-side pre-check matching the backend image whitelist and the 5 MB mobile limit. */
export function imageAssetProblem(asset: ImagePicker.ImagePickerAsset): string | null {
  const mime = asset.mimeType?.toLowerCase();
  const cleanUri = asset.uri.split('?')[0] ?? '';
  const fileName = (asset.fileName || cleanUri.split('/').pop() || '').toLowerCase();
  const extension = fileName.includes('.') ? fileName.split('.').pop() ?? '' : '';

  if (mime) {
    if (!ACCEPTED_MIME_TYPES.includes(mime)) {
      return 'Choose a JPG, PNG or WebP image.';
    }
  } else if (extension && !ACCEPTED_EXTENSIONS.includes(extension)) {
    return 'Choose a JPG, PNG or WebP image.';
  }
  if (asset.fileSize && asset.fileSize > MAX_IMAGE_BYTES) {
    return 'Image is larger than 5 MB. Choose a smaller image.';
  }
  return null;
}

export type PickImagesResult = {
  assets: ImagePicker.ImagePickerAsset[];
  error: string | null;
};

/** Opens the library picker. Callers handle each asset's validation and upload. */
export async function pickImages({
  multiple = false,
  selectionLimit,
}: {
  multiple?: boolean;
  selectionLimit?: number;
}): Promise<PickImagesResult> {
  try {
    const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permission.granted) {
      return {
        assets: [],
        error: 'Photo library permission was denied. You can allow access in your device settings and try again.',
      };
    }
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsMultipleSelection: multiple,
      selectionLimit: multiple ? selectionLimit : 1,
      quality: 0.8,
    });
    if (result.canceled || result.assets.length === 0) return { assets: [], error: null };
    return { assets: result.assets, error: null };
  } catch (pickerError) {
    return {
      assets: [],
      error: pickerError instanceof Error ? pickerError.message : 'The photo library could not be opened. Please try again.',
    };
  }
}
