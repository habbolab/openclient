function buildObjectAssetsXml(i, e) {
  let t = Object.entries(e.assets ?? {})
    .filter(([a]) => !isGeneratedDataAssetName(a, i))
    .map(([a, s]) => {
      let o = [`name="${escapeXmlAttribute(a)}"`];
      let { offsetX: assetOffsets, offsetY: assetOffsets2 } = getAssetOffsets(e, a, s);
      if (s.source != null && s.source !== "") {
        o.push(`source="${escapeXmlAttribute(s.source)}"`);
      }
      if (assetOffsets != null) {
        o.push(`x="${assetOffsets}"`);
      }
      if (assetOffsets2 != null) {
        o.push(`y="${assetOffsets2}"`);
      }
      if (s.flipH === true) {
        o.push('flipH="1"');
      }
      if (s.flipV === true) {
        o.push('flipV="1"');
      }
      if (s.usesPalette === true) {
        o.push('usesPalette="1"');
      }
      return `   <asset ${o.join(" ")} />`;
    });
  let r = Object.entries(e.palettes ?? {}).map(([a, s]) => {
    let o = [`id="${escapeXmlAttribute(String(s.id ?? a))}"`];
    if (s.source != null && s.source !== "") {
      o.push(`source="${escapeXmlAttribute(s.source)}"`);
    }
    if (s.master === true) {
      o.push('master="true"');
    }
    if (s.tags != null && s.tags.length > 0) {
      o.push(`tags="${escapeXmlAttribute(s.tags.join(","))}"`);
    }
    if (s.breed != null) {
      o.push(`breed="${s.breed}"`);
    }
    if (s.colorTag != null) {
      o.push(`colortag="${s.colorTag}"`);
    }
    if (s.color1 != null && s.color1 !== "") {
      o.push(`color1="${escapeXmlAttribute(s.color1)}"`);
    }
    if (s.color2 != null && s.color2 !== "") {
      o.push(`color2="${escapeXmlAttribute(s.color2)}"`);
    }
    return `   <palette ${o.join(" ")} />`;
  });
  return withXmlDeclaration(`<assets>
${[...t, ...r].join(`
`)}
</assets>`);
}
__name(buildObjectAssetsXml, "buildObjectAssetsXml");
