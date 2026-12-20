function getOnboardingBitmapData(i) {
  let content = (getFriendBarAssetLibrary()?.getAssetByName(i) ?? getLoaderUiAssetLibrary()?.getAssetByName(i))
    ?.content;
  if (content instanceof BitmapData) return content.clone();
  throw new Error(`Missing onboarding bitmap asset: ${i}`);
}
__name(getOnboardingBitmapData, "getOnboardingBitmapData");
