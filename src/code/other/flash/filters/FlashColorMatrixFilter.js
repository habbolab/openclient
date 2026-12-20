var FlashColorMatrixFilter = class {
  static {
    __name(this, "ColorMatrixFilter");
  }
  matrix;
  constructor(matrix) {
    this.matrix = matrix ?? [1, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 1, 0];
  }
};
