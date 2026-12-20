function createOnboardingBitmap(i) {
  let bitmap = new Bitmap();
  bitmap.bitmapData = getOnboardingBitmapData(i);
  return bitmap;
}
__name(createOnboardingBitmap, "createOnboardingBitmap");
