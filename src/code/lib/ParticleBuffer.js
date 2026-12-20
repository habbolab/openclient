var ParticleBuffer = class {
  static {
    __name(this, "ParticleBuffer");
  }
  constructor(options) {
    this._size = 0;
    this._generateParticleUpdateCache = {};
    let size = (this._size = options.size ?? 1e3);
    let properties = options.properties;
    let staticStrideBytes = 0;
    let dynamicStrideBytes = 0;
    for (let propertyName in properties) {
      let property = properties[propertyName];
      let attributeInfoFromFormat = getAttributeInfoFromFormat(property.format);
      if (property.dynamic) {
        dynamicStrideBytes += attributeInfoFromFormat.stride;
      } else {
        staticStrideBytes += attributeInfoFromFormat.stride;
      }
    }
    this._dynamicStride = dynamicStrideBytes / 4;
    this._staticStride = staticStrideBytes / 4;
    this.staticAttributeBuffer = new ViewableBuffer(size * 4 * staticStrideBytes);
    this.dynamicAttributeBuffer = new ViewableBuffer(size * 4 * dynamicStrideBytes);
    this.indexBuffer = createIndicesForQuads(size);
    let geometry = new Geometry();
    let dynamicOffset = 0;
    let staticOffset = 0;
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
    for (let propertyName in properties) {
      let property = properties[propertyName];
      let attributeInfoFromFormat = getAttributeInfoFromFormat(property.format);
      if (property.dynamic) {
        geometry.addAttribute(property.attributeName, {
          buffer: this._dynamicBuffer,
          stride: this._dynamicStride * 4,
          offset: dynamicOffset * 4,
          format: property.format,
        });
        dynamicOffset += attributeInfoFromFormat.size;
      } else {
        geometry.addAttribute(property.attributeName, {
          buffer: this._staticBuffer,
          stride: this._staticStride * 4,
          offset: staticOffset * 4,
          format: property.format,
        });
        staticOffset += attributeInfoFromFormat.size;
      }
    }
    geometry.addIndex(this.indexBuffer);
    let particleUpdate = this.getParticleUpdate(properties);
    this._dynamicUpload = particleUpdate.dynamicUpdate;
    this._staticUpload = particleUpdate.staticUpdate;
    this.geometry = geometry;
  }
  getParticleUpdate(properties) {
    let particleSyncKey = getParticleSyncKey(properties);
    return this._generateParticleUpdateCache[particleSyncKey]
      ? this._generateParticleUpdateCache[particleSyncKey]
      : ((this._generateParticleUpdateCache[particleSyncKey] = this.generateParticleUpdate(properties)),
        this._generateParticleUpdateCache[particleSyncKey]);
  }
  generateParticleUpdate(properties) {
    return generateParticleUpdateFunction(properties);
  }
  update(particles, updateStatic) {
    if (particles.length > this._size) {
      updateStatic = true;
      this._size = Math.max(particles.length, (this._size * 1.5) | 0);
      this.staticAttributeBuffer = new ViewableBuffer(this._size * this._staticStride * 4 * 4);
      this.dynamicAttributeBuffer = new ViewableBuffer(this._size * this._dynamicStride * 4 * 4);
      this.indexBuffer = createIndicesForQuads(this._size);
      this.geometry.indexBuffer.setDataWithSize(this.indexBuffer, this.indexBuffer.byteLength, true);
    }
    let dynamicAttributeBuffer = this.dynamicAttributeBuffer;
    this._dynamicUpload(particles, dynamicAttributeBuffer.float32View, dynamicAttributeBuffer.uint32View);
    this._dynamicBuffer.setDataWithSize(
      this.dynamicAttributeBuffer.float32View,
      particles.length * this._dynamicStride * 4,
      true,
    );
    if (updateStatic) {
      let staticAttributeBuffer = this.staticAttributeBuffer;
      this._staticUpload(particles, staticAttributeBuffer.float32View, staticAttributeBuffer.uint32View);
      this._staticBuffer.setDataWithSize(
        staticAttributeBuffer.float32View,
        particles.length * this._staticStride * 4,
        true,
      );
    }
  }
  destroy() {
    this._staticBuffer.destroy();
    this._dynamicBuffer.destroy();
    this.geometry.destroy();
  }
};
