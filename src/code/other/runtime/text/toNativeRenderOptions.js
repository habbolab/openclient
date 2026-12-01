function toNativeRenderOptions(i) {
  return {
    colorTransform: i.colorTransform,
    size: i.fontSize,
    color: i.color & 16777215,
    antiAliasType: i.antiAliasType,
    gridFitType: i.gridFitType,
    thickness: i.thickness,
    sharpness: i.sharpness,
    kerning: i.kerning,
    letterSpacing: i.letterSpacing,
    textAlign: i.textAlign ?? "left",
    fontStyle: i.italic ? "italic" : "normal",
    stageQuality: i.stageQuality,
    renderingPipeline: "habbo-retained",
    textDecoration: i.underline && i.antiAliasType === "advanced" ? "underline" : null,
  };
}
__name(toNativeRenderOptions, "toNativeRenderOptions");
