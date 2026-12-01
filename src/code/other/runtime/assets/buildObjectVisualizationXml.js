function buildObjectVisualizationXml(i, e) {
  if (e.visualizations == null || e.visualizations.length === 0) return getPlaceholderVisualizationXml(i);
  let t = i;
  let r = e.visualizations.map((a) => buildVisualizationSizeXml(a)).join(`
`);
  return withXmlDeclaration(`<visualizationData${t !== "" ? ` type="${escapeXmlAttribute(t)}"` : ""}>
   <graphics>
${r}
   </graphics>
</visualizationData>`);
}
__name(buildObjectVisualizationXml, "buildObjectVisualizationXml");
