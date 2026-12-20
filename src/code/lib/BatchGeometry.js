var placeHolderBufferData;
var placeHolderIndexData;
var BatchGeometry;
var initBatchGeometry = __esm(() => {
  "use strict";

  initBuffer();
  initBufferUsage();
  initGeometry();
  placeHolderBufferData = new Float32Array(1);
  placeHolderIndexData = new Uint32Array(1);
  BatchGeometry = class extends Geometry {
    static {
      __name(this, "BatchGeometry");
    }
    constructor() {
      let pixiBuffer = new PixiBuffer({
        data: placeHolderBufferData,
        label: "attribute-batch-buffer",
        usage: BufferUsage.VERTEX | BufferUsage.COPY_DST,
        shrinkToFit: false,
      });
      let pixiBuffer2 = new PixiBuffer({
        data: placeHolderIndexData,
        label: "index-batch-buffer",
        usage: BufferUsage.INDEX | BufferUsage.COPY_DST,
        shrinkToFit: false,
      });
      let a = 24;
      super({
        attributes: {
          aPosition: { buffer: pixiBuffer, format: "float32x2", stride: a, offset: 0 },
          aUV: { buffer: pixiBuffer, format: "float32x2", stride: a, offset: 8 },
          aColor: { buffer: pixiBuffer, format: "unorm8x4", stride: a, offset: 16 },
          aTextureIdAndRound: { buffer: pixiBuffer, format: "uint16x2", stride: a, offset: 20 },
        },
        indexBuffer: pixiBuffer2,
      });
    }
  };
});
