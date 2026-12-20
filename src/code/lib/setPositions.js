function setPositions(sprite, positions) {
  let anchorX = sprite.anchor.x;
  let anchorY = sprite.anchor.y;
  positions[0] = -anchorX * sprite.width;
  positions[1] = -anchorY * sprite.height;
  positions[2] = (1 - anchorX) * sprite.width;
  positions[3] = -anchorY * sprite.height;
  positions[4] = (1 - anchorX) * sprite.width;
  positions[5] = (1 - anchorY) * sprite.height;
  positions[6] = -anchorX * sprite.width;
  positions[7] = (1 - anchorY) * sprite.height;
}
__name(setPositions, "setPositions");
initMatrix();
function applyMatrix(vertices, stride, offset, matrix) {
  let processed = 0;
  let count = vertices.length / (stride || 2);
  let matrixA = matrix.a;
  let matrixB = matrix.b;
  let matrixC = matrix.c;
  let matrixD = matrix.d;
  let translateX = matrix.tx;
  let translateY = matrix.ty;
  for (offset *= stride; processed < count;) {
    let vertexX = vertices[offset];
    let vertexY = vertices[offset + 1];
    vertices[offset] = matrixA * vertexX + matrixC * vertexY + translateX;
    vertices[offset + 1] = matrixB * vertexX + matrixD * vertexY + translateY;
    offset += stride;
    processed++;
  }
}
__name(applyMatrix, "applyMatrix");
function setUvs(sprite, uvs) {
  let texture = sprite.texture;
  let width = texture.frame.width;
  let height = texture.frame.height;
  let anchorX = 0;
  let anchorY = 0;
  if (sprite.applyAnchorToTexture) {
    anchorX = sprite.anchor.x;
    anchorY = sprite.anchor.y;
  }
  uvs[0] = uvs[6] = -anchorX;
  uvs[2] = uvs[4] = 1 - anchorX;
  uvs[1] = uvs[3] = -anchorY;
  uvs[5] = uvs[7] = 1 - anchorY;
  let matrix = sprite._tileTransform.matrix;
  let shared = Matrix.shared;
  shared.set(
    (matrix.a * width) / sprite.width,
    (matrix.b * width) / sprite.height,
    (matrix.c * height) / sprite.width,
    (matrix.d * height) / sprite.height,
    matrix.tx / sprite.width,
    matrix.ty / sprite.height,
  );
  shared.invert();
  applyMatrix(uvs, 2, 0, shared);
}
__name(setUvs, "setUvs");
