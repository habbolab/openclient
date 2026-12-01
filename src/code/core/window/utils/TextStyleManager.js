var TextStyleManager = class {
  static {
    __name(this, "TextStyleManager");
  }
  static REGULAR = "regular";
  static ITALIC = "italic";
  static BOLD = "bold";
  static _textStyles;
  static _styleSheetNames;
  static _eventDispatcher;
  static TAG_OPEN = "{";
  static TAG_CLOSE = "}";
  static CMT_OPEN = "/*";
  static CMT_CLOSE = "*/";
  static {
    this.init();
  }
  static get events() {
    return this._eventDispatcher;
  }
  static getStyle(e) {
    return this._textStyles.getValue(e) ?? null;
  }
  static getStyleWithIndex(e) {
    return this._textStyles.getWithIndex(e);
  }
  static setStyle(e, t) {
    let r = !this._textStyles.hasKey(e);
    t.name = e;
    this._textStyles.setProperty(e, t);
    if (r) {
      this._styleSheetNames.push(e);
      this._eventDispatcher.dispatchEvent?.(new FlashEvent(FlashEvent.ADDED));
    } else {
      this._eventDispatcher.dispatchEvent?.(new FlashEvent(FlashEvent.CHANGE));
    }
  }
  static setStyles(e, t = false) {
    if (t) {
      let a = this._textStyles.getValue(this.REGULAR) ?? null;
      let s = this._textStyles.getValue(this.ITALIC) ?? null;
      let o = this._textStyles.getValue(this.BOLD) ?? null;
      this._textStyles.reset();
      if (a != null) {
        this._textStyles.setProperty(this.REGULAR, a);
      }
      if (s != null) {
        this._textStyles.setProperty(this.ITALIC, s);
      }
      if (o != null) {
        this._textStyles.setProperty(this.BOLD, o);
      }
    }
    let r = this._textStyles.length;
    for (let a of e) {
      this._textStyles.setProperty(a.name, a);
      if (this._styleSheetNames.indexOf(a.name) === -1) {
        this._styleSheetNames.push(a.name);
      }
    }
    this._eventDispatcher.dispatchEvent?.(new FlashEvent(FlashEvent.CHANGE));
    if (this._textStyles.length !== r) {
      this._eventDispatcher.dispatchEvent?.(new FlashEvent(FlashEvent.ADDED));
    }
  }
  static findMatchingTextStyle(e) {
    let t = this.parseCSS(e)[0] ?? null;
    if (t != null) {
      let r = this._textStyles.getValue(t.name) ?? null;
      if (r != null && r.equals(t)) return r;
    }
    return null;
  }
  static enumerateStyles() {
    let e = [];
    let t = this._textStyles.length;
    for (let r = 0; r < t; r++) {
      let a = this._textStyles.getWithIndex(r);
      if (a != null) {
        e.push(a);
      }
    }
    return e;
  }
  static enumerateStyleNames() {
    return this._textStyles.getKeys();
  }
  static getStyleNameArrayRef() {
    return this._styleSheetNames;
  }
  static parseCSS(e) {
    let t = new FlashStyleSheet();
    t.parseCSS(e);
    let r = this.parseStyleNamesFromCSS(e);
    let a = [];
    for (let s of r) {
      let o = t.getStyle(s);
      let d = new TextStyle();
      d.name = s;
      d.color = o?.color ? Number(String(o.color).replace("#", "0x")) : null;
      d.fontFamily = o?.fontFamily ? String(o.fontFamily) : "";
      d.fontSize = o?.fontSize ? parseInt(String(o.fontSize), 10) : null;
      d.fontStyle = o?.fontStyle ? String(o.fontStyle) : null;
      d.fontWeight = o?.fontWeight ? String(o.fontWeight) : null;
      d.kerning = o?.kerning ? o.kerning === "true" : null;
      d.leading = o?.leading ? parseInt(String(o.leading), 10) : null;
      d.letterSpacing = o?.letterSpacing ? parseInt(String(o.letterSpacing), 10) : null;
      d.textDecoration = o?.textDecoration ? String(o.textDecoration) : null;
      d.textIndent = o?.textIndent ? parseInt(String(o.textIndent), 10) : null;
      d.antiAliasType = o?.antiAliasType ? String(o.antiAliasType) : null;
      d.sharpness = o?.sharpness ? parseInt(String(o.sharpness), 10) : null;
      d.thickness = o?.thickness ? parseInt(String(o.thickness), 10) : null;
      d.etchingColor = o?.etchingColor ? Number(String(o.etchingColor).replace("#", "0x")) : null;
      d.etchingPosition = o?.etchingPosition ? String(o.etchingPosition) : null;
      a.push(d);
    }
    return a;
  }
  static toString() {
    let e = "";
    for (let t of this.enumerateStyles())
      e += `${t.toString()}

`;
    return e;
  }
  static init() {
    this._textStyles = new HabboMap();
    this._styleSheetNames = [];
    this._eventDispatcher = new EventDispatcherWrapper();
    let e = new TextStyle();
    e.name = this.REGULAR;
    e.color = 0;
    e.fontSize = "9";
    e.fontFamily = "Courier";
    e.fontStyle = "normal";
    e.fontWeight = "normal";
    this._textStyles.setProperty(e.name, e);
    this._styleSheetNames.push(e.name);
    e = new TextStyle();
    e.name = this.ITALIC;
    e.color = 0;
    e.fontSize = "9";
    e.fontFamily = "Courier";
    e.fontStyle = "italic";
    e.fontWeight = "normal";
    this._textStyles.setProperty(e.name, e);
    this._styleSheetNames.push(e.name);
    e = new TextStyle();
    e.name = this.BOLD;
    e.color = 0;
    e.fontSize = "9";
    e.fontFamily = "Courier";
    e.fontStyle = "normal";
    e.fontWeight = "bold";
    this._textStyles.setProperty(e.name, e);
    this._styleSheetNames.push(e.name);
  }
  static parseStyleNamesFromCSS(e) {
    let t = [];
    let r = e;
    r = r.split("	").join("");
    r = r
      .split(
        `
`,
      )
      .join("");
    r = r.split("\r").join("");
    let a = r.split(this.TAG_CLOSE);
    if (this.countSubStrings(e, this.TAG_OPEN) !== this.countSubStrings(e, this.TAG_CLOSE))
      throw new Error(`Mismatching amount of "${this.TAG_OPEN}" versus "${this.TAG_CLOSE}", please check the CSS!`);
    for (let s of a) {
      for (; s.indexOf(this.CMT_OPEN) === 0;) s = s.substring(s.indexOf(this.CMT_CLOSE) + 2, s.length);
      s = s.slice(0, s.indexOf(this.TAG_OPEN)).split(" ").join("");
      if (s.length > 0) {
        t.push(s);
      }
    }
    return t;
  }
  static countSubStrings(e, t) {
    let r = 0;
    let a = 0;
    for (; (a = e.indexOf(t, a)) !== -1;) {
      a++;
      r++;
    }
    return r;
  }
};
