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
      let e = (this.gl = this._renderer.gl);
      if (!this._renderer.context.supports.vertexArrayObject)
        throw new Error("[PixiJS] Vertex Array Objects are not supported on this device");
      this.destroyAll(true);
      let vertexArrayObject = this._renderer.context.extensions.vertexArrayObject;
      if (vertexArrayObject) {
        e.createVertexArray = () => vertexArrayObject.createVertexArrayOES();
        e.bindVertexArray = (a) => vertexArrayObject.bindVertexArrayOES(a);
        e.deleteVertexArray = (a) => vertexArrayObject.deleteVertexArrayOES(a);
      }
      let vertexAttribDivisorANGLE = this._renderer.context.extensions.vertexAttribDivisorANGLE;
      if (vertexAttribDivisorANGLE) {
        e.drawArraysInstanced = (a, s, o, d) => {
          vertexAttribDivisorANGLE.drawArraysInstancedANGLE(a, s, o, d);
        };
        e.drawElementsInstanced = (a, s, o, d, c) => {
          vertexAttribDivisorANGLE.drawElementsInstancedANGLE(a, s, o, d, c);
        };
        e.vertexAttribDivisor = (a, s) => vertexAttribDivisorANGLE.vertexAttribDivisorANGLE(a, s);
      }
      this._activeGeometry = null;
      this._activeVao = null;
    }
    bind(activeGeometry, t) {
      let r = this.gl;
      this._activeGeometry = activeGeometry;
      let vao = this.getVao(activeGeometry, t);
      if (this._activeVao !== vao) {
        this._activeVao = vao;
        r.bindVertexArray(vao);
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
        let a = activeGeometry.buffers[i];
        buffer.updateBuffer(a);
      }
      activeGeometry._gcLastUsed = this._renderer.gc.now;
    }
    checkCompatibility(e, t) {
      let attributes = e.attributes;
      let attributeData = t._attributeData;
      for (let s in attributeData)
        if (!attributes[s]) throw new Error(`shader and geometry incompatible, geometry missing the "${s}" attribute`);
    }
    getSignature(e, t) {
      let attributes = e.attributes;
      let attributeData = t._attributeData;
      let s = ["g", e.uid];
      for (let o in attributes)
        if (attributeData[o]) {
          s.push(o, attributeData[o].location);
        }
      return s.join("-");
    }
    getVao(e, t) {
      return e._gpuData[this._renderer.uid]?.vaoCache[t._key] || this.initGeometryVao(e, t);
    }
    initGeometryVao(e, t, r = true) {
      let a = this._renderer.gl;
      let buffer = this._renderer.buffer;
      this._renderer.shader._getProgramData(t);
      this.checkCompatibility(e, t);
      let signature = this.getSignature(e, t);
      let d = e._gpuData[this._renderer.uid];
      if (!d) {
        d = new GlGeometryGpuData();
        e._gpuData[this._renderer.uid] = d;
        this._managedGeometries.add(e);
      }
      let vaoCache = d.vaoCache;
      let f = vaoCache[signature];
      if (f) {
        vaoCache[t._key] = f;
        return f;
      }
      ensureAttributes(e, t._attributeData);
      let buffers = e.buffers;
      f = a.createVertexArray();
      a.bindVertexArray(f);
      for (let i = 0; i < buffers.length; i++) {
        let _ = buffers[i];
        buffer.bind(_);
      }
      this.activateVao(e, t);
      vaoCache[t._key] = f;
      vaoCache[signature] = f;
      a.bindVertexArray(null);
      return f;
    }
    onGeometryUnload(e, t = false) {
      let r = e._gpuData[this._renderer.uid];
      if (!r) return;
      let vaoCache = r.vaoCache;
      if (!t)
        for (let s in vaoCache) {
          if (this._activeVao === vaoCache[s]) {
            this.resetState();
          }
          this.gl.deleteVertexArray(vaoCache[s]);
        }
    }
    destroyAll(e = false) {
      this._managedGeometries.removeAll(e);
    }
    activateVao(e, t) {
      let r = this._renderer.gl;
      let buffer = this._renderer.buffer;
      let attributes = e.attributes;
      if (e.indexBuffer) {
        buffer.bind(e.indexBuffer);
      }
      let o = null;
      for (let d in attributes) {
        let c = attributes[d];
        let buffer2 = c.buffer;
        let glBuffer = buffer.getGlBuffer(buffer2);
        let b = t._attributeData[d];
        if (b) {
          if (o !== glBuffer) {
            buffer.bind(buffer2);
            o = glBuffer;
          }
          let location = b.location;
          r.enableVertexAttribArray(location);
          let attributeInfoFromFormat = getAttributeInfoFromFormat(c.format);
          let glTypeFromFormat = getGlTypeFromFormat(c.format);
          if (b.format?.substring(1, 4) === "int") {
            r.vertexAttribIPointer(location, attributeInfoFromFormat.size, glTypeFromFormat, c.stride, c.offset);
          } else {
            r.vertexAttribPointer(
              location,
              attributeInfoFromFormat.size,
              glTypeFromFormat,
              attributeInfoFromFormat.normalised,
              c.stride,
              c.offset,
            );
          }
          if (c.instance)
            if (this.hasInstance) {
              let divisor = c.divisor ?? 1;
              r.vertexAttribDivisor(location, divisor);
            } else throw new Error("geometry error, GPU Instancing is not supported on this device");
        }
      }
    }
    draw(e, t, r, a) {
      let { gl: renderer } = this._renderer;
      let activeGeometry = this._activeGeometry;
      let d = topologyToGlMap[e || activeGeometry.topology];
      a ?? (a = activeGeometry.instanceCount);
      if (activeGeometry.indexBuffer) {
        let BYTES_PER_ELEMENT = activeGeometry.indexBuffer.data.BYTES_PER_ELEMENT;
        let f = BYTES_PER_ELEMENT === 2 ? renderer.UNSIGNED_SHORT : renderer.UNSIGNED_INT;
        let l = t || activeGeometry.indexCount || activeGeometry.indexBuffer.data.length;
        let b = (r || 0) * BYTES_PER_ELEMENT;
        if (a !== 1) {
          renderer.drawElementsInstanced(d, l, f, b, a);
        } else {
          renderer.drawElements(d, l, f, b);
        }
      } else if (a !== 1) {
        renderer.drawArraysInstanced(d, r || 0, t || activeGeometry.vertexCount, a);
      } else {
        renderer.drawArrays(d, r || 0, t || activeGeometry.vertexCount);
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
