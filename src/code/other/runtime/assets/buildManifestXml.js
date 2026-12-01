function buildManifestXml(i, e, t) {
  let r = e
    .map((s) => {
      let o = buildManifestParamsXml(s.params);
      return `<asset name="${escapeXmlAttribute(s.name)}" mimeType="${escapeXmlAttribute(s.mimeType)}">${o}</asset>`;
    })
    .join("");
  let a = t
    .map((s) => {
      let o = buildManifestParamsXml(s.params);
      let d = s.flipH ? ' fliph="1"' : "";
      let c = s.flipV ? ' flipv="1"' : "";
      return `<alias name="${escapeXmlAttribute(s.name)}" link="${escapeXmlAttribute(s.ref)}"${d}${c}>${o}</alias>`;
    })
    .join("");
  return `<manifest><library name="${escapeXmlAttribute(i)}"><assets>${r}</assets><aliases>${a}</aliases></library></manifest>`;
}
__name(buildManifestXml, "buildManifestXml");
