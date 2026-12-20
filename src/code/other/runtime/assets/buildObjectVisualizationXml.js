function buildObjectVisualizationXml(objectType, definition) {
  if (definition.visualizations == null || definition.visualizations.length === 0)
    return getPlaceholderVisualizationXml(objectType);
  let visualizationType = objectType;
  let sizeXml = definition.visualizations.map((visualization) => buildVisualizationSizeXml(visualization)).join(`
`);
  return withXmlDeclaration(`<visualizationData${visualizationType !== "" ? ` type="${escapeXmlAttribute(visualizationType)}"` : ""}>
   <graphics>
${sizeXml}
   </graphics>
</visualizationData>`);
}
__name(buildObjectVisualizationXml, "buildObjectVisualizationXml");
