var MeshGeometry = class MeshGeometry extends Geometry {
  static {
    __name(this, "_MeshGeometry");
  }
  constructor(...e) {
    let t = e[0] ?? {};
    if (t instanceof Float32Array) {
      deprecation(v8_0_0, "use new MeshGeometry({ positions, uvs, indices }) instead");
      t = { positions: t, uvs: e[1], indices: e[2] };
    }
    t = { ...MeshGeometry.defaultOptions, ...t };
    let positions = t.positions || new Float32Array([0, 0, 1, 0, 1, 1, 0, 1]);
    let a = t.uvs;
    if (!a) {
      if (t.positions) {
        a = new Float32Array(positions.length);
      } else {
        a = new Float32Array([0, 0, 1, 0, 1, 1, 0, 1]);
      }
    }
    let indices = t.indices || new Uint32Array([0, 1, 2, 0, 2, 3]);
    let shrinkBuffersToFit = t.shrinkBuffersToFit;
    let pixiBuffer = new PixiBuffer({
      data: positions,
      label: "attribute-mesh-positions",
      shrinkToFit: shrinkBuffersToFit,
      usage: BufferUsage.VERTEX | BufferUsage.COPY_DST,
    });
    let pixiBuffer2 = new PixiBuffer({
      data: a,
      label: "attribute-mesh-uvs",
      shrinkToFit: shrinkBuffersToFit,
      usage: BufferUsage.VERTEX | BufferUsage.COPY_DST,
    });
    let pixiBuffer3 = new PixiBuffer({
      data: indices,
      label: "index-mesh-buffer",
      shrinkToFit: shrinkBuffersToFit,
      usage: BufferUsage.INDEX | BufferUsage.COPY_DST,
    });
    super({
      attributes: {
        aPosition: { buffer: pixiBuffer, format: "float32x2", stride: 8, offset: 0 },
        aUV: { buffer: pixiBuffer2, format: "float32x2", stride: 8, offset: 0 },
      },
      indexBuffer: pixiBuffer3,
      topology: t.topology,
    });
    this.batchMode = "auto";
  }
  get positions() {
    return this.attributes.aPosition.buffer.data;
  }
  set positions(e) {
    this.attributes.aPosition.buffer.data = e;
  }
  get uvs() {
    return this.attributes.aUV.buffer.data;
  }
  set uvs(e) {
    this.attributes.aUV.buffer.data = e;
  }
  get indices() {
    return this.indexBuffer.data;
  }
  set indices(e) {
    this.indexBuffer.data = e;
  }
};
MeshGeometry.defaultOptions = { topology: "triangle-list", shrinkBuffersToFit: false };
