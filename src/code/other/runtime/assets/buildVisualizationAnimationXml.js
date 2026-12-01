function buildVisualizationAnimationXml(i, e) {
  let t = [`id="${escapeXmlAttribute(i)}"`];
  if (e.transitionTo != null) {
    t.push(`transitionTo="${e.transitionTo}"`);
  }
  if (e.transitionFrom != null) {
    t.push(`transitionFrom="${e.transitionFrom}"`);
  }
  if (e.immediateChangeFrom != null && e.immediateChangeFrom !== "") {
    t.push(`immediateChangeFrom="${escapeXmlAttribute(e.immediateChangeFrom)}"`);
  }
  if (e.randomStart === true) {
    t.push('randomStart="1"');
  }
  let r = sortedEntries(e.layers ?? {}).map(([a, s]) => buildAnimationLayerXml(a, s)).join(`
`);
  return `         <animation ${t.join(" ")}>
${r}
         </animation>`;
}
__name(buildVisualizationAnimationXml, "buildVisualizationAnimationXml");
