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
  set color(value) {
    this.redMultiplier = 0;
    this.greenMultiplier = 0;
    this.blueMultiplier = 0;
    this.redOffset = (value >>> 16) & 255;
    this.greenOffset = (value >>> 8) & 255;
    this.blueOffset = value & 255;
  }
  concat(other) {
    this.redMultiplier *= other.redMultiplier;
    this.greenMultiplier *= other.greenMultiplier;
    this.blueMultiplier *= other.blueMultiplier;
    this.alphaMultiplier *= other.alphaMultiplier;
    this.redOffset += other.redOffset;
    this.greenOffset += other.greenOffset;
    this.blueOffset += other.blueOffset;
    this.alphaOffset += other.alphaOffset;
  }
};
