function createAssetBundleSource() {
  return new AssetBundleLibrarySource(new AssetBundleHttpFetcher(resolveHttpRequestUrl));
}
__name(createAssetBundleSource, "createAssetBundleSource");
