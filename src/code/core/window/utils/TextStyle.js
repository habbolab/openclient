var TextStyle = class TextStyle {
  static {
    __name(this, "TextStyle");
  }
  static ADVANCED = "advanced";
  static BOLD = "bold";
  static BOTTOM = "bottom";
  static BOTTOM_LEFT = "bottom-left";
  static BOTTOM_RIGHT = "bottom-right";
  static ITALIC = "italic";
  static LEFT = "left";
  static NONE = "none";
  static NORMAL = "normal";
  static RIGHT = "right";
  static TOP = "top";
  static TOP_LEFT = "top-left";
  static TOP_RIGHT = "top-right";
  static UNDERLINE = "underline";
  name = "";
  color = null;
  fontFamily = "";
  fontSize = null;
  fontStyle = null;
  fontWeight = null;
  kerning = null;
  leading = null;
  letterSpacing = null;
  textDecoration = null;
  textIndent = null;
  antiAliasType = null;
  sharpness = null;
  thickness = null;
  etchingColor = null;
  etchingPosition = null;
  toString() {
    let e = "";
    e += `${this.name} {
`;
    if (this.color) {
      e += `	color: #${String(this.color)};
`;
    }
    if (this.fontFamily) {
      e += `	font-family: ${this.fontFamily};
`;
    }
    if (this.fontSize) {
      e += `	font-size: ${this.fontSize};
`;
    }
    if (this.fontStyle) {
      e += `	font-style: ${this.fontStyle};
`;
    }
    if (this.fontWeight) {
      e += `	font-weight: ${this.fontWeight};
`;
    }
    if (this.kerning) {
      e += `	kerning: ${this.kerning};
`;
    }
    if (this.leading) {
      e += `	leading: ${this.leading};
`;
    }
    if (this.letterSpacing) {
      e += `	letter-spacing: ${this.letterSpacing};
`;
    }
    if (this.textDecoration) {
      e += `	text-decoration: ${this.textDecoration};
`;
    }
    if (this.textIndent) {
      e += `	text-indent: ${this.textIndent};
`;
    }
    if (this.antiAliasType) {
      e += `	anti-alias-type: ${this.antiAliasType};
`;
    }
    if (this.sharpness) {
      e += `	sharpness: ${this.sharpness};
`;
    }
    if (this.thickness) {
      e += `	thickness: ${this.thickness};
`;
    }
    if (this.etchingColor) {
      e += `	etching-color: #${String(this.etchingColor)};
`;
    }
    if (this.etchingPosition) {
      e += `	etching-direction: ${this.etchingPosition};
`;
    }
    e += "}";
    return e;
  }
  equals(textStyle) {
    return (
      this.color === textStyle.color &&
      this.fontFamily === textStyle.fontFamily &&
      this.fontSize === textStyle.fontSize &&
      this.fontStyle === textStyle.fontStyle &&
      this.fontWeight === textStyle.fontWeight &&
      this.kerning === textStyle.kerning &&
      this.leading === textStyle.leading &&
      this.letterSpacing === textStyle.letterSpacing &&
      this.textDecoration === textStyle.textDecoration &&
      this.textIndent === textStyle.textIndent &&
      this.antiAliasType === textStyle.antiAliasType &&
      this.sharpness === textStyle.sharpness &&
      this.thickness === textStyle.thickness &&
      this.etchingColor === textStyle.etchingColor &&
      this.etchingPosition === textStyle.etchingPosition
    );
  }
  clone() {
    let textStyle = new TextStyle();
    textStyle.name = this.name;
    textStyle.color = this.color;
    textStyle.fontFamily = this.fontFamily;
    textStyle.fontSize = this.fontSize;
    textStyle.fontStyle = this.fontStyle;
    textStyle.fontWeight = this.fontWeight;
    textStyle.kerning = this.kerning;
    textStyle.leading = this.leading;
    textStyle.letterSpacing = this.letterSpacing;
    textStyle.textDecoration = this.textDecoration;
    textStyle.textIndent = this.textIndent;
    textStyle.antiAliasType = this.antiAliasType;
    textStyle.sharpness = this.sharpness;
    textStyle.thickness = this.thickness;
    textStyle.etchingColor = this.etchingColor;
    textStyle.etchingPosition = this.etchingPosition;
    return textStyle;
  }
};
