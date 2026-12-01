function buildVisualizationSizeXml(i) {
  let e = [
    `size="${Math.trunc(i.size ?? 1)}"`,
    `layerCount="${Math.trunc(i.layerCount ?? 0)}"`,
    `angle="${Math.trunc(i.angle ?? 0)}"`,
  ];
  let t = [];
  if (i.layers != null && Object.keys(i.layers).length > 0) {
    let s = sortedEntries(i.layers).map(([o, d]) => `         <layer${buildLayerAttributes(o, d)} />`).join(`
`);
    t.push(`      <layers>
${s}
      </layers>`);
  }
  if (i.directions != null && Object.keys(i.directions).length > 0) {
    let s = sortedEntries(i.directions).map(([o, d]) => {
      let c = sortedEntries(d.layers ?? {}).map(([f, l]) => `            <layer${buildLayerAttributes(f, l)} />`).join(`
`);
      return c !== ""
        ? `         <direction id="${escapeXmlAttribute(o)}">
${c}
         </direction>`
        : `         <direction id="${escapeXmlAttribute(o)}" />`;
    }).join(`
`);
    t.push(`      <directions>
${s}
      </directions>`);
  }
  if (i.colors != null && Object.keys(i.colors).length > 0) {
    let s = sortedEntries(i.colors).map(([o, d]) => {
      let c = sortedEntries(d.layers ?? {}).map(
        ([f, l]) => `            <colorLayer${buildColorLayerAttributes(f, l)} />`,
      ).join(`
`);
      return c !== ""
        ? `         <color id="${escapeXmlAttribute(o)}">
${c}
         </color>`
        : `         <color id="${escapeXmlAttribute(o)}" />`;
    }).join(`
`);
    t.push(`      <colors>
${s}
      </colors>`);
  }
  let r = buildPosturesXml(i);
  if (r !== null) {
    t.push(r);
  }
  let a = buildGesturesXml(i);
  if (a !== null) {
    t.push(a);
  }
  if (i.animations != null && Object.keys(i.animations).length > 0) {
    let s = sortedEntries(i.animations).map(([o, d]) => buildVisualizationAnimationXml(o, d)).join(`
`);
    t.push(`      <animations>
${s}
      </animations>`);
  }
  return `      <visualization ${e.join(" ")}>
${t.join(`
`)}
      </visualization>`;
}
__name(buildVisualizationSizeXml, "buildVisualizationSizeXml");
