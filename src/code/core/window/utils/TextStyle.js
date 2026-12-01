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
  equals(e) {
    return (
      this.color === e.color &&
      this.fontFamily === e.fontFamily &&
      this.fontSize === e.fontSize &&
      this.fontStyle === e.fontStyle &&
      this.fontWeight === e.fontWeight &&
      this.kerning === e.kerning &&
      this.leading === e.leading &&
      this.letterSpacing === e.letterSpacing &&
      this.textDecoration === e.textDecoration &&
      this.textIndent === e.textIndent &&
      this.antiAliasType === e.antiAliasType &&
      this.sharpness === e.sharpness &&
      this.thickness === e.thickness &&
      this.etchingColor === e.etchingColor &&
      this.etchingPosition === e.etchingPosition
    );
  }
  clone() {
    let e = new TextStyle();
    e.name = this.name;
    e.color = this.color;
    e.fontFamily = this.fontFamily;
    e.fontSize = this.fontSize;
    e.fontStyle = this.fontStyle;
    e.fontWeight = this.fontWeight;
    e.kerning = this.kerning;
    e.leading = this.leading;
    e.letterSpacing = this.letterSpacing;
    e.textDecoration = this.textDecoration;
    e.textIndent = this.textIndent;
    e.antiAliasType = this.antiAliasType;
    e.sharpness = this.sharpness;
    e.thickness = this.thickness;
    e.etchingColor = this.etchingColor;
    e.etchingPosition = this.etchingPosition;
    return e;
  }
};
