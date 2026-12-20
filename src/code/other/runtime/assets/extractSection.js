function extractSection(text, tagName) {
  return text.match(new RegExp(`<${tagName}>\\s*([\\s\\S]*?)\\s*</${tagName}>`, "i"))?.[1] ?? "";
}
__name(extractSection, "extractSection");
function parseManifestAssets(manifestXml) {
  let assets = [];
  let assetPattern = /<asset\b([^>]*?)(?:\/>|>([\s\S]*?)<\/asset>)/gi;
  let match;
  for (; (match = assetPattern.exec(manifestXml)) != null;) {
    let attributes = parseAttributes(match[1] ?? "");
    let paramsXml = match[2] ?? "";
    let name = attributes.get("name");
    if (name != null) {
      assets.push({
        name,
        mimeType: attributes.get("mimeType") ?? void 0,
        ref: attributes.get("ref") ?? void 0,
        params: parseParams(paramsXml),
      });
    }
  }
  return assets;
}
__name(parseManifestAssets, "parseManifestAssets");
function parseManifestAliases(manifestXml) {
  let aliases = parseManifestAssets(manifestXml);
  let aliasPattern = /<alias\b([^>]*?)(?:\/>|>([\s\S]*?)<\/alias>)/gi;
  let match;
  for (; (match = aliasPattern.exec(manifestXml)) != null;) {
    let attributes = parseAttributes(match[1] ?? "");
    let name = attributes.get("name");
    let link = attributes.get("link");
    if (!(name == null || link == null)) {
      aliases.push({
        name,
        mimeType: attributes.get("mimeType") ?? void 0,
        ref: link,
        params: parseParams(match[2] ?? ""),
      });
    }
  }
  return aliases;
}
__name(parseManifestAliases, "parseManifestAliases");
