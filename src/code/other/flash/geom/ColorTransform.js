var ColorTransform = class {
  constructor(
    redMultiplier = 1,
    greenMultiplier = 1,
    blueMultiplier = 1,
    alphaMultiplier = 1,
    redOffset = 0,
    greenOffset = 0,
    blueOffset = 0,
    alphaOffset = 0,
  ) {
    this.redMultiplier = redMultiplier;
    this.greenMultiplier = greenMultiplier;
    this.blueMultiplier = blueMultiplier;
    this.alphaMultiplier = alphaMultiplier;
    this.redOffset = redOffset;
    this.greenOffset = greenOffset;
    this.blueOffset = blueOffset;
    this.alphaOffset = alphaOffset;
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
