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
  set size(e) {
    if (e == null) {
      this._size = null;
      return;
    }
    let t = Number(e);
    this._size = Number.isFinite(t) ? roundTiesEven(t) | 0 : Number.isNaN(t) ? 0 : -1;
  }
  withChanges(e) {
    let flashTextFormat = new FlashTextFormat(
      e.font ?? this.font,
      e.size ?? this.size,
      e.color ?? this.color,
      e.bold ?? this.bold,
      e.italic ?? this.italic,
      e.underline ?? this.underline,
      e.url ?? this.url,
      e.target ?? this.target,
      e.align ?? this.align,
      e.leftMargin ?? this.leftMargin,
      e.rightMargin ?? this.rightMargin,
      e.indent ?? this.indent,
      e.leading ?? this.leading,
    );
    flashTextFormat.kerning = e.kerning ?? this.kerning;
    flashTextFormat.letterSpacing = e.letterSpacing ?? this.letterSpacing;
    flashTextFormat.tabStops = e.tabStops ?? this.tabStops;
    return flashTextFormat;
  }
  clone() {
    return Object.assign(new FlashTextFormat(), this);
  }
};
