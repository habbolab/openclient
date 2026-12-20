var ParticleBuffer = class {
  static {
    __name(this, "ParticleBuffer");
  }
  constructor(e) {
    this._size = 0;
    this._generateParticleUpdateCache = {};
    let t = (this._size = e.size ?? 1e3);
    let properties = e.properties;
    let a = 0;
    let s = 0;
    for (let l in properties) {
      let b = properties[l];
      let attributeInfoFromFormat = getAttributeInfoFromFormat(b.format);
      if (b.dynamic) {
        s += attributeInfoFromFormat.stride;
      } else {
        a += attributeInfoFromFormat.stride;
      }
    }
    this._dynamicStride = s / 4;
    this._staticStride = a / 4;
    this.staticAttributeBuffer = new ViewableBuffer(t * 4 * a);
    this.dynamicAttributeBuffer = new ViewableBuffer(t * 4 * s);
    this.indexBuffer = createIndicesForQuads(t);
    let geometry = new Geometry();
    let d = 0;
    let c = 0;
    this._staticBuffer = new PixiBuffer({
      data: new Float32Array(1),
      label: "static-particle-buffer",
      shrinkToFit: false,
      usage: BufferUsage.VERTEX | BufferUsage.COPY_DST,
    });
    this._dynamicBuffer = new PixiBuffer({
      data: new Float32Array(1),
      label: "dynamic-particle-buffer",
      shrinkToFit: false,
      usage: BufferUsage.VERTEX | BufferUsage.COPY_DST,
    });
    for (let l in properties) {
      let b = properties[l];
      let attributeInfoFromFormat = getAttributeInfoFromFormat(b.format);
      if (b.dynamic) {
        geometry.addAttribute(b.attributeName, {
          buffer: this._dynamicBuffer,
          stride: this._dynamicStride * 4,
          offset: d * 4,
          format: b.format,
        });
        d += attributeInfoFromFormat.size;
      } else {
        geometry.addAttribute(b.attributeName, {
          buffer: this._staticBuffer,
          stride: this._staticStride * 4,
          offset: c * 4,
          format: b.format,
        });
        c += attributeInfoFromFormat.size;
      }
    }
    geometry.addIndex(this.indexBuffer);
    let particleUpdate = this.getParticleUpdate(properties);
    this._dynamicUpload = particleUpdate.dynamicUpdate;
    this._staticUpload = particleUpdate.staticUpdate;
    this.geometry = geometry;
  }
  getParticleUpdate(e) {
    let particleSyncKey = getParticleSyncKey(e);
    return this._generateParticleUpdateCache[particleSyncKey]
      ? this._generateParticleUpdateCache[particleSyncKey]
      : ((this._generateParticleUpdateCache[particleSyncKey] = this.generateParticleUpdate(e)),
        this._generateParticleUpdateCache[particleSyncKey]);
  }
  generateParticleUpdate(e) {
    return generateParticleUpdateFunction(e);
  }
  update(e, t) {
    if (e.length > this._size) {
      t = true;
      this._size = Math.max(e.length, (this._size * 1.5) | 0);
      this.staticAttributeBuffer = new ViewableBuffer(this._size * this._staticStride * 4 * 4);
      this.dynamicAttributeBuffer = new ViewableBuffer(this._size * this._dynamicStride * 4 * 4);
      this.indexBuffer = createIndicesForQuads(this._size);
      this.geometry.indexBuffer.setDataWithSize(this.indexBuffer, this.indexBuffer.byteLength, true);
    }
    let dynamicAttributeBuffer = this.dynamicAttributeBuffer;
    this._dynamicUpload(e, dynamicAttributeBuffer.float32View, dynamicAttributeBuffer.uint32View);
    this._dynamicBuffer.setDataWithSize(
      this.dynamicAttributeBuffer.float32View,
      e.length * this._dynamicStride * 4,
      true,
    );
    if (t) {
      let staticAttributeBuffer = this.staticAttributeBuffer;
      this._staticUpload(e, staticAttributeBuffer.float32View, staticAttributeBuffer.uint32View);
      this._staticBuffer.setDataWithSize(staticAttributeBuffer.float32View, e.length * this._staticStride * 4, true);
    }
  }
  destroy() {
    this._staticBuffer.destroy();
    this._dynamicBuffer.destroy();
    this.geometry.destroy();
  }
};
