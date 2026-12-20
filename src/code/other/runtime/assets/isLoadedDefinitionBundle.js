function isLoadedDefinitionBundle(value) {
  if (value == null || typeof value != "object") return false;
  let bundle = value;
  return typeof bundle.manifest == "string" && bundle.definitions instanceof Map && Array.isArray(bundle.aliases);
}
__name(isLoadedDefinitionBundle, "isLoadedLibraryBundle");
