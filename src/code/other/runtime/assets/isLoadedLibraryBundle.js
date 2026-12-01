function isLoadedLibraryBundle(i) {
  return (
    i != null &&
    typeof i == "object" &&
    "assets" in i &&
    Array.isArray(i.assets) &&
    "manifest" in i &&
    "sourceType" in i
  );
}
__name(isLoadedLibraryBundle, "isLoadedLibraryBundle");
