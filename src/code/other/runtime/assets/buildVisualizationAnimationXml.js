function buildVisualizationAnimationXml(animationId, animation) {
  let attributes = [`id="${escapeXmlAttribute(animationId)}"`];
  if (animation.transitionTo != null) {
    attributes.push(`transitionTo="${animation.transitionTo}"`);
  }
  if (animation.transitionFrom != null) {
    attributes.push(`transitionFrom="${animation.transitionFrom}"`);
  }
  if (animation.immediateChangeFrom != null && animation.immediateChangeFrom !== "") {
    attributes.push(`immediateChangeFrom="${escapeXmlAttribute(animation.immediateChangeFrom)}"`);
  }
  if (animation.randomStart === true) {
    attributes.push('randomStart="1"');
  }
  let layersXml = sortedEntries(animation.layers ?? {}).map(([layerId, layer]) =>
    buildAnimationLayerXml(layerId, layer),
  ).join(`
`);
  return `         <animation ${attributes.join(" ")}>
${layersXml}
         </animation>`;
}
__name(buildVisualizationAnimationXml, "buildVisualizationAnimationXml");
