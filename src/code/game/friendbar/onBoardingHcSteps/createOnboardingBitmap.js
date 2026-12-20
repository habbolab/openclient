function createOnboardingBitmap(assetName) {
  let bitmap = new Bitmap();
  bitmap.bitmapData = getOnboardingBitmapData(assetName);
  return bitmap;
}
__name(createOnboardingBitmap, "createOnboardingBitmap");
