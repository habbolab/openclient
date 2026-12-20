function hasAssetsSection(data) {
  return data != null && typeof data == "object" && "assets" in data && typeof data.assets == "object";
}
__name(hasAssetsSection, "hasAssetsSection");
