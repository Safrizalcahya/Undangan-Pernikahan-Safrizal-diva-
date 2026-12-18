/**
 * Compresses an uploaded image file in the browser using HTML5 Canvas
 * so it fits comfortably within Firestore's 1MB document limit (< 380KB).
 */
export async function compressImageFile(
  file: File,
  maxDimension = 1200,
  maxLengthChars = 380000
): Promise<string> {
  const imageUrl = URL.createObjectURL(file);
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const element = new Image();
      element.onload = () => resolve(element);
      element.onerror = () => reject(new Error('Gagal membaca file gambar.'));
      element.src = imageUrl;
    });

    const scale = Math.min(1, maxDimension / Math.max(img.width, img.height));
    let targetWidth = Math.max(1, Math.round(img.width * scale));
    let targetHeight = Math.max(1, Math.round(img.height * scale));

    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      throw new Error('Browser tidak mendukung pemrosesan gambar.');
    }

    let quality = 0.84;
    let result = '';

    for (let attempt = 0; attempt < 5; attempt++) {
      canvas.width = targetWidth;
      canvas.height = targetHeight;
      ctx.clearRect(0, 0, targetWidth, targetHeight);
      ctx.drawImage(img, 0, 0, targetWidth, targetHeight);
      result = canvas.toDataURL('image/jpeg', quality);

      if (result.length <= maxLengthChars) {
        return result;
      }

      quality = Math.max(0.45, quality - 0.12);
      targetWidth = Math.max(480, Math.round(targetWidth * 0.82));
      targetHeight = Math.max(480, Math.round(targetHeight * 0.82));
    }

    if (result.length > 440000) {
      throw new Error('Ukuran gambar terlalu besar. Pilih foto dengan ukuran lebih kecil.');
    }

    return result;
  } finally {
    URL.revokeObjectURL(imageUrl);
  }
}
