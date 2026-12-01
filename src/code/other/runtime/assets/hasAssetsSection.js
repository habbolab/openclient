function hasAssetsSection(i) {
  return i != null && typeof i == "object" && "assets" in i && typeof i.assets == "object";
}
__name(hasAssetsSection, "hasAssetsSection");
