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
  static resolve(e) {
    switch (e) {
      case this.GREEN:
        return this.color(e, 3584586, false);
      case this.LIME_GREEN:
        return this.color(e, 9296949, false);
      case this.YELLOW:
        return this.color(e, 16767037, false);
      case this.ORANGE:
        return this.color(e, 16752420, false);
      case this.RED:
        return this.color(e, 14625054, false);
      case this.CYAN:
        return this.color(e, 4379880, false);
      case this.BLUE:
        return this.color(e, 3898851, false);
      case this.PURPLE:
        return this.color(e, 8868305, false);
      case this.PINK:
        return this.color(e, 16740275, false);
      case this.BROWN:
        return this.color(e, 9065274, false);
      case this.BEIGE:
        return this.color(e, 14074508, false);
      case this.TEAL:
        return this.color(e, 3127208, false);
      case this.INDIGO:
        return this.color(e, 5069783, false);
      case this.MAGENTA:
        return this.color(e, 14044097, false);
      case this.LIGHT_BLUE:
        return this.color(e, 8572927, false);
      case this.FIRE_ORANGE:
        return this.color(e, 16734751, false);
      case this.DARK_GREEN:
        return this.color(e, 2060090, false);
      case this.DARK_BLUE:
        return this.color(e, 2047375, false);
      case this.WHITE:
        return this.color(e, 14211288, false);
      case this.BRONZE:
        return this.color(e, 13467442, true);
      case this.SILVER:
        return this.color(e, 12632256, true);
      case this.GOLD:
        return this.color(e, 16762941, true);
      case this.DIAMOND:
        return this.color(e, 9366271, true);
      case this.EMERALD:
        return this.color(e, 2606187, true);
      case this.DYNAMIC_RED_TO_GREEN:
        return this.color(e, 14625054, false);
      case this.DYNAMIC_LEVELLING:
        return this.color(e, 3001374, false);
      case this.DYNAMIC_TEAM_COLOR:
        return this.color(e, 14211288, false);
      case this.DYNAMIC_DELEGATED:
        return this.color(e, 16777215, false);
      default:
        return this.color(this.NOT_APPLICABLE, 16777215, false);
    }
  }
  static resolvePaintColor(e, map = null) {
    let r = this.resolve(e);
    let a = this.parseExtraBoolean(this.readExtra(map, "metallic"));
    let s = this.parseExtraColor(this.readExtra(map, "color"));
    return { typeName: r.typeName, rgb: s ?? r.rgb, isMetallic: a ?? r.isMetallic };
  }
  static resolveTargetPaintColor(e, t = null, r = 0, a = null) {
    let s = this.resolve(e);
    if (s.typeName === this.DYNAMIC_RED_TO_GREEN) {
      let o = this.resolveDynamicRedToGreenBand(r);
      return { typeName: s.typeName, rgb: o.rgb, isMetallic: false, dynamicBandIndex: o.index };
    }
    return s.typeName === this.DYNAMIC_LEVELLING
      ? { typeName: s.typeName, rgb: this.resolveDynamicLevellingRgb(a), isMetallic: false, snapTransition: true }
      : s.typeName === this.DYNAMIC_DELEGATED || s.typeName === this.DYNAMIC_TEAM_COLOR
        ? {
            typeName: s.typeName,
            rgb: this.parseExtraColor(this.readExtra(a, "delegated_color")) ?? s.rgb,
            isMetallic: false,
            snapTransition: true,
          }
        : this.resolvePaintColor(e, t);
  }
  static resolveDynamicPaintBandRgb(e, t) {
    return this.resolve(e).typeName !== this.DYNAMIC_RED_TO_GREEN
      ? null
      : this.DYNAMIC_RED_TO_GREEN_BAND_RGBS[Math.max(0, Math.min(2, Math.trunc(t)))];
  }
  static isDynamicPaintColor(e) {
    return this.resolve(e).typeName.indexOf("DYNAMIC_") === 0;
  }
  static parseRgbColor(e) {
    return this.parseExtraColor(e);
  }
  static color(typeName, t, isMetallic) {
    return { typeName, rgb: t & 16777215, isMetallic };
  }
  static resolveDynamicRedToGreenBand(e) {
    let t = isFinite(e) ? Math.max(0, Math.min(1, e)) : 0;
    let r = t < 1 / 3 ? 0 : t < 2 / 3 ? 1 : 2;
    return { index: r, rgb: this.DYNAMIC_RED_TO_GREEN_BAND_RGBS[r] };
  }
  static resolveDynamicLevellingRgb(map) {
    let t = this.parseExtraNumber(this.readExtra(map, "max_level"));
    let r = t == null ? 0 : t | 0;
    let a = String(this.readExtra(map, "is_maxed")).toLowerCase() === "true";
    if (r <= 1)
      return this.rgbFromHsv(
        a ? this.DYNAMIC_LEVELLING_END_HUE : this.DYNAMIC_LEVELLING_START_HUE,
        this.DYNAMIC_LEVELLING_SATURATION,
        this.DYNAMIC_LEVELLING_VALUE,
      );
    let s = this.parseExtraNumber(this.readExtra(map, "current_level"));
    let o = Math.max(0, Math.min(1, ((s == null ? 0 : s | 0) - 1) / (r - 1)));
    let d = this.DYNAMIC_LEVELLING_START_HUE + (this.DYNAMIC_LEVELLING_END_HUE - this.DYNAMIC_LEVELLING_START_HUE) * o;
    return this.rgbFromHsv(d, this.DYNAMIC_LEVELLING_SATURATION, this.DYNAMIC_LEVELLING_VALUE);
  }
  static rgbFromHsv(e, t, r) {
    let a = ((e % 360) + 360) % 360;
    let s = r * t;
    let o = a / 60;
    let d = s * (1 - Math.abs((o % 2) - 1));
    let c = r - s;
    let f = this.resolveRgbFromHueSection(o, s, d);
    return (
      ((Math.floor((f[0] + c) * 255) << 16) | (Math.floor((f[1] + c) * 255) << 8) | Math.floor((f[2] + c) * 255)) >>> 0
    );
  }
  static resolveRgbFromHueSection(e, t, r) {
    return e < 1
      ? [t, r, 0]
      : e < 2
        ? [r, t, 0]
        : e < 3
          ? [0, t, r]
          : e < 4
            ? [0, r, t]
            : e < 5
              ? [r, 0, t]
              : [t, 0, r];
  }
  static parseExtraNumber(e) {
    let t = Number(e);
    return isFinite(t) ? t : null;
  }
  static parseExtraBoolean(e) {
    switch (e == null ? "" : e.toLowerCase()) {
      case "true":
        return true;
      case "false":
        return false;
      default:
        return null;
    }
  }
  static parseExtraColor(e) {
    if (e == null) return null;
    let t = e
      .replace(/^\s+|\s+$/g, "")
      .replace(/^#/, "")
      .replace(/^0x/i, "");
    return /^[0-9a-f]{6}$/i.test(t) ? parseInt(t, 16) & 16777215 : null;
  }
  static readExtra(map, t) {
    return map == null || map.getValue(t) == null ? null : String(map.getValue(t)).replace(/^\s+|\s+$/g, "");
  }
};
