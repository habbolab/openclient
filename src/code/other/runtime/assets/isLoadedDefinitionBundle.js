function isLoadedDefinitionBundle(i) {
  if (i == null || typeof i != "object") return false;
  let e = i;
  return typeof e.manifest == "string" && e.definitions instanceof Map && Array.isArray(e.aliases);
}
__name(isLoadedDefinitionBundle, "isLoadedLibraryBundle");
