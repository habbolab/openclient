var ColorTransform = class {
  constructor(e = 1, t = 1, r = 1, a = 1, s = 0, o = 0, d = 0, c = 0) {
    this.redMultiplier = e;
    this.greenMultiplier = t;
    this.blueMultiplier = r;
    this.alphaMultiplier = a;
    this.redOffset = s;
    this.greenOffset = o;
    this.blueOffset = d;
    this.alphaOffset = c;
  }
  static {
    __name(this, "ColorTransform");
  }
  get color() {
    return ((this.redOffset & 255) << 16) | ((this.greenOffset & 255) << 8) | (this.blueOffset & 255);
  }
  set color(e) {
    this.redMultiplier = 0;
    this.greenMultiplier = 0;
    this.blueMultiplier = 0;
    this.redOffset = (e >>> 16) & 255;
    this.greenOffset = (e >>> 8) & 255;
    this.blueOffset = e & 255;
  }
  concat(e) {
    this.redMultiplier *= e.redMultiplier;
    this.greenMultiplier *= e.greenMultiplier;
    this.blueMultiplier *= e.blueMultiplier;
    this.alphaMultiplier *= e.alphaMultiplier;
    this.redOffset += e.redOffset;
    this.greenOffset += e.greenOffset;
    this.blueOffset += e.blueOffset;
    this.alphaOffset += e.alphaOffset;
  }
};
