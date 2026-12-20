var VariableFxConfiguredIcon = class VariableFxConfiguredIcon {
  constructor(bitmapData, definition) {
    this.bitmapData = bitmapData;
    this.definition = definition;
  }
  static {
    __name(this, "VariableFxConfiguredIcon");
  }
  static ICON_CONFIG_EXTRA_KEY = "icon";
  static ICON_ALIGNMENT_CONFIG_EXTRA_KEY = "icon_alignment";
  static BAR_ICON_OVERLAP_PX = 5;
  static BAR_ICON_CONTENT_Y_OFFSET_PX = 2;
  static resolve(variableFxRendererContext) {
    let iconName = this.readExtra(variableFxRendererContext.config.extra, this.ICON_CONFIG_EXTRA_KEY);
    if (iconName == null || iconName.length === 0) return null;
    let definition = VariableFxIconDefinitions.resolve(variableFxRendererContext.assetProvider, iconName);
    let iconBitmapData =
      variableFxRendererContext.assetProvider == null
        ? null
        : variableFxRendererContext.assetProvider.getBitmapData(definition.assetName);
    if (iconBitmapData == null) throw new Error("Missing Variable FX icon layer '" + definition.assetName + "'.");
    return new VariableFxConfiguredIcon(iconBitmapData, definition);
  }
  static resolveAlignment(variableFxRendererContext) {
    let alignment = this.readExtra(variableFxRendererContext.config.extra, this.ICON_ALIGNMENT_CONFIG_EXTRA_KEY);
    switch (alignment) {
      case VariableFxIconAlignment.RIGHT:
      case VariableFxIconAlignment.DOUBLE:
        return alignment;
      default:
        return VariableFxIconAlignment.LEFT;
    }
  }
  static resolveBarIconOverlayLayout(
    contentWidth,
    contentHeight,
    variableFxConfiguredIcon,
    alignment = VariableFxIconAlignment.LEFT,
    contentYOffsetPx = VariableFxConfiguredIcon.BAR_ICON_CONTENT_Y_OFFSET_PX,
  ) {
    return VariableFxIconOverlayLayout.resolve({
      alignment,
      contentHeight,
      contentWidth,
      contentYOffsetPx,
      iconHeight: variableFxConfiguredIcon == null ? 0 : variableFxConfiguredIcon.bitmapData.height,
      iconOffsetX: variableFxConfiguredIcon == null ? 0 : variableFxConfiguredIcon.definition.offsetX,
      iconOffsetY: variableFxConfiguredIcon == null ? 0 : variableFxConfiguredIcon.definition.offsetY,
      iconWidth: variableFxConfiguredIcon == null ? 0 : variableFxConfiguredIcon.bitmapData.width,
      overlapPx: this.BAR_ICON_OVERLAP_PX,
    });
  }
  static readExtra(map, key) {
    return map == null || map.getValue(key) == null ? null : String(map.getValue(key)).replace(/^\s+|\s+$/g, "");
  }
};
