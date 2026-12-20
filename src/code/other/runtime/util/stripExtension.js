function stripExtension(fileName) {
  let dotIndex = fileName.lastIndexOf(".");
  return dotIndex >= 0 ? fileName.slice(0, dotIndex) : fileName;
}
__name(stripExtension, "stripExtension");
function appendGeneratedXmlAssets(assets, existingNames) {
  let result = [...assets];
  let claimedNames = new Set();
  for (let asset of assets) {
    if (hasAnimationsSection(asset.content)) {
      let animationXml = buildEffectAnimationXml(asset.content);
      if (animationXml != null && claimAssetName("animation", existingNames, claimedNames)) {
        result.push({ name: "animation", mimeType: "text/xml", content: animationXml });
      }
    }
    if (!hasAssetsSection(asset.content)) continue;
    let objectName = nonEmptyStringOrNull(asset.content.name);
    if (objectName == null) continue;
    let indexXml = buildObjectIndexXml(objectName, asset.content);
    if (indexXml != null && claimAssetName("index", existingNames, claimedNames)) {
      result.push({ name: "index", mimeType: "text/xml", content: indexXml });
    }
    let assetsName = `${objectName}_assets`;
    let assetsXml = buildObjectAssetsXml(objectName, asset.content);
    if (assetsXml != null && claimAssetName(assetsName, existingNames, claimedNames)) {
      result.push({ name: assetsName, mimeType: "text/xml", content: assetsXml });
    }
    let logicName = `${objectName}_logic`;
    let logicXml = buildObjectLogicXml(asset.content);
    if (logicXml != null && claimAssetName(logicName, existingNames, claimedNames)) {
      result.push({ name: logicName, mimeType: "text/xml", content: logicXml });
    }
    let visualizationName = `${objectName}_visualization`;
    let visualizationXml = buildObjectVisualizationXml(objectName, asset.content);
    if (visualizationXml != null && claimAssetName(visualizationName, existingNames, claimedNames)) {
      result.push({ name: visualizationName, mimeType: "text/xml", content: visualizationXml });
    }
  }
  return result;
}
__name(appendGeneratedXmlAssets, "appendGeneratedXmlAssets");
