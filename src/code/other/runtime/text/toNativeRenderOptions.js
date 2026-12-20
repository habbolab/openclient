function toNativeRenderOptions(options) {
  return {
    colorTransform: options.colorTransform,
    size: options.fontSize,
    color: options.color & 16777215,
    antiAliasType: options.antiAliasType,
    gridFitType: options.gridFitType,
    thickness: options.thickness,
    sharpness: options.sharpness,
    kerning: options.kerning,
    letterSpacing: options.letterSpacing,
    textAlign: options.textAlign ?? "left",
    fontStyle: options.italic ? "italic" : "normal",
    stageQuality: options.stageQuality,
    renderingPipeline: "habbo-retained",
    textDecoration: options.underline && options.antiAliasType === "advanced" ? "underline" : null,
  };
}
__name(toNativeRenderOptions, "toNativeRenderOptions");
