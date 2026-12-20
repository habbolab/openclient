function init() {
  for (let i = 0; i < 16; i++) {
    let row = [];
    rotationCayley.push(row);
    for (let j = 0; j < 16; j++) {
      let resultUx = signum(groupD8Ux[i] * groupD8Ux[j] + groupD8Vx[i] * groupD8Uy[j]);
      let resultUy = signum(groupD8Uy[i] * groupD8Ux[j] + groupD8Vy[i] * groupD8Uy[j]);
      let resultVx = signum(groupD8Ux[i] * groupD8Vx[j] + groupD8Vx[i] * groupD8Vy[j]);
      let resultVy = signum(groupD8Uy[i] * groupD8Vx[j] + groupD8Vy[i] * groupD8Vy[j]);
      for (let k = 0; k < 16; k++)
        if (
          groupD8Ux[k] === resultUx &&
          groupD8Uy[k] === resultUy &&
          groupD8Vx[k] === resultVx &&
          groupD8Vy[k] === resultVy
        ) {
          row.push(k);
          break;
        }
    }
  }
  for (let i = 0; i < 16; i++) {
    let matrix = new Matrix();
    matrix.set(groupD8Ux[i], groupD8Uy[i], groupD8Vx[i], groupD8Vy[i], 0, 0);
    rotationMatrices.push(matrix);
  }
}
var groupD8Ux;
var groupD8Uy;
var groupD8Vx;
var groupD8Vy;
var rotationCayley;
var rotationMatrices;
var signum;
var groupD8;
var initGroupD8 = __esm(() => {
  "use strict";

  initMatrix();
  groupD8Ux = [1, 1, 0, -1, -1, -1, 0, 1, 1, 1, 0, -1, -1, -1, 0, 1];
  groupD8Uy = [0, 1, 1, 1, 0, -1, -1, -1, 0, 1, 1, 1, 0, -1, -1, -1];
  groupD8Vx = [0, -1, -1, -1, 0, 1, 1, 1, 0, 1, 1, 1, 0, -1, -1, -1];
  groupD8Vy = [1, 1, 0, -1, -1, -1, 0, 1, -1, -1, 0, 1, 1, 1, 0, -1];
  rotationCayley = [];
  rotationMatrices = [];
  signum = Math.sign;
  __name(init, "init");
  init();
  groupD8 = {
    E: 0,
    SE: 1,
    S: 2,
    SW: 3,
    W: 4,
    NW: 5,
    N: 6,
    NE: 7,
    MIRROR_VERTICAL: 8,
    MAIN_DIAGONAL: 10,
    MIRROR_HORIZONTAL: 12,
    REVERSE_DIAGONAL: 14,
    uX: __name((rotation) => groupD8Ux[rotation], "uX"),
    uY: __name((rotation) => groupD8Uy[rotation], "uY"),
    vX: __name((rotation) => groupD8Vx[rotation], "vX"),
    vY: __name((rotation) => groupD8Vy[rotation], "vY"),
    inv: __name((rotation) => (rotation & 8 ? rotation & 15 : -rotation & 7), "inv"),
    add: __name((first, second) => rotationCayley[first][second], "add"),
    sub: __name((first, second) => rotationCayley[first][groupD8.inv(second)], "sub"),
    rotate180: __name((rotation) => rotation ^ 4, "rotate180"),
    isVertical: __name((rotation) => (rotation & 3) === 2, "isVertical"),
    byDirection: __name(
      (dx, dy) =>
        Math.abs(dx) * 2 <= Math.abs(dy)
          ? dy >= 0
            ? groupD8.S
            : groupD8.N
          : Math.abs(dy) * 2 <= Math.abs(dx)
            ? dx > 0
              ? groupD8.E
              : groupD8.W
            : dy > 0
              ? dx > 0
                ? groupD8.SE
                : groupD8.SW
              : dx > 0
                ? groupD8.NE
                : groupD8.NW,
      "byDirection",
    ),
    matrixAppendRotationInv: __name((matrix, rotation, tx = 0, ty = 0, width = 0, height = 0) => {
      let rotationMatrix = rotationMatrices[groupD8.inv(rotation)];
      let rotA = rotationMatrix.a;
      let rotB = rotationMatrix.b;
      let rotC = rotationMatrix.c;
      let rotD = rotationMatrix.d;
      let translateX = tx - Math.min(0, rotA * width, rotC * height, rotA * width + rotC * height);
      let translateY = ty - Math.min(0, rotB * width, rotD * height, rotB * width + rotD * height);
      let matrixA = matrix.a;
      let matrixB = matrix.b;
      let matrixC = matrix.c;
      let matrixD = matrix.d;
      matrix.a = rotA * matrixA + rotB * matrixC;
      matrix.b = rotA * matrixB + rotB * matrixD;
      matrix.c = rotC * matrixA + rotD * matrixC;
      matrix.d = rotC * matrixB + rotD * matrixD;
      matrix.tx = translateX * matrixA + translateY * matrixC + matrix.tx;
      matrix.ty = translateX * matrixB + translateY * matrixD + matrix.ty;
    }, "matrixAppendRotationInv"),
    transformRectCoords: __name((rect, sourceFrame, rotation, out) => {
      let { x: rectX, y: rectY, width: rectWidth, height: rectHeight } = rect;
      let { x: frameX, y: frameY, width: frameWidth, height: frameHeight } = sourceFrame;
      return rotation === groupD8.E
        ? (out.set(rectX + frameX, rectY + frameY, rectWidth, rectHeight), out)
        : rotation === groupD8.S
          ? out.set(frameWidth - rectY - rectHeight + frameX, rectX + frameY, rectHeight, rectWidth)
          : rotation === groupD8.W
            ? out.set(
                frameWidth - rectX - rectWidth + frameX,
                frameHeight - rectY - rectHeight + frameY,
                rectWidth,
                rectHeight,
              )
            : rotation === groupD8.N
              ? out.set(rectY + frameX, frameHeight - rectX - rectWidth + frameY, rectHeight, rectWidth)
              : out.set(rectX + frameX, rectY + frameY, rectWidth, rectHeight);
    }, "transformRectCoords"),
  };
});
