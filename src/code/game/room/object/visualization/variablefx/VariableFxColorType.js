var VariableFxColorType = class {
  static {
    __name(this, "VariableFxColorType");
  }
  static NOT_APPLICABLE = "NOT_APPLICABLE";
  static DYNAMIC_DELEGATED = "DYNAMIC_DELEGATED";
  static GREEN = "GREEN";
  static LIME_GREEN = "LIME_GREEN";
  static YELLOW = "YELLOW";
  static ORANGE = "ORANGE";
  static RED = "RED";
  static CYAN = "CYAN";
  static BLUE = "BLUE";
  static PURPLE = "PURPLE";
  static PINK = "PINK";
  static BROWN = "BROWN";
  static BEIGE = "BEIGE";
  static TEAL = "TEAL";
  static INDIGO = "INDIGO";
  static MAGENTA = "MAGENTA";
  static LIGHT_BLUE = "LIGHT_BLUE";
  static FIRE_ORANGE = "FIRE_ORANGE";
  static DARK_GREEN = "DARK_GREEN";
  static DARK_BLUE = "DARK_BLUE";
  static WHITE = "WHITE";
  static BRONZE = "BRONZE";
  static SILVER = "SILVER";
  static GOLD = "GOLD";
  static DIAMOND = "DIAMOND";
  static EMERALD = "EMERALD";
  static DYNAMIC_RED_TO_GREEN = "DYNAMIC_RED_TO_GREEN";
  static DYNAMIC_LEVELLING = "DYNAMIC_LEVELLING";
  static DYNAMIC_TEAM_COLOR = "DYNAMIC_TEAM_COLOR";
  static DYNAMIC_RED_TO_GREEN_BAND_RGBS = [15672088, 16554256, 904478];
  static DYNAMIC_LEVELLING_START_HUE = 115;
  static DYNAMIC_LEVELLING_END_HUE = 360;
  static DYNAMIC_LEVELLING_SATURATION = 0.85;
  static DYNAMIC_LEVELLING_VALUE = 0.8;
  static resolve(typeName) {
    switch (typeName) {
      case this.GREEN:
        return this.color(typeName, 3584586, false);
      case this.LIME_GREEN:
        return this.color(typeName, 9296949, false);
      case this.YELLOW:
        return this.color(typeName, 16767037, false);
      case this.ORANGE:
        return this.color(typeName, 16752420, false);
      case this.RED:
        return this.color(typeName, 14625054, false);
      case this.CYAN:
        return this.color(typeName, 4379880, false);
      case this.BLUE:
        return this.color(typeName, 3898851, false);
      case this.PURPLE:
        return this.color(typeName, 8868305, false);
      case this.PINK:
        return this.color(typeName, 16740275, false);
      case this.BROWN:
        return this.color(typeName, 9065274, false);
      case this.BEIGE:
        return this.color(typeName, 14074508, false);
      case this.TEAL:
        return this.color(typeName, 3127208, false);
      case this.INDIGO:
        return this.color(typeName, 5069783, false);
      case this.MAGENTA:
        return this.color(typeName, 14044097, false);
      case this.LIGHT_BLUE:
        return this.color(typeName, 8572927, false);
      case this.FIRE_ORANGE:
        return this.color(typeName, 16734751, false);
      case this.DARK_GREEN:
        return this.color(typeName, 2060090, false);
      case this.DARK_BLUE:
        return this.color(typeName, 2047375, false);
      case this.WHITE:
        return this.color(typeName, 14211288, false);
      case this.BRONZE:
        return this.color(typeName, 13467442, true);
      case this.SILVER:
        return this.color(typeName, 12632256, true);
      case this.GOLD:
        return this.color(typeName, 16762941, true);
      case this.DIAMOND:
        return this.color(typeName, 9366271, true);
      case this.EMERALD:
        return this.color(typeName, 2606187, true);
      case this.DYNAMIC_RED_TO_GREEN:
        return this.color(typeName, 14625054, false);
      case this.DYNAMIC_LEVELLING:
        return this.color(typeName, 3001374, false);
      case this.DYNAMIC_TEAM_COLOR:
        return this.color(typeName, 14211288, false);
      case this.DYNAMIC_DELEGATED:
        return this.color(typeName, 16777215, false);
      default:
        return this.color(this.NOT_APPLICABLE, 16777215, false);
    }
  }
  static resolvePaintColor(typeName, map = null) {
    let baseColor = this.resolve(typeName);
    let isMetallic = this.parseExtraBoolean(this.readExtra(map, "metallic"));
    let rgb = this.parseExtraColor(this.readExtra(map, "color"));
    return { typeName: baseColor.typeName, rgb: rgb ?? baseColor.rgb, isMetallic: isMetallic ?? baseColor.isMetallic };
  }
  static resolveTargetPaintColor(typeName, paintExtra = null, progress = 0, extra = null) {
    let baseColor = this.resolve(typeName);
    if (baseColor.typeName === this.DYNAMIC_RED_TO_GREEN) {
      let band = this.resolveDynamicRedToGreenBand(progress);
      return { typeName: baseColor.typeName, rgb: band.rgb, isMetallic: false, dynamicBandIndex: band.index };
    }
    return baseColor.typeName === this.DYNAMIC_LEVELLING
      ? {
          typeName: baseColor.typeName,
          rgb: this.resolveDynamicLevellingRgb(extra),
          isMetallic: false,
          snapTransition: true,
        }
      : baseColor.typeName === this.DYNAMIC_DELEGATED || baseColor.typeName === this.DYNAMIC_TEAM_COLOR
        ? {
            typeName: baseColor.typeName,
            rgb: this.parseExtraColor(this.readExtra(extra, "delegated_color")) ?? baseColor.rgb,
            isMetallic: false,
            snapTransition: true,
          }
        : this.resolvePaintColor(typeName, paintExtra);
  }
  static resolveDynamicPaintBandRgb(typeName, bandIndex) {
    return this.resolve(typeName).typeName !== this.DYNAMIC_RED_TO_GREEN
      ? null
      : this.DYNAMIC_RED_TO_GREEN_BAND_RGBS[Math.max(0, Math.min(2, Math.trunc(bandIndex)))];
  }
  static isDynamicPaintColor(typeName) {
    return this.resolve(typeName).typeName.indexOf("DYNAMIC_") === 0;
  }
  static parseRgbColor(value) {
    return this.parseExtraColor(value);
  }
  static color(typeName, rawRgb, isMetallic) {
    return { typeName, rgb: rawRgb & 16777215, isMetallic };
  }
  static resolveDynamicRedToGreenBand(progress) {
    let clamped = isFinite(progress) ? Math.max(0, Math.min(1, progress)) : 0;
    let index = clamped < 1 / 3 ? 0 : clamped < 2 / 3 ? 1 : 2;
    return { index, rgb: this.DYNAMIC_RED_TO_GREEN_BAND_RGBS[index] };
  }
  static resolveDynamicLevellingRgb(map) {
    let maxLevelValue = this.parseExtraNumber(this.readExtra(map, "max_level"));
    let maxLevel = maxLevelValue == null ? 0 : maxLevelValue | 0;
    let isMaxed = String(this.readExtra(map, "is_maxed")).toLowerCase() === "true";
    if (maxLevel <= 1)
      return this.rgbFromHsv(
        isMaxed ? this.DYNAMIC_LEVELLING_END_HUE : this.DYNAMIC_LEVELLING_START_HUE,
        this.DYNAMIC_LEVELLING_SATURATION,
        this.DYNAMIC_LEVELLING_VALUE,
      );
    let currentLevelValue = this.parseExtraNumber(this.readExtra(map, "current_level"));
    let levelFraction = Math.max(
      0,
      Math.min(1, ((currentLevelValue == null ? 0 : currentLevelValue | 0) - 1) / (maxLevel - 1)),
    );
    let hue =
      this.DYNAMIC_LEVELLING_START_HUE +
      (this.DYNAMIC_LEVELLING_END_HUE - this.DYNAMIC_LEVELLING_START_HUE) * levelFraction;
    return this.rgbFromHsv(hue, this.DYNAMIC_LEVELLING_SATURATION, this.DYNAMIC_LEVELLING_VALUE);
  }
  static rgbFromHsv(hue, saturation, value) {
    let normalizedHue = ((hue % 360) + 360) % 360;
    let chroma = value * saturation;
    let hueSection = normalizedHue / 60;
    let secondary = chroma * (1 - Math.abs((hueSection % 2) - 1));
    let match = value - chroma;
    let rgbFractions = this.resolveRgbFromHueSection(hueSection, chroma, secondary);
    return (
      ((Math.floor((rgbFractions[0] + match) * 255) << 16) |
        (Math.floor((rgbFractions[1] + match) * 255) << 8) |
        Math.floor((rgbFractions[2] + match) * 255)) >>>
      0
    );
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
  static parseExtraNumber(value) {
    let number = Number(value);
    return isFinite(number) ? number : null;
  }
  static parseExtraBoolean(value) {
    switch (value == null ? "" : value.toLowerCase()) {
      case "true":
        return true;
      case "false":
        return false;
      default:
        return null;
    }
  }
  static parseExtraColor(value) {
    if (value == null) return null;
    let hex = value
      .replace(/^\s+|\s+$/g, "")
      .replace(/^#/, "")
      .replace(/^0x/i, "");
    return /^[0-9a-f]{6}$/i.test(hex) ? parseInt(hex, 16) & 16777215 : null;
  }
  static readExtra(map, key) {
    return map == null || map.getValue(key) == null ? null : String(map.getValue(key)).replace(/^\s+|\s+$/g, "");
  }
};
