var ChatStyleLibrary = class ChatStyleLibrary {
  static {
    __name(this, "ChatStyleLibrary");
  }
  static DEFAULT_STYLE_ID = 0;
  _assets;
  _styles = new HabboMap();
  constructor(e) {
    this._assets = e;
    let t = xmlFactory(String(this._assets.getAssetByName("chatstyles_xml")?.content ?? ""));
    for (let r of t.child("style").toDomElements()) {
      let a = Number(r.getAttribute("id") ?? 0);
      let s = r.getAttribute("assetId") ?? "";
      let o = r.getAttribute("systemStyle") === "true";
      let d = r.getAttribute("purchasable") === "true";
      let c = r.getAttribute("hcOnly") === "true";
      let f = r.getAttribute("staffOverrideable") === "true";
      let l = r.getAttribute("allowHTML") === "true";
      let b = r.getAttribute("ambassadorOnly") === "true";
      let _ = r.getAttribute("notification") === "true";
      try {
        let u = this.initializeStyleFromAssets(s, o, d, c, f, l, b, _);
        this._styles.add(a, u);
      } catch (u) {
        let p = u instanceof Error ? u.message : String(u);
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
    let f = this._assets;
    let l = String(f.getAssetByName(`style_${e}_regpoints`)?.content ?? "");
    let b = f.getAssetByName(`style_${e}_chat_bubble_base`)?.content;
    let _ = this.getConfigPoint(l, "9sliceXY");
    let u = this.getConfigPoint(l, "9sliceWH");
    let p = new FlashRectangle(_.x, _.y, u.x, u.y);
    let m = this.hasConfig(l, "faceXY") ? this.getConfigPoint(l, "faceXY") : null;
    let v = null;
    let w = 0;
    let I = null;
    let C = this.hasConfig(l, "anonymous") ? this.getConfigBoolean(l, "anonymous") : false;
    if (!C) {
      v = f.getAssetByName(`style_${e}_chat_bubble_pointer`)?.content;
      w = Number(this.getConfigCSV(l, "pointerY")[0] ?? 0);
      I = this.hasConfig(l, "pointerXMargins") ? this.getConfigIntArray(l, "pointerXMargins") : null;
    }
    let E = null;
    let R = null;
    if (this.hasConfig(l, "emblemXY") && f.hasAsset(`style_${e}_chat_bubble_emblem`)) {
      E = f.getAssetByName(`style_${e}_chat_bubble_emblem`)?.content;
      R = this.getConfigPoint(l, "emblemXY");
    }
    let k = null;
    let S = null;
    if (this.hasConfig(l, "emblemMultilineXY") && f.hasAsset(`style_${e}_chat_bubble_emblem_multiline`)) {
      k = f.getAssetByName(`style_${e}_chat_bubble_emblem_multiline`)?.content;
      S = this.getConfigPoint(l, "emblemMultilineXY");
    }
    let G = f.hasAsset(`style_${e}_icon`) ? f.getAssetByName(`style_${e}_icon`)?.content : null;
    let z = this.getConfigRect(l, "textFieldMargins");
    let Y = f.getAssetByName(`style_${e}_selector_preview`)?.content;
    let X = f.hasAsset(`style_${e}_chat_bubble_color`)
      ? f.getAssetByName(`style_${e}_chat_bubble_color`)?.content
      : null;
    let ee = this.hasConfig(l, "colorXY") ? this.getConfigPoint(l, "colorXY") : null;
    let te = this.hasConfig(l, "overlapRect") ? this.getConfigRect(l, "overlapRect") : null;
    let oe = this.hasConfig(l, "textColorRGB") ? Number(this.getConfigCSV(l, "textColorRGB")[0] ?? 0) : 0;
    let He = this.hasConfig(l, "fontFace") ? String(this.getConfigCSV(l, "fontFace")[0] ?? "Volter") : "Volter";
    let le = this.hasConfig(l, "fontSize") ? Number(this.getConfigCSV(l, "fontSize")[0] ?? 9) : 9;
    let Qe = new FlashTextFormat(He, le, oe);
    let wt = this.hasConfig(l, "linkColorRGB") ? Number(this.getConfigCSV(l, "linkColorRGB")[0] ?? oe) : oe;
    let q = this.hasConfig(l, "linkHoverColorRGB") ? Number(this.getConfigCSV(l, "linkHoverColorRGB")[0] ?? oe) : oe;
    let _e = this.hasConfig(l, "linkActiveColorRGB") ? Number(this.getConfigCSV(l, "linkActiveColorRGB")[0] ?? oe) : oe;
    let Se = new FlashStyleSheet();
    Se.setStyle("a:link", { textDecoration: "underline", color: this.toHexString(wt) });
    Se.setStyle("a:active", { color: this.toHexString(_e) });
    Se.setStyle("a:hover", { color: this.toHexString(q) });
    let Pe = this.hasConfig(l, "usePixelPerfectNineSlice")
      ? this.getConfigBoolean(l, "usePixelPerfectNineSlice")
      : false;
    return new ChatStyle(b, p, v, w, I, z, Qe, C, E, R, k, S, m, G, Y, t, r, a, s, d, c, X, ee, te, o, Se, Pe);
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
    let r = e.indexOf(t);
    if (r === -1) return [];
    let a = e.indexOf("=", r);
    let s = e.indexOf(
      `\r
`,
      a,
    );
    if (s === -1) {
      s = e.indexOf(
        `
`,
        a,
      );
    }
    if (s === -1) {
      s = e.length;
    }
    let o = e.charAt(a + 1) === " ";
    return e.substring(a + (o ? 2 : 1), s).split(",");
  }
  getConfigPoint(e, t) {
    let r = this.getConfigCSV(e, t);
    return new FlashPoint(Number(r[0] ?? 0), Number(r[1] ?? 0));
  }
  getConfigIntArray(e, t) {
    return this.getConfigCSV(e, t).map((r) => Number(r));
  }
  getConfigRect(e, t) {
    let r = this.getConfigCSV(e, t);
    return new FlashRectangle(Number(r[0] ?? 0), Number(r[1] ?? 0), Number(r[2] ?? 0), Number(r[3] ?? 0));
  }
  getConfigBoolean(e, t) {
    return this.getConfigCSV(e, t)[0] === "true";
  }
};
