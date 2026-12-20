function buildManifestXml(libraryName, assets, aliases) {
  let assetsXml = assets
    .map((entry) => {
      let paramsXml = buildManifestParamsXml(entry.params);
      return `<asset name="${escapeXmlAttribute(entry.name)}" mimeType="${escapeXmlAttribute(entry.mimeType)}">${paramsXml}</asset>`;
    })
    .join("");
  let aliasesXml = aliases
    .map((entry) => {
      let paramsXml = buildManifestParamsXml(entry.params);
      let flipHAttribute = entry.flipH ? ' fliph="1"' : "";
      let flipVAttribute = entry.flipV ? ' flipv="1"' : "";
      return `<alias name="${escapeXmlAttribute(entry.name)}" link="${escapeXmlAttribute(entry.ref)}"${flipHAttribute}${flipVAttribute}>${paramsXml}</alias>`;
    })
    .join("");
  return `<manifest><library name="${escapeXmlAttribute(libraryName)}"><assets>${assetsXml}</assets><aliases>${aliasesXml}</aliases></library></manifest>`;
}
__name(buildManifestXml, "buildManifestXml");
