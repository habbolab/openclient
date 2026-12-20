function getOnboardingBitmapData(assetName) {
  let content = (
    getFriendBarAssetLibrary()?.getAssetByName(assetName) ?? getLoaderUiAssetLibrary()?.getAssetByName(assetName)
  )?.content;
  if (content instanceof BitmapData) return content.clone();
  throw new Error(`Missing onboarding bitmap asset: ${assetName}`);
}
__name(getOnboardingBitmapData, "getOnboardingBitmapData");
