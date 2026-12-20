function buildVisualizationSizeXml(visualization) {
  let attributes = [
    `size="${Math.trunc(visualization.size ?? 1)}"`,
    `layerCount="${Math.trunc(visualization.layerCount ?? 0)}"`,
    `angle="${Math.trunc(visualization.angle ?? 0)}"`,
  ];
  let sections = [];
  if (visualization.layers != null && Object.keys(visualization.layers).length > 0) {
    let layersXml = sortedEntries(visualization.layers).map(
      ([layerId, layer]) => `         <layer${buildLayerAttributes(layerId, layer)} />`,
    ).join(`
`);
    sections.push(`      <layers>
${layersXml}
      </layers>`);
  }
  if (visualization.directions != null && Object.keys(visualization.directions).length > 0) {
    let directionsXml = sortedEntries(visualization.directions).map(([directionId, direction]) => {
      let directionLayersXml = sortedEntries(direction.layers ?? {}).map(
        ([layerId, layer]) => `            <layer${buildLayerAttributes(layerId, layer)} />`,
      ).join(`
`);
      return directionLayersXml !== ""
        ? `         <direction id="${escapeXmlAttribute(directionId)}">
${directionLayersXml}
         </direction>`
        : `         <direction id="${escapeXmlAttribute(directionId)}" />`;
    }).join(`
`);
    sections.push(`      <directions>
${directionsXml}
      </directions>`);
  }
  if (visualization.colors != null && Object.keys(visualization.colors).length > 0) {
    let colorsXml = sortedEntries(visualization.colors).map(([colorId, color]) => {
      let colorLayersXml = sortedEntries(color.layers ?? {}).map(
        ([layerId, layer]) => `            <colorLayer${buildColorLayerAttributes(layerId, layer)} />`,
      ).join(`
`);
      return colorLayersXml !== ""
        ? `         <color id="${escapeXmlAttribute(colorId)}">
${colorLayersXml}
         </color>`
        : `         <color id="${escapeXmlAttribute(colorId)}" />`;
    }).join(`
`);
    sections.push(`      <colors>
${colorsXml}
      </colors>`);
  }
  let posturesXml = buildPosturesXml(visualization);
  if (posturesXml !== null) {
    sections.push(posturesXml);
  }
  let gesturesXml = buildGesturesXml(visualization);
  if (gesturesXml !== null) {
    sections.push(gesturesXml);
  }
  if (visualization.animations != null && Object.keys(visualization.animations).length > 0) {
    let animationsXml = sortedEntries(visualization.animations).map(([animationId, animation]) =>
      buildVisualizationAnimationXml(animationId, animation),
    ).join(`
`);
    sections.push(`      <animations>
${animationsXml}
      </animations>`);
  }
  return `      <visualization ${attributes.join(" ")}>
${sections.join(`
`)}
      </visualization>`;
}
__name(buildVisualizationSizeXml, "buildVisualizationSizeXml");
