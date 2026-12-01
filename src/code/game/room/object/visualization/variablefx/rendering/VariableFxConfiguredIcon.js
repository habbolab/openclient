var VariableFxConfiguredIcon = class VariableFxConfiguredIcon {
  constructor(e, t) {
    this.bitmapData = e;
    this.definition = t;
  }
  static {
    __name(this, "VariableFxConfiguredIcon");
  }
  static ICON_CONFIG_EXTRA_KEY = "icon";
  static ICON_ALIGNMENT_CONFIG_EXTRA_KEY = "icon_alignment";
  static BAR_ICON_OVERLAP_PX = 5;
  static BAR_ICON_CONTENT_Y_OFFSET_PX = 2;
  static resolve(e) {
    let t = this.readExtra(e.config.extra, this.ICON_CONFIG_EXTRA_KEY);
    if (t == null || t.length === 0) return null;
    let r = VariableFxIconDefinitions.resolve(e.assetProvider, t);
    let a = e.assetProvider == null ? null : e.assetProvider.getBitmapData(r.assetName);
    if (a == null) throw new Error("Missing Variable FX icon layer '" + r.assetName + "'.");
    return new VariableFxConfiguredIcon(a, r);
  }
  static resolveAlignment(e) {
    let t = this.readExtra(e.config.extra, this.ICON_ALIGNMENT_CONFIG_EXTRA_KEY);
    switch (t) {
      case VariableFxIconAlignment.RIGHT:
      case VariableFxIconAlignment.DOUBLE:
        return t;
      default:
        return VariableFxIconAlignment.LEFT;
    }
  }
  static resolveBarIconOverlayLayout(
    e,
    t,
    r,
    a = VariableFxIconAlignment.LEFT,
    s = VariableFxConfiguredIcon.BAR_ICON_CONTENT_Y_OFFSET_PX,
  ) {
    return VariableFxIconOverlayLayout.resolve({
      alignment: a,
      contentHeight: t,
      contentWidth: e,
      contentYOffsetPx: s,
      iconHeight: r == null ? 0 : r.bitmapData.height,
      iconOffsetX: r == null ? 0 : r.definition.offsetX,
      iconOffsetY: r == null ? 0 : r.definition.offsetY,
      iconWidth: r == null ? 0 : r.bitmapData.width,
      overlapPx: this.BAR_ICON_OVERLAP_PX,
    });
  }
  static readExtra(e, t) {
    return e == null || e.getValue(t) == null ? null : String(e.getValue(t)).replace(/^\s+|\s+$/g, "");
  }
};
