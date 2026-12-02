import { storage } from './firebase';
import { ref, uploadBytes, getDownloadURL, deleteObject } from 'firebase/storage';

const MAX_IMAGE_SIZE_BYTES = 5 * 1024 * 1024; // 5 MB

/**
 * Upload an image file to Firebase Storage and return its public download URL.
 * @param {File} file
 * @param {string} folder
 * @returns {Promise<string>}
 */
export async function uploadImage(file, folder = 'product-images') {
  if (!file) {
    throw new Error('No file selected.');
  }
  if (!file.type.startsWith('image/')) {
    throw new Error('Please select a valid image file.');
  }
  if (file.size > MAX_IMAGE_SIZE_BYTES) {
    throw new Error('Image size must be under 5 MB.');
  }

  const rawExt = file.name.includes('.') ? file.name.split('.').pop() : '';
  const fileExt = rawExt ? rawExt.toLowerCase().replace(/[^a-z0-9]/g, '') : 'png';
  const filePath = `${folder}/${crypto.randomUUID()}.${fileExt || 'png'}`;
  const storageRef = ref(storage, filePath);

  await uploadBytes(storageRef, file, { contentType: file.type });
  return getDownloadURL(storageRef);
}

/**
 * Delete a file from Firebase Storage if the URL points to Firebase Storage.
 * External URLs and missing objects are ignored safely.
 * @param {string | null | undefined} imageUrl
 */
export async function deleteImageByUrl(imageUrl) {
  if (!imageUrl || !imageUrl.includes('firebasestorage.googleapis.com')) {
    return;
  }

  try {
    const storageRef = ref(storage, imageUrl);
    await deleteObject(storageRef);
  } catch (err) {
    if (err?.code !== 'storage/object-not-found') {
      console.warn('Could not delete old image from Storage:', err);
    }
  }
}
