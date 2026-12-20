function normalizeEnvironmentId(environmentId) {
  return environmentId.replace("hh", "").replace("br", "pt").replace("us", "en");
}
__name(normalizeEnvironmentId, "normalizeEnvironmentId");
