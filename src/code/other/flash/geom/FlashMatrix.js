var FlashMatrix = class FlashMatrix {
  constructor(scaleX = 1, skewY = 0, skewX = 0, scaleY = 1, translateX = 0, translateY = 0) {
    this.a = scaleX;
    this.b = skewY;
    this.c = skewX;
    this.d = scaleY;
    this.tx = translateX;
    this.ty = translateY;
  }
  static {
    __name(this, "Matrix");
  }
  static GRADIENT_BOX_SIZE = 1638.4;
  identity() {
    this.a = 1;
    this.b = 0;
    this.c = 0;
    this.d = 1;
    this.tx = 0;
    this.ty = 0;
  }
  createGradientBox(width, height, rotation = 0, offsetX = 0, offsetY = 0) {
    let boxScaleX = width / FlashMatrix.GRADIENT_BOX_SIZE;
    let boxScaleY = height / FlashMatrix.GRADIENT_BOX_SIZE;
    let cosine = Math.cos(rotation);
    let sine = Math.sin(rotation);
    this.a = cosine * boxScaleX;
    this.b = rotation === 0 ? 0 : sine * boxScaleY;
    this.c = rotation === 0 ? 0 : -sine * boxScaleX;
    this.d = cosine * boxScaleY;
    this.tx = offsetX + width / 2;
    this.ty = offsetY + height / 2;
  }
  scale(scaleX, scaleY) {
    this.a *= scaleX;
    this.d *= scaleY;
  }
  rotate(angle) {
    let cosine = Math.cos(angle);
    let sine = Math.sin(angle);
    let { a: oldA, b: oldB, c: oldC, d: oldD, tx: oldTx, ty: oldTy } = this;
    this.a = oldA * cosine - oldB * sine;
    this.b = oldA * sine + oldB * cosine;
    this.c = oldC * cosine - oldD * sine;
    this.d = oldC * sine + oldD * cosine;
    this.tx = oldTx * cosine - oldTy * sine;
    this.ty = oldTx * sine + oldTy * cosine;
  }
  translate(deltaX, deltaY) {
    this.tx += deltaX;
    this.ty += deltaY;
  }
};
