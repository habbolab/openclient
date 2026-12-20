var VariableFxIconDefinitions = class {
  static {
    __name(this, "VariableFxIconDefinitions");
  }
  static METADATA_ASSET_NAME = "variablefx_icon_metadata";
  static ICON_ASSET_PREFIX = "variablefx_icon_";
  static resolve(variableFxAssetProvider, iconName) {
    let trimmedName = this.trim(iconName);
    let metadataEntry = this.resolveMetadata(variableFxAssetProvider)[trimmedName];
    return new VariableFxIconDefinition(
      trimmedName,
      this.ICON_ASSET_PREFIX + trimmedName.replace(/\./g, "_"),
      metadataEntry == null ? 0 : metadataEntry.offsetX | 0,
      metadataEntry == null ? 0 : metadataEntry.offsetY | 0,
    );
  }
  static resolveMetadata(variableFxAssetProvider) {
    let metadataXml = variableFxAssetProvider == null ? null : variableFxAssetProvider.getXml(this.METADATA_ASSET_NAME);
    let metadata = {};
    if (metadataXml == null) return metadata;
    for (let iconNode of metadataXml.children()) {
      if (!(iconNode instanceof XML)) continue;
      let iconName = this.trim(String(iconNode.attribute("name")));
      if (iconName.length > 0) {
        metadata[iconName] = {
          offsetX: parseInt(String(iconNode.attribute("x"))),
          offsetY: parseInt(String(iconNode.attribute("y"))),
        };
      }
    }
    return metadata;
  }
  static trim(text) {
    return text == null ? "" : text.replace(/^\s+|\s+$/g, "");
  }
};
