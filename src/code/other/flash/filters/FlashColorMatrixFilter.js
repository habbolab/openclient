var FlashColorMatrixFilter = class {
  static {
    __name(this, "ColorMatrixFilter");
  }
  matrix;
  constructor(e) {
    this.matrix = e ?? [1, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 1, 0];
  }
};
