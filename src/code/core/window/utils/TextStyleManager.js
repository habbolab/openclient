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
  static setStyle(e, textStyle) {
    let r = !this._textStyles.hasKey(e);
    textStyle.name = e;
    this._textStyles.setProperty(e, textStyle);
    if (r) {
      this._styleSheetNames.push(e);
      this._eventDispatcher.dispatchEvent?.(new FlashEvent(FlashEvent.ADDED));
    } else {
      this._eventDispatcher.dispatchEvent?.(new FlashEvent(FlashEvent.CHANGE));
    }
  }
  static setStyles(e, t = false) {
    if (t) {
      let value = this._textStyles.getValue(this.REGULAR) ?? null;
      let value2 = this._textStyles.getValue(this.ITALIC) ?? null;
      let value3 = this._textStyles.getValue(this.BOLD) ?? null;
      this._textStyles.reset();
      if (value != null) {
        this._textStyles.setProperty(this.REGULAR, value);
      }
      if (value2 != null) {
        this._textStyles.setProperty(this.ITALIC, value2);
      }
      if (value3 != null) {
        this._textStyles.setProperty(this.BOLD, value3);
      }
    }
    let length = this._textStyles.length;
    for (let a of e) {
      this._textStyles.setProperty(a.name, a);
      if (this._styleSheetNames.indexOf(a.name) === -1) {
        this._styleSheetNames.push(a.name);
      }
    }
    this._eventDispatcher.dispatchEvent?.(new FlashEvent(FlashEvent.CHANGE));
    if (this._textStyles.length !== length) {
      this._eventDispatcher.dispatchEvent?.(new FlashEvent(FlashEvent.ADDED));
    }
  }
  static findMatchingTextStyle(e) {
    let t = this.parseCSS(e)[0] ?? null;
    if (t != null) {
      let value = this._textStyles.getValue(t.name) ?? null;
      if (value != null && value.equals(t)) return value;
    }
    return null;
  }
  static enumerateStyles() {
    let e = [];
    let length = this._textStyles.length;
    for (let i = 0; i < length; i++) {
      let withIndex = this._textStyles.getWithIndex(i);
      if (withIndex != null) {
        e.push(withIndex);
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
    let flashStyleSheet = new FlashStyleSheet();
    flashStyleSheet.parseCSS(e);
    let r = this.parseStyleNamesFromCSS(e);
    let a = [];
    for (let s of r) {
      let style = flashStyleSheet.getStyle(s);
      let textStyle = new TextStyle();
      textStyle.name = s;
      textStyle.color = style?.color ? Number(String(style.color).replace("#", "0x")) : null;
      textStyle.fontFamily = style?.fontFamily ? String(style.fontFamily) : "";
      textStyle.fontSize = style?.fontSize ? parseInt(String(style.fontSize), 10) : null;
      textStyle.fontStyle = style?.fontStyle ? String(style.fontStyle) : null;
      textStyle.fontWeight = style?.fontWeight ? String(style.fontWeight) : null;
      textStyle.kerning = style?.kerning ? style.kerning === "true" : null;
      textStyle.leading = style?.leading ? parseInt(String(style.leading), 10) : null;
      textStyle.letterSpacing = style?.letterSpacing ? parseInt(String(style.letterSpacing), 10) : null;
      textStyle.textDecoration = style?.textDecoration ? String(style.textDecoration) : null;
      textStyle.textIndent = style?.textIndent ? parseInt(String(style.textIndent), 10) : null;
      textStyle.antiAliasType = style?.antiAliasType ? String(style.antiAliasType) : null;
      textStyle.sharpness = style?.sharpness ? parseInt(String(style.sharpness), 10) : null;
      textStyle.thickness = style?.thickness ? parseInt(String(style.thickness), 10) : null;
      textStyle.etchingColor = style?.etchingColor ? Number(String(style.etchingColor).replace("#", "0x")) : null;
      textStyle.etchingPosition = style?.etchingPosition ? String(style.etchingPosition) : null;
      a.push(textStyle);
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
