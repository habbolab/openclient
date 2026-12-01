function parseManifestXml(i) {
  return {
    assets: parseManifestAssets(extractSection(i, "assets")).map((e) => ({
      name: e.name,
      mimeType: e.mimeType ?? "application/octet-stream",
      params: e.params,
    })),
    aliases: parseManifestAliases(extractSection(i, "aliases")).map((e) => ({
      name: e.name,
      ref: e.ref ?? "",
      mimeType: e.mimeType,
      params: e.params,
    })),
  };
}
__name(parseManifestXml, "parseManifestXml");
