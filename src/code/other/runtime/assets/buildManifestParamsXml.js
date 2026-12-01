function buildManifestParamsXml(i) {
  return i == null
    ? ""
    : Object.entries(i)
        .map(([e, t]) => `<param key="${escapeXmlAttribute(e)}" value="${escapeXmlAttribute(t)}" />`)
        .join("");
}
__name(buildManifestParamsXml, "buildManifestParamsXml");
