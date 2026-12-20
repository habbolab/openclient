function isLoadedLibraryBundle(value) {
  return (
    value != null &&
    typeof value == "object" &&
    "assets" in value &&
    Array.isArray(value.assets) &&
    "manifest" in value &&
    "sourceType" in value
  );
}
__name(isLoadedLibraryBundle, "isLoadedLibraryBundle");
