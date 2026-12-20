function buildObjectAssetsXml(objectType, definition) {
  let assetLines = Object.entries(definition.assets ?? {})
    .filter(([assetName]) => !isGeneratedDataAssetName(assetName, objectType))
    .map(([assetName, asset]) => {
      let attributes = [`name="${escapeXmlAttribute(assetName)}"`];
      let { offsetX: assetOffsets, offsetY: assetOffsets2 } = getAssetOffsets(definition, assetName, asset);
      if (asset.source != null && asset.source !== "") {
        attributes.push(`source="${escapeXmlAttribute(asset.source)}"`);
      }
      if (assetOffsets != null) {
        attributes.push(`x="${assetOffsets}"`);
      }
      if (assetOffsets2 != null) {
        attributes.push(`y="${assetOffsets2}"`);
      }
      if (asset.flipH === true) {
        attributes.push('flipH="1"');
      }
      if (asset.flipV === true) {
        attributes.push('flipV="1"');
      }
      if (asset.usesPalette === true) {
        attributes.push('usesPalette="1"');
      }
      return `   <asset ${attributes.join(" ")} />`;
    });
  let paletteLines = Object.entries(definition.palettes ?? {}).map(([paletteKey, palette]) => {
    let attributes = [`id="${escapeXmlAttribute(String(palette.id ?? paletteKey))}"`];
    if (palette.source != null && palette.source !== "") {
      attributes.push(`source="${escapeXmlAttribute(palette.source)}"`);
    }
    if (palette.master === true) {
      attributes.push('master="true"');
    }
    if (palette.tags != null && palette.tags.length > 0) {
      attributes.push(`tags="${escapeXmlAttribute(palette.tags.join(","))}"`);
    }
    if (palette.breed != null) {
      attributes.push(`breed="${palette.breed}"`);
    }
    if (palette.colorTag != null) {
      attributes.push(`colortag="${palette.colorTag}"`);
    }
    if (palette.color1 != null && palette.color1 !== "") {
      attributes.push(`color1="${escapeXmlAttribute(palette.color1)}"`);
    }
    if (palette.color2 != null && palette.color2 !== "") {
      attributes.push(`color2="${escapeXmlAttribute(palette.color2)}"`);
    }
    return `   <palette ${attributes.join(" ")} />`;
  });
  return withXmlDeclaration(`<assets>
${[...assetLines, ...paletteLines].join(`
`)}
</assets>`);
}
__name(buildObjectAssetsXml, "buildObjectAssetsXml");
