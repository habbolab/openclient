var BossHealthBarRenderer = class BossHealthBarRenderer extends ClassicProgressBarRenderer {
  static {
    __name(this, "BossHealthBarRenderer");
  }
  static BOSS_HEALTH_BAR_ASSET_NAMES = {
    background: "variablefx_boss_health_bar_background",
    bar: "variablefx_boss_health_bar_fill",
    darkening: "variablefx_boss_health_bar_darkening",
    lighting: "variablefx_boss_health_bar_lighting",
    metallic: "variablefx_boss_health_bar_metallic",
  };
  static BOSS_HEALTH_BAR_LAYOUT_METRICS = { fillX: 4, fillY: 4, sliceLeftWidth: 2, sliceRightWidth: 2 };
  static BOSS_HEALTH_BAR_OVERLAY_SLICE = { leftWidth: 2, rightWidth: 2 };
  get assetNames() {
    return BossHealthBarRenderer.BOSS_HEALTH_BAR_ASSET_NAMES;
  }
  get baseLayoutMetrics() {
    return BossHealthBarRenderer.BOSS_HEALTH_BAR_LAYOUT_METRICS;
  }
  get layerDescription() {
    return "boss health bar";
  }
  get overlaySlice() {
    return BossHealthBarRenderer.BOSS_HEALTH_BAR_OVERLAY_SLICE;
  }
  resolveFrameWidth(e) {
    switch (e) {
      case VariableFxWidth.LARGE:
        return 100;
      case VariableFxWidth.BIG_MAHOOSIVE_CHONKY:
        return 200;
      default:
        return 150;
    }
  }
  resolveIconOverlayLayout(e, variableFxConfiguredIcon) {
    let r = VariableFxConfiguredIcon.resolveAlignment(this.context);
    return r === VariableFxIconAlignment.LEFT
      ? super.resolveIconOverlayLayout(e, variableFxConfiguredIcon)
      : VariableFxConfiguredIcon.resolveBarIconOverlayLayout(e.width | 0, e.height | 0, variableFxConfiguredIcon, r, 0);
  }
  drawIconOverlay(variableFxBitmapComposer, t, variableFxIconOverlayLayout, variableFxConfiguredIcon) {
    if (variableFxConfiguredIcon != null)
      for (let s of variableFxIconOverlayLayout.iconPlacements)
        variableFxBitmapComposer.drawLayer(variableFxConfiguredIcon.bitmapData, s.x, s.y, BlendMode.NORMAL, 255);
  }
};
