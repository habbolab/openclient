var topologyToGlMap;
var GlGeometryGpuData;
var GlGeometrySystem;
var initGlGeometrySystem = __esm(() => {
  "use strict";

  initExtensions();
  initGCManagedHash();
  initGetAttributeInfoFromFormat();
  initEnsureAttributes();
  initGetGlTypeFromFormat();
  topologyToGlMap = { "point-list": 0, "line-list": 1, "line-strip": 3, "triangle-list": 4, "triangle-strip": 5 };
  GlGeometryGpuData = class {
    static {
      __name(this, "GlGeometryGpuData");
    }
    constructor() {
      this.vaoCache = Object.create(null);
    }
    destroy() {
      this.vaoCache = Object.create(null);
    }
  };
  GlGeometrySystem = class {
    static {
      __name(this, "GlGeometrySystem");
    }
    constructor(renderer) {
      this._renderer = renderer;
      this._activeGeometry = null;
      this._activeVao = null;
      this.hasVao = true;
      this.hasInstance = true;
      this._managedGeometries = new GCManagedHash({
        renderer,
        type: "resource",
        onUnload: this.onGeometryUnload.bind(this),
        name: "glGeometry",
      });
    }
    contextChange() {
      let gl = (this.gl = this._renderer.gl);
      if (!this._renderer.context.supports.vertexArrayObject)
        throw new Error("[PixiJS] Vertex Array Objects are not supported on this device");
      this.destroyAll(true);
      let vertexArrayObject = this._renderer.context.extensions.vertexArrayObject;
      if (vertexArrayObject) {
        gl.createVertexArray = () => vertexArrayObject.createVertexArrayOES();
        gl.bindVertexArray = (vao) => vertexArrayObject.bindVertexArrayOES(vao);
        gl.deleteVertexArray = (vao) => vertexArrayObject.deleteVertexArrayOES(vao);
      }
      let vertexAttribDivisorANGLE = this._renderer.context.extensions.vertexAttribDivisorANGLE;
      if (vertexAttribDivisorANGLE) {
        gl.drawArraysInstanced = (mode, first, count, instanceCount) => {
          vertexAttribDivisorANGLE.drawArraysInstancedANGLE(mode, first, count, instanceCount);
        };
        gl.drawElementsInstanced = (mode, count, type, offset, instanceCount) => {
          vertexAttribDivisorANGLE.drawElementsInstancedANGLE(mode, count, type, offset, instanceCount);
        };
        gl.vertexAttribDivisor = (index, divisor) => vertexAttribDivisorANGLE.vertexAttribDivisorANGLE(index, divisor);
      }
      this._activeGeometry = null;
      this._activeVao = null;
    }
    bind(activeGeometry, program) {
      let gl = this.gl;
      this._activeGeometry = activeGeometry;
      let vao = this.getVao(activeGeometry, program);
      if (this._activeVao !== vao) {
        this._activeVao = vao;
        gl.bindVertexArray(vao);
      }
      this.updateBuffers();
    }
    resetState() {
      this.unbind();
    }
    updateBuffers() {
      let activeGeometry = this._activeGeometry;
      let buffer = this._renderer.buffer;
      for (let i = 0; i < activeGeometry.buffers.length; i++) {
        let geometryBuffer = activeGeometry.buffers[i];
        buffer.updateBuffer(geometryBuffer);
      }
      activeGeometry._gcLastUsed = this._renderer.gc.now;
    }
    checkCompatibility(geometry, program) {
      let attributes = geometry.attributes;
      let attributeData = program._attributeData;
      for (let attributeName in attributeData)
        if (!attributes[attributeName])
          throw new Error(`shader and geometry incompatible, geometry missing the "${attributeName}" attribute`);
    }
    getSignature(geometry, program) {
      let attributes = geometry.attributes;
      let attributeData = program._attributeData;
      let signature = ["g", geometry.uid];
      for (let attributeName in attributes)
        if (attributeData[attributeName]) {
          signature.push(attributeName, attributeData[attributeName].location);
        }
      return signature.join("-");
    }
    getVao(geometry, program) {
      return geometry._gpuData[this._renderer.uid]?.vaoCache[program._key] || this.initGeometryVao(geometry, program);
    }
    initGeometryVao(geometry, program, incRefCount = true) {
      let gl = this._renderer.gl;
      let buffer = this._renderer.buffer;
      this._renderer.shader._getProgramData(program);
      this.checkCompatibility(geometry, program);
      let signature = this.getSignature(geometry, program);
      let gpuData = geometry._gpuData[this._renderer.uid];
      if (!gpuData) {
        gpuData = new GlGeometryGpuData();
        geometry._gpuData[this._renderer.uid] = gpuData;
        this._managedGeometries.add(geometry);
      }
      let vaoCache = gpuData.vaoCache;
      let vao = vaoCache[signature];
      if (vao) {
        vaoCache[program._key] = vao;
        return vao;
      }
      ensureAttributes(geometry, program._attributeData);
      let buffers = geometry.buffers;
      vao = gl.createVertexArray();
      gl.bindVertexArray(vao);
      for (let i = 0; i < buffers.length; i++) {
        let geometryBuffer = buffers[i];
        buffer.bind(geometryBuffer);
      }
      this.activateVao(geometry, program);
      vaoCache[program._key] = vao;
      vaoCache[signature] = vao;
      gl.bindVertexArray(null);
      return vao;
    }
    onGeometryUnload(geometry, contextLost = false) {
      let gpuData = geometry._gpuData[this._renderer.uid];
      if (!gpuData) return;
      let vaoCache = gpuData.vaoCache;
      if (!contextLost)
        for (let signature in vaoCache) {
          if (this._activeVao === vaoCache[signature]) {
            this.resetState();
          }
          this.gl.deleteVertexArray(vaoCache[signature]);
        }
    }
    destroyAll(contextLost = false) {
      this._managedGeometries.removeAll(contextLost);
    }
    activateVao(geometry, program) {
      let gl = this._renderer.gl;
      let buffer = this._renderer.buffer;
      let attributes = geometry.attributes;
      if (geometry.indexBuffer) {
        buffer.bind(geometry.indexBuffer);
      }
      let lastGlBuffer = null;
      for (let attributeName in attributes) {
        let attribute = attributes[attributeName];
        let attributeBuffer = attribute.buffer;
        let glBuffer = buffer.getGlBuffer(attributeBuffer);
        let attributeData = program._attributeData[attributeName];
        if (attributeData) {
          if (lastGlBuffer !== glBuffer) {
            buffer.bind(attributeBuffer);
            lastGlBuffer = glBuffer;
          }
          let location = attributeData.location;
          gl.enableVertexAttribArray(location);
          let attributeInfoFromFormat = getAttributeInfoFromFormat(attribute.format);
          let glTypeFromFormat = getGlTypeFromFormat(attribute.format);
          if (attributeData.format?.substring(1, 4) === "int") {
            gl.vertexAttribIPointer(
              location,
              attributeInfoFromFormat.size,
              glTypeFromFormat,
              attribute.stride,
              attribute.offset,
            );
          } else {
            gl.vertexAttribPointer(
              location,
              attributeInfoFromFormat.size,
              glTypeFromFormat,
              attributeInfoFromFormat.normalised,
              attribute.stride,
              attribute.offset,
            );
          }
          if (attribute.instance)
            if (this.hasInstance) {
              let divisor = attribute.divisor ?? 1;
              gl.vertexAttribDivisor(location, divisor);
            } else throw new Error("geometry error, GPU Instancing is not supported on this device");
        }
      }
    }
    draw(topology, size, start, instanceCount) {
      let { gl: renderer } = this._renderer;
      let activeGeometry = this._activeGeometry;
      let glTopology = topologyToGlMap[topology || activeGeometry.topology];
      instanceCount ?? (instanceCount = activeGeometry.instanceCount);
      if (activeGeometry.indexBuffer) {
        let BYTES_PER_ELEMENT = activeGeometry.indexBuffer.indexFormat === "uint16" ? 2 : 4;
        let indexType = BYTES_PER_ELEMENT === 2 ? renderer.UNSIGNED_SHORT : renderer.UNSIGNED_INT;
        let count = size || activeGeometry.indexCount || activeGeometry.indexBuffer._indexLength;
        let byteOffset = (start || 0) * BYTES_PER_ELEMENT;
        if (instanceCount !== 1) {
          renderer.drawElementsInstanced(glTopology, count, indexType, byteOffset, instanceCount);
        } else {
          renderer.drawElements(glTopology, count, indexType, byteOffset);
        }
      } else if (instanceCount !== 1) {
        renderer.drawArraysInstanced(glTopology, start || 0, size || activeGeometry.vertexCount, instanceCount);
      } else {
        renderer.drawArrays(glTopology, start || 0, size || activeGeometry.vertexCount);
      }
      return this;
    }
    unbind() {
      this.gl.bindVertexArray(null);
      this._activeVao = null;
      this._activeGeometry = null;
    }
    destroy() {
      this._managedGeometries.destroy();
      this._renderer = null;
      this.gl = null;
      this._activeVao = null;
      this._activeGeometry = null;
    }
  };
  GlGeometrySystem.extension = { type: [ExtensionType.WebGLSystem], name: "geometry" };
});
