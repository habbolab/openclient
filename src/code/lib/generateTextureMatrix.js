function generateTextureMatrix(matrix, fillStyle, shape, transform) {
  let textureMatrix = fillStyle.matrix ? matrix.copyFrom(fillStyle.matrix).invert() : matrix.identity();
  if (fillStyle.textureSpace === "local") {
    let bounds = shape.getBounds(shapeBoundsRectangle);
    if (fillStyle.width) {
      bounds.pad(fillStyle.width);
    }
    let { x: boundsX, y: boundsY } = bounds;
    let inverseWidth = 1 / bounds.width;
    let inverseHeight = 1 / bounds.height;
    let offsetX = -boundsX * inverseWidth;
    let offsetY = -boundsY * inverseHeight;
    let originalA = textureMatrix.a;
    let originalB = textureMatrix.b;
    let originalC = textureMatrix.c;
    let originalD = textureMatrix.d;
    textureMatrix.a *= inverseWidth;
    textureMatrix.b *= inverseWidth;
    textureMatrix.c *= inverseHeight;
    textureMatrix.d *= inverseHeight;
    textureMatrix.tx = offsetX * originalA + offsetY * originalC + textureMatrix.tx;
    textureMatrix.ty = offsetX * originalB + offsetY * originalD + textureMatrix.ty;
  } else if (fillStyle.texture.rotate) {
    let { uvs: texture, orig } = fillStyle.texture;
    textureMatrix.scale(1 / orig.width, 1 / orig.height);
    textureMatrix.prepend(
      rotatedTextureUvMatrix.set(
        texture.x1 - texture.x0,
        texture.y1 - texture.y0,
        texture.x3 - texture.x0,
        texture.y3 - texture.y0,
        texture.x0,
        texture.y0,
      ),
    );
  } else {
    textureMatrix.translate(fillStyle.texture.frame.x, fillStyle.texture.frame.y);
    textureMatrix.scale(1 / fillStyle.texture.source.width, 1 / fillStyle.texture.source.height);
  }
  let style = fillStyle.texture.source.style;
  if (!(fillStyle.fill instanceof PixiFillGradient) && style.addressMode === "clamp-to-edge") {
    style.addressMode = "repeat";
    style.update();
  }
  if (transform) {
    textureMatrix.append(transformInverseMatrix.copyFrom(transform).invert());
  }
  return textureMatrix;
}
var transformInverseMatrix;
var shapeBoundsRectangle;
var rotatedTextureUvMatrix;
var initGenerateTextureMatrix = __esm(() => {
  "use strict";

  initMatrix();
  initRectangle();
  initFillGradient();
  transformInverseMatrix = new Matrix();
  shapeBoundsRectangle = new Rectangle();
  rotatedTextureUvMatrix = new Matrix();
  __name(generateTextureMatrix, "generateTextureMatrix");
});
