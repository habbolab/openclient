function getOnboardingBitmapData(i) {
  let t = (getFriendBarAssetLibrary()?.getAssetByName(i) ?? getLoaderUiAssetLibrary()?.getAssetByName(i))?.content;
  if (t instanceof BitmapData) return t.clone();
  throw new Error(`Missing onboarding bitmap asset: ${i}`);
}
__name(getOnboardingBitmapData, "getOnboardingBitmapData");
