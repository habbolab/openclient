var ColorConverter = class ColorConverter {
  static {
    __name(this, "ColorConverter");
  }
  static rgbToHSL(rgb) {
    let red = ((rgb >> 16) & 255) / 255;
    let green = ((rgb >> 8) & 255) / 255;
    let blue = (rgb & 255) / 255;
    let max = Math.max(red, green, blue);
    let min = Math.min(red, green, blue);
    let delta = max - min;
    let hue = 0;
    let lightness = 0;
    let saturation = 0;
    if (delta === 0) {
      hue = 0;
    } else {
      if (max === red) {
        hue = green > blue ? (60 * (green - blue)) / delta : (60 * (green - blue)) / delta + 360;
      } else {
        if (max === green) {
          hue = (60 * (blue - red)) / delta + 120;
        } else {
          if (max === blue) {
            hue = (60 * (red - green)) / delta + 240;
          }
        }
      }
    }
    lightness = 0.5 * (max + min);
    if (delta === 0) {
      saturation = 0;
    } else {
      if (lightness <= 0.5) {
        saturation = (delta / lightness) * 0.5;
      } else {
        saturation = (delta / (1 - lightness)) * 0.5;
      }
    }
    let hueByte = Math.round((hue / 360) * 255);
    let saturationByte = Math.round(saturation * 255);
    let lightnessByte = Math.round(lightness * 255);
    return (hueByte << 16) + (saturationByte << 8) + lightnessByte;
  }
  static hslToRGB(hsl) {
    let hue = ((hsl >> 16) & 255) / 255;
    let saturation = ((hsl >> 8) & 255) / 255;
    let lightness = (hsl & 255) / 255;
    let red = 0;
    let green = 0;
    let blue = 0;
    if (saturation > 0) {
      let upperValue = 0;
      if (lightness < 0.5) {
        upperValue = lightness * (1 + saturation);
      } else {
        upperValue = lightness + saturation - lightness * saturation;
      }
      let lowerValue = 2 * lightness - upperValue;
      let redHue = hue + 1 / 3;
      let greenHue = hue;
      let blueHue = hue - 1 / 3;
      if (redHue < 0) {
        redHue += 1;
      } else {
        if (redHue > 1) {
          redHue -= 1;
        }
      }
      if (greenHue < 0) {
        greenHue += 1;
      } else {
        if (greenHue > 1) {
          greenHue -= 1;
        }
      }
      if (blueHue < 0) {
        blueHue += 1;
      } else {
        if (blueHue > 1) {
          blueHue -= 1;
        }
      }
      if (redHue * 6 < 1) {
        red = lowerValue + (upperValue - lowerValue) * 6 * redHue;
      } else {
        if (redHue * 2 < 1) {
          red = upperValue;
        } else {
          if (redHue * 3 < 2) {
            red = lowerValue + (upperValue - lowerValue) * 6 * (2 / 3 - redHue);
          } else {
            red = lowerValue;
          }
        }
      }
      if (greenHue * 6 < 1) {
        green = lowerValue + (upperValue - lowerValue) * 6 * greenHue;
      } else {
        if (greenHue * 2 < 1) {
          green = upperValue;
        } else {
          if (greenHue * 3 < 2) {
            green = lowerValue + (upperValue - lowerValue) * 6 * (2 / 3 - greenHue);
          } else {
            green = lowerValue;
          }
        }
      }
      if (blueHue * 6 < 1) {
        blue = lowerValue + (upperValue - lowerValue) * 6 * blueHue;
      } else {
        if (blueHue * 2 < 1) {
          blue = upperValue;
        } else {
          if (blueHue * 3 < 2) {
            blue = lowerValue + (upperValue - lowerValue) * 6 * (2 / 3 - blueHue);
          } else {
            blue = lowerValue;
          }
        }
      }
    } else {
      red = lightness;
      green = lightness;
      blue = lightness;
    }
    let redByte = Math.round(red * 255);
    let greenByte = Math.round(green * 255);
    let blueByte = Math.round(blue * 255);
    return (redByte << 16) + (greenByte << 8) + blueByte;
  }
  static rgb2xyz(rgb) {
    let red = ((rgb >> 16) & 255) / 255;
    let green = ((rgb >> 8) & 255) / 255;
    let blue = (rgb & 255) / 255;
    red = red > 0.04045 ? Math.pow((red + 0.055) / 1.055, 2.4) : red / 12.92;
    green = green > 0.04045 ? Math.pow((green + 0.055) / 1.055, 2.4) : green / 12.92;
    blue = blue > 0.04045 ? Math.pow((blue + 0.055) / 1.055, 2.4) : blue / 12.92;
    red *= 100;
    green *= 100;
    blue *= 100;
    return new Vector3d(
      red * 0.4124 + green * 0.3576 + blue * 0.1805,
      red * 0.2126 + green * 0.7152 + blue * 0.0722,
      red * 0.0193 + green * 0.1192 + blue * 0.9505,
    );
  }
  static xyz2CieLab(vector3d) {
    let xNormalized = vector3d.x / 95.047;
    let yNormalized = vector3d.y / 100;
    let zNormalized = vector3d.z / 108.883;
    xNormalized = xNormalized > 0.008856 ? Math.pow(xNormalized, 1 / 3) : 7.787 * xNormalized + 16 / 116;
    yNormalized = yNormalized > 0.008856 ? Math.pow(yNormalized, 1 / 3) : 7.787 * yNormalized + 16 / 116;
    zNormalized = zNormalized > 0.008856 ? Math.pow(zNormalized, 1 / 3) : 7.787 * zNormalized + 16 / 116;
    return new Vector3d(116 * yNormalized - 16, 500 * (xNormalized - yNormalized), 200 * (yNormalized - zNormalized));
  }
  static rgb2CieLab(rgb) {
    return ColorConverter.xyz2CieLab(ColorConverter.rgb2xyz(rgb));
  }
  static hexToUint(hex) {
    return Number.parseInt(hex.replace(/^#/, ""), 16) >>> 0;
  }
};
