function buildManifestParamsXml(params) {
  return params == null
    ? ""
    : Object.entries(params)
        .map(([key, value]) => `<param key="${escapeXmlAttribute(key)}" value="${escapeXmlAttribute(value)}" />`)
        .join("");
}
__name(buildManifestParamsXml, "buildManifestParamsXml");
