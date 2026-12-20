var HsvLayerColor = class {
  static {
    __name(this, "HsvLayerColor");
  }
  static configureTransform(colorTransform, color, shade) {
    let derivedColor = this.deriveColor(color, shade);
    colorTransform.redMultiplier = ((derivedColor & 16711680) >> 16) / 255;
    colorTransform.greenMultiplier = ((derivedColor & 65280) >> 8) / 255;
    colorTransform.blueMultiplier = (derivedColor & 255) / 255;
    colorTransform.alphaMultiplier = 1;
    colorTransform.redOffset = 0;
    colorTransform.greenOffset = 0;
    colorTransform.blueOffset = 0;
    colorTransform.alphaOffset = 0;
  }
  static deriveColor(color, shade) {
    if (Number.isNaN(shade)) {
      shade = 0;
    }
    let red = ((color & 16711680) >> 16) / 255;
    let green = ((color & 65280) >> 8) / 255;
    let blue = (color & 255) / 255;
    let hsv = this.rgbToHsv(red, green, blue);
    if (hsv.s === 0) {
      hsv.s = 0;
      hsv.v -= shade;
    } else {
      hsv.s = this.clamp01(hsv.s + shade);
      hsv.v = this.clamp01(hsv.v - shade / 2);
    }
    return this.hsvToRgb(hsv.h, hsv.s, hsv.v);
  }
  static rgbToHsv(red, green, blue) {
    let maxChannel = Math.max(red, green, blue);
    let minChannel = Math.min(red, green, blue);
    let delta = maxChannel - minChannel;
    let hue = 0;
    let saturation = maxChannel === 0 ? 0 : delta / maxChannel;
    if (delta !== 0) {
      if (maxChannel === red) {
        hue = (green - blue) / delta;
        if (green < blue) {
          hue += 6;
        }
      } else {
        if (maxChannel === green) {
          hue = (blue - red) / delta + 2;
        } else {
          hue = (red - green) / delta + 4;
        }
      }
      hue /= 6;
    }
    return { h: hue, s: saturation, v: maxChannel };
  }
  static hsvToRgb(hue, saturation, value) {
    hue -= Math.floor(hue);
    if (saturation === 0) return this.toColor(value, value, value);
    let scaledHue = hue * 6;
    let sector = Math.trunc(Math.floor(scaledHue));
    let fraction = scaledHue - sector;
    let low = value * (1 - saturation);
    let descending = value * (1 - saturation * fraction);
    let ascending = value * (1 - saturation * (1 - fraction));
    switch (sector % 6) {
      case 0:
        return this.toColor(value, ascending, low);
      case 1:
        return this.toColor(descending, value, low);
      case 2:
        return this.toColor(low, value, ascending);
      case 3:
        return this.toColor(low, descending, value);
      case 4:
        return this.toColor(ascending, low, value);
      default:
        return this.toColor(value, low, descending);
    }
  }
  static toColor(red, green, blue) {
    return ((this.toByte(red) << 16) | (this.toByte(green) << 8) | this.toByte(blue)) >>> 0;
  }
  static toByte(value) {
    return Math.round(this.clamp01(value) * 255) >>> 0;
  }
  static clamp01(value) {
    return Number.isNaN(value) || value < 0 ? 0 : value > 1 ? 1 : value;
  }
};
