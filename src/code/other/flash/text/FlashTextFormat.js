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
    e = null,
    t = null,
    r = null,
    a = null,
    s = null,
    o = null,
    d = null,
    c = null,
    f = null,
    l = null,
    b = null,
    _ = null,
    u = null,
  ) {
    this.font = e;
    this.size = t;
    this.color = r;
    this.bold = a;
    this.italic = s;
    this.underline = o;
    this.url = d;
    this.target = c;
    this.align = f;
    this.leftMargin = l;
    this.rightMargin = b;
    this.indent = _;
    this.leading = u;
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
    let t = new FlashTextFormat(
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
    t.kerning = e.kerning ?? this.kerning;
    t.letterSpacing = e.letterSpacing ?? this.letterSpacing;
    t.tabStops = e.tabStops ?? this.tabStops;
    return t;
  }
  clone() {
    return Object.assign(new FlashTextFormat(), this);
  }
};
