var ChatStyleLibrary = class ChatStyleLibrary {
  static {
    __name(this, "ChatStyleLibrary");
  }
  static DEFAULT_STYLE_ID = 0;
  _assets;
  _styles = new HabboMap();
  constructor(assets) {
    this._assets = assets;
    let t = xmlFactory(String(this._assets.getAssetByName("chatstyles_xml")?.content ?? ""));
    for (let r of t.child("style").toDomElements()) {
      let a = Number(r.getAttribute("id") ?? 0);
      let attribute = r.getAttribute("assetId") ?? "";
      let o = r.getAttribute("systemStyle") === "true";
      let d = r.getAttribute("purchasable") === "true";
      let c = r.getAttribute("hcOnly") === "true";
      let f = r.getAttribute("staffOverrideable") === "true";
      let l = r.getAttribute("allowHTML") === "true";
      let b = r.getAttribute("ambassadorOnly") === "true";
      let _ = r.getAttribute("notification") === "true";
      try {
        let u = this.initializeStyleFromAssets(attribute, o, d, c, f, l, b, _);
        this._styles.add(a, u);
      } catch (error) {
        let p = error instanceof Error ? error.message : String(error);
      }
    }
  }
  dispose() {
    this._styles.dispose();
    this._styles = null;
    this._assets = null;
  }
  get disposed() {
    return this._assets == null;
  }
  getStyleIds() {
    return this._styles.getKeys();
  }
  getStyle(e) {
    return this._styles.getValue(e) ?? this._styles.getValue(ChatStyleLibrary.DEFAULT_STYLE_ID) ?? null;
  }
  initializeStyleFromAssets(e, t, r, a, s, o, d, c) {
    let assets = this._assets;
    let l = String(assets.getAssetByName(`style_${e}_regpoints`)?.content ?? "");
    let content = assets.getAssetByName(`style_${e}_chat_bubble_base`)?.content;
    let configPoint = this.getConfigPoint(l, "9sliceXY");
    let configPoint2 = this.getConfigPoint(l, "9sliceWH");
    let flashRectangle = new FlashRectangle(configPoint.x, configPoint.y, configPoint2.x, configPoint2.y);
    let m = this.hasConfig(l, "faceXY") ? this.getConfigPoint(l, "faceXY") : null;
    let v = null;
    let w = 0;
    let I = null;
    let C = this.hasConfig(l, "anonymous") ? this.getConfigBoolean(l, "anonymous") : false;
    if (!C) {
      v = assets.getAssetByName(`style_${e}_chat_bubble_pointer`)?.content;
      w = Number(this.getConfigCSV(l, "pointerY")[0] ?? 0);
      I = this.hasConfig(l, "pointerXMargins") ? this.getConfigIntArray(l, "pointerXMargins") : null;
    }
    let W = null;
    let T = null;
    if (this.hasConfig(l, "emblemXY") && assets.hasAsset(`style_${e}_chat_bubble_emblem`)) {
      W = assets.getAssetByName(`style_${e}_chat_bubble_emblem`)?.content;
      T = this.getConfigPoint(l, "emblemXY");
    }
    let k = null;
    let S = null;
    if (this.hasConfig(l, "emblemMultilineXY") && assets.hasAsset(`style_${e}_chat_bubble_emblem_multiline`)) {
      k = assets.getAssetByName(`style_${e}_chat_bubble_emblem_multiline`)?.content;
      S = this.getConfigPoint(l, "emblemMultilineXY");
    }
    let V = assets.hasAsset(`style_${e}_icon`) ? assets.getAssetByName(`style_${e}_icon`)?.content : null;
    let configRect = this.getConfigRect(l, "textFieldMargins");
    let content2 = assets.getAssetByName(`style_${e}_selector_preview`)?.content;
    let Y = assets.hasAsset(`style_${e}_chat_bubble_color`)
      ? assets.getAssetByName(`style_${e}_chat_bubble_color`)?.content
      : null;
    let te = this.hasConfig(l, "colorXY") ? this.getConfigPoint(l, "colorXY") : null;
    let J = this.hasConfig(l, "overlapRect") ? this.getConfigRect(l, "overlapRect") : null;
    let ce = this.hasConfig(l, "textColorRGB") ? Number(this.getConfigCSV(l, "textColorRGB")[0] ?? 0) : 0;
    let Ue = this.hasConfig(l, "fontFace") ? String(this.getConfigCSV(l, "fontFace")[0] ?? "Volter") : "Volter";
    let me = this.hasConfig(l, "fontSize") ? Number(this.getConfigCSV(l, "fontSize")[0] ?? 9) : 9;
    let flashTextFormat = new FlashTextFormat(Ue, me, ce);
    let Ct = this.hasConfig(l, "linkColorRGB") ? Number(this.getConfigCSV(l, "linkColorRGB")[0] ?? ce) : ce;
    let q = this.hasConfig(l, "linkHoverColorRGB") ? Number(this.getConfigCSV(l, "linkHoverColorRGB")[0] ?? ce) : ce;
    let pe = this.hasConfig(l, "linkActiveColorRGB") ? Number(this.getConfigCSV(l, "linkActiveColorRGB")[0] ?? ce) : ce;
    let flashStyleSheet = new FlashStyleSheet();
    flashStyleSheet.setStyle("a:link", { textDecoration: "underline", color: this.toHexString(Ct) });
    flashStyleSheet.setStyle("a:active", { color: this.toHexString(pe) });
    flashStyleSheet.setStyle("a:hover", { color: this.toHexString(q) });
    let Oe = this.hasConfig(l, "usePixelPerfectNineSlice")
      ? this.getConfigBoolean(l, "usePixelPerfectNineSlice")
      : false;
    return new ChatStyle(
      content,
      flashRectangle,
      v,
      w,
      I,
      configRect,
      flashTextFormat,
      C,
      W,
      T,
      k,
      S,
      m,
      V,
      content2,
      t,
      r,
      a,
      s,
      d,
      c,
      Y,
      te,
      J,
      o,
      flashStyleSheet,
      Oe,
    );
  }
  toHexString(e) {
    let t = e.toString(16);
    for (; t.length < 6;) t = `0${t}`;
    return `#${t}`;
  }
  hasConfig(e, t) {
    return e.indexOf(t) !== -1;
  }
  getConfigCSV(e, t) {
    let index = e.indexOf(t);
    if (index === -1) return [];
    let index2 = e.indexOf("=", index);
    let s = e.indexOf(
      `\r
`,
      index2,
    );
    if (s === -1) {
      s = e.indexOf(
        `
`,
        index2,
      );
    }
    if (s === -1) {
      s = e.length;
    }
    let o = e.charAt(index2 + 1) === " ";
    return e.substring(index2 + (o ? 2 : 1), s).split(",");
  }
  getConfigPoint(e, t) {
    let configCSV = this.getConfigCSV(e, t);
    return new FlashPoint(Number(configCSV[0] ?? 0), Number(configCSV[1] ?? 0));
  }
  getConfigIntArray(e, t) {
    return this.getConfigCSV(e, t).map((r) => Number(r));
  }
  getConfigRect(e, t) {
    let configCSV = this.getConfigCSV(e, t);
    return new FlashRectangle(
      Number(configCSV[0] ?? 0),
      Number(configCSV[1] ?? 0),
      Number(configCSV[2] ?? 0),
      Number(configCSV[3] ?? 0),
    );
  }
  getConfigBoolean(e, t) {
    return this.getConfigCSV(e, t)[0] === "true";
  }
};
