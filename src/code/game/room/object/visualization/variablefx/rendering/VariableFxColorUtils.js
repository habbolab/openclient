var VariableFxColorUtils = class {
  static {
    __name(this, "VariableFxColorUtils");
  }
  static scaleRgbValueInHsv(rgb, valueScale) {
    let red = this.channelFromRgb(rgb, 16) / 255;
    let green = this.channelFromRgb(rgb, 8) / 255;
    let blue = this.channelFromRgb(rgb, 0) / 255;
    let maxChannel = Math.max(red, green, blue);
    let minChannel = Math.min(red, green, blue);
    let delta = maxChannel - minChannel;
    let hue = ((this.resolveHue(red, green, blue, maxChannel, delta) % 360) + 360) % 360;
    let saturation = maxChannel === 0 ? 0 : delta / maxChannel;
    let value = Math.max(0, Math.min(1, maxChannel * valueScale));
    let chroma = value * saturation;
    let hueSection = hue / 60;
    let secondary = chroma * (1 - Math.abs((hueSection % 2) - 1));
    let matchOffset = value - chroma;
    let sectionRgb = this.resolveRgbFromHueSection(hueSection, chroma, secondary);
    return this.rgbFromChannels(
      Math.floor((sectionRgb[0] + matchOffset) * 255),
      Math.floor((sectionRgb[1] + matchOffset) * 255),
      Math.floor((sectionRgb[2] + matchOffset) * 255),
    );
  }
  static blendVariableFxPixel(destinationPixel, sourcePixel, blendMode, opacity) {
    let destinationAlpha = (destinationPixel >>> 24) & 255;
    let destinationRed = (destinationPixel >>> 16) & 255;
    let destinationGreen = (destinationPixel >>> 8) & 255;
    let destinationBlue = destinationPixel & 255;
    let sourceAlpha = (sourcePixel >>> 24) & 255;
    let sourceRed = (sourcePixel >>> 16) & 255;
    let sourceGreen = (sourcePixel >>> 8) & 255;
    let sourceBlue = sourcePixel & 255;
    let scaledSourceAlpha = (sourceAlpha * this.clampByte(opacity)) / 255;
    let blendedRed = sourceRed;
    let blendedGreen = sourceGreen;
    let blendedBlue = sourceBlue;
    if (scaledSourceAlpha <= 0) return destinationPixel >>> 0;
    let sourceCoverage = scaledSourceAlpha / 255;
    let destinationCoverage = destinationAlpha / 255;
    let outputCoverage = sourceCoverage + destinationCoverage * (1 - sourceCoverage);
    if (outputCoverage <= 0) return 0;
    if (blendMode === BlendMode.MULTIPLY) {
      blendedRed = this.multiplyRgb(sourceRed, destinationRed);
      blendedGreen = this.multiplyRgb(sourceGreen, destinationGreen);
      blendedBlue = this.multiplyRgb(sourceBlue, destinationBlue);
    } else {
      if (blendMode === BlendMode.ADD) {
        blendedRed = Math.min(255, sourceRed + destinationRed);
        blendedGreen = Math.min(255, sourceGreen + destinationGreen);
        blendedBlue = Math.min(255, sourceBlue + destinationBlue);
      }
    }
    let destinationContribution = destinationCoverage * (1 - sourceCoverage);
    return (
      ((this.clampByte(Math.round(outputCoverage * 255)) << 24) |
        (this.clampByte(
          Math.round((blendedRed * sourceCoverage + destinationRed * destinationContribution) / outputCoverage),
        ) <<
          16) |
        (this.clampByte(
          Math.round((blendedGreen * sourceCoverage + destinationGreen * destinationContribution) / outputCoverage),
        ) <<
          8) |
        this.clampByte(
          Math.round((blendedBlue * sourceCoverage + destinationBlue * destinationContribution) / outputCoverage),
        )) >>>
      0
    );
  }
  static multiplyRgb(sourceChannel, destinationChannel) {
    return this.clampByte(Math.round((this.clampByte(sourceChannel) * this.clampByte(destinationChannel)) / 255));
  }
  static clampByte(value) {
    return value <= 0 ? 0 : value >= 255 ? 255 : value | 0;
  }
  static channelFromRgb(rgb, shift) {
    return (rgb >>> shift) & 255;
  }
  static rgbFromChannels(red, green, blue) {
    return ((this.clampByte(red) << 16) | (this.clampByte(green) << 8) | this.clampByte(blue)) >>> 0;
  }
  static resolveHue(red, green, blue, maxChannel, delta) {
    return delta === 0
      ? 0
      : maxChannel === red
        ? 60 * (((green - blue) / delta) % 6)
        : maxChannel === green
          ? 60 * ((blue - red) / delta + 2)
          : 60 * ((red - green) / delta + 4);
  }
  static resolveRgbFromHueSection(hueSection, chroma, secondary) {
    return hueSection < 1
      ? [chroma, secondary, 0]
      : hueSection < 2
        ? [secondary, chroma, 0]
        : hueSection < 3
          ? [0, chroma, secondary]
          : hueSection < 4
            ? [0, secondary, chroma]
            : hueSection < 5
              ? [secondary, 0, chroma]
              : [chroma, 0, secondary];
  }
};
