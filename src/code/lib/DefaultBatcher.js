var defaultShader;
var DefaultBatcher;
var DefaultBatcherExport;
var initDefaultBatcher = __esm(() => {
  "use strict";

  initExtensions();
  initBatcher();
  initBatchGeometry();
  initDefaultShader();
  defaultShader = null;
  DefaultBatcher = class DefaultBatcher extends PixiBatcher {
    static {
      __name(this, "_DefaultBatcher");
    }
    constructor(options) {
      super(options);
      this.geometry = new BatchGeometry();
      this.name = DefaultBatcher.extension.name;
      this.vertexSize = 6;
      defaultShader ?? (defaultShader = new DefaultShader(options.maxTextures));
      this.shader = defaultShader;
    }
    packAttributes(element, float32View, uint32View, index, textureId) {
      let packedTextureAndRound = (textureId << 16) | (element.roundPixels & 65535);
      let transform = element.transform;
      let transformA = transform.a;
      let transformB = transform.b;
      let transformC = transform.c;
      let transformD = transform.d;
      let tx = transform.tx;
      let ty = transform.ty;
      let { positions, uvs } = element;
      let color = element.color;
      let attributeOffset = element.attributeOffset;
      let attributeEnd = attributeOffset + element.attributeSize;
      for (let i = attributeOffset; i < attributeEnd; i++) {
        let positionIndex = i * 2;
        let x = positions[positionIndex];
        let y = positions[positionIndex + 1];
        float32View[index++] = transformA * x + transformC * y + tx;
        float32View[index++] = transformD * y + transformB * x + ty;
        float32View[index++] = uvs[positionIndex];
        float32View[index++] = uvs[positionIndex + 1];
        uint32View[index++] = color;
        uint32View[index++] = packedTextureAndRound;
      }
    }
    packQuadAttributes(element, float32View, uint32View, index, textureId) {
      let texture = element.texture;
      let transform = element.transform;
      let transformA = transform.a;
      let transformB = transform.b;
      let transformC = transform.c;
      let transformD = transform.d;
      let tx = transform.tx;
      let ty = transform.ty;
      let bounds = element.bounds;
      let maxX = bounds.maxX;
      let minX = bounds.minX;
      let maxY = bounds.maxY;
      let minY = bounds.minY;
      let uvs = texture.uvs;
      let color = element.color;
      let packedTextureAndRound = (textureId << 16) | (element.roundPixels & 65535);
      float32View[index + 0] = transformA * minX + transformC * minY + tx;
      float32View[index + 1] = transformD * minY + transformB * minX + ty;
      float32View[index + 2] = uvs.x0;
      float32View[index + 3] = uvs.y0;
      uint32View[index + 4] = color;
      uint32View[index + 5] = packedTextureAndRound;
      float32View[index + 6] = transformA * maxX + transformC * minY + tx;
      float32View[index + 7] = transformD * minY + transformB * maxX + ty;
      float32View[index + 8] = uvs.x1;
      float32View[index + 9] = uvs.y1;
      uint32View[index + 10] = color;
      uint32View[index + 11] = packedTextureAndRound;
      float32View[index + 12] = transformA * maxX + transformC * maxY + tx;
      float32View[index + 13] = transformD * maxY + transformB * maxX + ty;
      float32View[index + 14] = uvs.x2;
      float32View[index + 15] = uvs.y2;
      uint32View[index + 16] = color;
      uint32View[index + 17] = packedTextureAndRound;
      float32View[index + 18] = transformA * minX + transformC * maxY + tx;
      float32View[index + 19] = transformD * maxY + transformB * minX + ty;
      float32View[index + 20] = uvs.x3;
      float32View[index + 21] = uvs.y3;
      uint32View[index + 22] = color;
      uint32View[index + 23] = packedTextureAndRound;
    }
    _updateMaxTextures(maxTextures) {
      if (this.shader.maxTextures !== maxTextures) {
        defaultShader = new DefaultShader(maxTextures);
        this.shader = defaultShader;
      }
    }
    destroy() {
      this.shader = null;
      super.destroy();
    }
  };
  DefaultBatcher.extension = { type: [ExtensionType.Batcher], name: "default" };
  DefaultBatcherExport = DefaultBatcher;
});
