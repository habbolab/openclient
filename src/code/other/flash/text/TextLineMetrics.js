var TextLineMetrics = class {
  constructor(x = 0, width = 0, height = 0, ascent = 0, descent = 0, leading = 0) {
    this.x = x;
    this.width = width;
    this.height = height;
    this.ascent = ascent;
    this.descent = descent;
    this.leading = leading;
  }
  static {
    __name(this, "TextLineMetrics");
  }
};
