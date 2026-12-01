var ParticleBuffer = class {
  static {
    __name(this, "ParticleBuffer");
  }
  constructor(e) {
    this._size = 0;
    this._generateParticleUpdateCache = {};
    let t = (this._size = e.size ?? 1e3);
    let r = e.properties;
    let a = 0;
    let s = 0;
    for (let l in r) {
      let b = r[l];
      let _ = getAttributeInfoFromFormat(b.format);
      if (b.dynamic) {
        s += _.stride;
      } else {
        a += _.stride;
      }
    }
    this._dynamicStride = s / 4;
    this._staticStride = a / 4;
    this.staticAttributeBuffer = new ViewableBuffer(t * 4 * a);
    this.dynamicAttributeBuffer = new ViewableBuffer(t * 4 * s);
    this.indexBuffer = createIndicesForQuads(t);
    let o = new Geometry();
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
    for (let l in r) {
      let b = r[l];
      let _ = getAttributeInfoFromFormat(b.format);
      if (b.dynamic) {
        o.addAttribute(b.attributeName, {
          buffer: this._dynamicBuffer,
          stride: this._dynamicStride * 4,
          offset: d * 4,
          format: b.format,
        });
        d += _.size;
      } else {
        o.addAttribute(b.attributeName, {
          buffer: this._staticBuffer,
          stride: this._staticStride * 4,
          offset: c * 4,
          format: b.format,
        });
        c += _.size;
      }
    }
    o.addIndex(this.indexBuffer);
    let f = this.getParticleUpdate(r);
    this._dynamicUpload = f.dynamicUpdate;
    this._staticUpload = f.staticUpdate;
    this.geometry = o;
  }
  getParticleUpdate(e) {
    let t = getParticleSyncKey(e);
    return this._generateParticleUpdateCache[t]
      ? this._generateParticleUpdateCache[t]
      : ((this._generateParticleUpdateCache[t] = this.generateParticleUpdate(e)), this._generateParticleUpdateCache[t]);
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
    let r = this.dynamicAttributeBuffer;
    this._dynamicUpload(e, r.float32View, r.uint32View);
    this._dynamicBuffer.setDataWithSize(
      this.dynamicAttributeBuffer.float32View,
      e.length * this._dynamicStride * 4,
      true,
    );
    if (t) {
      let a = this.staticAttributeBuffer;
      this._staticUpload(e, a.float32View, a.uint32View);
      this._staticBuffer.setDataWithSize(a.float32View, e.length * this._staticStride * 4, true);
    }
  }
  destroy() {
    this._staticBuffer.destroy();
    this._dynamicBuffer.destroy();
    this.geometry.destroy();
  }
};
