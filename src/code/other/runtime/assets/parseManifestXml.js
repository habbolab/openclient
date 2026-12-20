function parseManifestXml(xml) {
  return {
    assets: parseManifestAssets(extractSection(xml, "assets")).map((asset) => ({
      name: asset.name,
      mimeType: asset.mimeType ?? "application/octet-stream",
      params: asset.params,
    })),
    aliases: parseManifestAliases(extractSection(xml, "aliases")).map((alias) => ({
      name: alias.name,
      ref: alias.ref ?? "",
      mimeType: alias.mimeType,
      params: alias.params,
    })),
  };
}
__name(parseManifestXml, "parseManifestXml");
