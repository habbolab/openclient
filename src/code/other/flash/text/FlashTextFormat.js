var FlashTextFormat = class FlashTextFormat {
  static {
    __name(this, "FlashTextFormat");
  }
  _size = null;
  font;
  color;
  bold;
  italic;
  underline;
  url;
  target;
  align;
  leftMargin;
  rightMargin;
  indent;
  leading;
  kerning;
  letterSpacing;
  tabStops = null;
  constructor(
    font = null,
    size = null,
    color = null,
    bold = null,
    italic = null,
    underline = null,
    url = null,
    target = null,
    align = null,
    leftMargin = null,
    rightMargin = null,
    indent = null,
    leading = null,
  ) {
    this.font = font;
    this.size = size;
    this.color = color;
    this.bold = bold;
    this.italic = italic;
    this.underline = underline;
    this.url = url;
    this.target = target;
    this.align = align;
    this.leftMargin = leftMargin;
    this.rightMargin = rightMargin;
    this.indent = indent;
    this.leading = leading;
    this.kerning = null;
    this.letterSpacing = null;
  }
  get size() {
    return this._size;
  }
  set size(value) {
    if (value == null) {
      this._size = null;
      return;
    }
    let numericSize = Number(value);
    this._size = Number.isFinite(numericSize) ? roundTiesEven(numericSize) | 0 : Number.isNaN(numericSize) ? 0 : -1;
  }
  withChanges(changes) {
    let flashTextFormat = new FlashTextFormat(
      changes.font ?? this.font,
      changes.size ?? this.size,
      changes.color ?? this.color,
      changes.bold ?? this.bold,
      changes.italic ?? this.italic,
      changes.underline ?? this.underline,
      changes.url ?? this.url,
      changes.target ?? this.target,
      changes.align ?? this.align,
      changes.leftMargin ?? this.leftMargin,
      changes.rightMargin ?? this.rightMargin,
      changes.indent ?? this.indent,
      changes.leading ?? this.leading,
    );
    flashTextFormat.kerning = changes.kerning ?? this.kerning;
    flashTextFormat.letterSpacing = changes.letterSpacing ?? this.letterSpacing;
    flashTextFormat.tabStops = changes.tabStops ?? this.tabStops;
    return flashTextFormat;
  }
  clone() {
    return Object.assign(new FlashTextFormat(), this);
  }
};
