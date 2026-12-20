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
  static getStyle(name) {
    return this._textStyles.getValue(name) ?? null;
  }
  static getStyleWithIndex(index) {
    return this._textStyles.getWithIndex(index);
  }
  static setStyle(name, textStyle) {
    let isNew = !this._textStyles.hasKey(name);
    textStyle.name = name;
    this._textStyles.setProperty(name, textStyle);
    if (isNew) {
      this._styleSheetNames.push(name);
      this._eventDispatcher.dispatchEvent?.(new FlashEvent(FlashEvent.ADDED));
    } else {
      this._eventDispatcher.dispatchEvent?.(new FlashEvent(FlashEvent.CHANGE));
    }
  }
  static setStyles(styles, keepDefaultStyles = false) {
    if (keepDefaultStyles) {
      let regularStyle = this._textStyles.getValue(this.REGULAR) ?? null;
      let italicStyle = this._textStyles.getValue(this.ITALIC) ?? null;
      let boldStyle = this._textStyles.getValue(this.BOLD) ?? null;
      this._textStyles.reset();
      if (regularStyle != null) {
        this._textStyles.setProperty(this.REGULAR, regularStyle);
      }
      if (italicStyle != null) {
        this._textStyles.setProperty(this.ITALIC, italicStyle);
      }
      if (boldStyle != null) {
        this._textStyles.setProperty(this.BOLD, boldStyle);
      }
    }
    let length = this._textStyles.length;
    for (let style of styles) {
      this._textStyles.setProperty(style.name, style);
      if (this._styleSheetNames.indexOf(style.name) === -1) {
        this._styleSheetNames.push(style.name);
      }
    }
    this._eventDispatcher.dispatchEvent?.(new FlashEvent(FlashEvent.CHANGE));
    if (this._textStyles.length !== length) {
      this._eventDispatcher.dispatchEvent?.(new FlashEvent(FlashEvent.ADDED));
    }
  }
  static findMatchingTextStyle(css) {
    let parsedStyle = this.parseCSS(css)[0] ?? null;
    if (parsedStyle != null) {
      let value = this._textStyles.getValue(parsedStyle.name) ?? null;
      if (value != null && value.equals(parsedStyle)) return value;
    }
    return null;
  }
  static enumerateStyles() {
    let styles = [];
    let length = this._textStyles.length;
    for (let i = 0; i < length; i++) {
      let withIndex = this._textStyles.getWithIndex(i);
      if (withIndex != null) {
        styles.push(withIndex);
      }
    }
    return styles;
  }
  static enumerateStyleNames() {
    return this._textStyles.getKeys();
  }
  static getStyleNameArrayRef() {
    return this._styleSheetNames;
  }
  static parseCSS(css) {
    let flashStyleSheet = new FlashStyleSheet();
    flashStyleSheet.parseCSS(css);
    let styleNames = this.parseStyleNamesFromCSS(css);
    let textStyles = [];
    for (let styleName of styleNames) {
      let style = flashStyleSheet.getStyle(styleName);
      let textStyle = new TextStyle();
      textStyle.name = styleName;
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
      textStyles.push(textStyle);
    }
    return textStyles;
  }
  static toString() {
    let result = "";
    for (let textStyle of this.enumerateStyles())
      result += `${textStyle.toString()}

`;
    return result;
  }
  static init() {
    this._textStyles = new HabboMap();
    this._styleSheetNames = [];
    this._eventDispatcher = new EventDispatcherWrapper();
    let textStyle = new TextStyle();
    textStyle.name = this.REGULAR;
    textStyle.color = 0;
    textStyle.fontSize = "9";
    textStyle.fontFamily = "Courier";
    textStyle.fontStyle = "normal";
    textStyle.fontWeight = "normal";
    this._textStyles.setProperty(textStyle.name, textStyle);
    this._styleSheetNames.push(textStyle.name);
    textStyle = new TextStyle();
    textStyle.name = this.ITALIC;
    textStyle.color = 0;
    textStyle.fontSize = "9";
    textStyle.fontFamily = "Courier";
    textStyle.fontStyle = "italic";
    textStyle.fontWeight = "normal";
    this._textStyles.setProperty(textStyle.name, textStyle);
    this._styleSheetNames.push(textStyle.name);
    textStyle = new TextStyle();
    textStyle.name = this.BOLD;
    textStyle.color = 0;
    textStyle.fontSize = "9";
    textStyle.fontFamily = "Courier";
    textStyle.fontStyle = "normal";
    textStyle.fontWeight = "bold";
    this._textStyles.setProperty(textStyle.name, textStyle);
    this._styleSheetNames.push(textStyle.name);
  }
  static parseStyleNamesFromCSS(css) {
    let styleNames = [];
    let stripped = css;
    stripped = stripped.split("	").join("");
    stripped = stripped
      .split(
        `
`,
      )
      .join("");
    stripped = stripped.split("\r").join("");
    let blocks = stripped.split(this.TAG_CLOSE);
    if (this.countSubStrings(css, this.TAG_OPEN) !== this.countSubStrings(css, this.TAG_CLOSE))
      throw new Error(`Mismatching amount of "${this.TAG_OPEN}" versus "${this.TAG_CLOSE}", please check the CSS!`);
    for (let block of blocks) {
      for (; block.indexOf(this.CMT_OPEN) === 0;)
        block = block.substring(block.indexOf(this.CMT_CLOSE) + 2, block.length);
      block = block.slice(0, block.indexOf(this.TAG_OPEN)).split(" ").join("");
      if (block.length > 0) {
        styleNames.push(block);
      }
    }
    return styleNames;
  }
  static countSubStrings(text, subString) {
    let count = 0;
    let index = 0;
    for (; (index = text.indexOf(subString, index)) !== -1;) {
      index++;
      count++;
    }
    return count;
  }
};
