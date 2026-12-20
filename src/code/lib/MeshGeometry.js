var MeshGeometry = class MeshGeometry extends Geometry {
  static {
    __name(this, "_MeshGeometry");
  }
  constructor(...args) {
    let options = args[0] ?? {};
    if (options instanceof Float32Array) {
      deprecation(v8_0_0, "use new MeshGeometry({ positions, uvs, indices }) instead");
      options = { positions: options, uvs: args[1], indices: args[2] };
    }
    options = { ...MeshGeometry.defaultOptions, ...options };
    let positions = options.positions || new Float32Array([0, 0, 1, 0, 1, 1, 0, 1]);
    let uvs = options.uvs;
    if (!uvs) {
      if (options.positions) {
        uvs = new Float32Array(positions.length);
      } else {
        uvs = new Float32Array([0, 0, 1, 0, 1, 1, 0, 1]);
      }
    }
    let indices = options.indices || new Uint32Array([0, 1, 2, 0, 2, 3]);
    let shrinkBuffersToFit = options.shrinkBuffersToFit;
    let pixiBuffer = new PixiBuffer({
      data: positions,
      label: "attribute-mesh-positions",
      shrinkToFit: shrinkBuffersToFit,
      usage: BufferUsage.VERTEX | BufferUsage.COPY_DST,
    });
    let pixiBuffer2 = new PixiBuffer({
      data: uvs,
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
      topology: options.topology,
    });
    this.batchMode = "auto";
  }
  get positions() {
    return this.attributes.aPosition.buffer.data;
  }
  set positions(positions) {
    this.attributes.aPosition.buffer.data = positions;
  }
  get uvs() {
    return this.attributes.aUV.buffer.data;
  }
  set uvs(uvs) {
    this.attributes.aUV.buffer.data = uvs;
  }
  get indices() {
    return this.indexBuffer.data;
  }
  set indices(indices) {
    this.indexBuffer.data = indices;
  }
};
MeshGeometry.defaultOptions = { topology: "triangle-list", shrinkBuffersToFit: false };
