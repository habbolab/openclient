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
    constructor(e) {
      this._renderer = e;
      this._activeGeometry = null;
      this._activeVao = null;
      this.hasVao = true;
      this.hasInstance = true;
      this._managedGeometries = new GCManagedHash({
        renderer: e,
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
      let t = this._renderer.context.extensions.vertexArrayObject;
      if (t) {
        e.createVertexArray = () => t.createVertexArrayOES();
        e.bindVertexArray = (a) => t.bindVertexArrayOES(a);
        e.deleteVertexArray = (a) => t.deleteVertexArrayOES(a);
      }
      let r = this._renderer.context.extensions.vertexAttribDivisorANGLE;
      if (r) {
        e.drawArraysInstanced = (a, s, o, d) => {
          r.drawArraysInstancedANGLE(a, s, o, d);
        };
        e.drawElementsInstanced = (a, s, o, d, c) => {
          r.drawElementsInstancedANGLE(a, s, o, d, c);
        };
        e.vertexAttribDivisor = (a, s) => r.vertexAttribDivisorANGLE(a, s);
      }
      this._activeGeometry = null;
      this._activeVao = null;
    }
    bind(e, t) {
      let r = this.gl;
      this._activeGeometry = e;
      let a = this.getVao(e, t);
      if (this._activeVao !== a) {
        this._activeVao = a;
        r.bindVertexArray(a);
      }
      this.updateBuffers();
    }
    resetState() {
      this.unbind();
    }
    updateBuffers() {
      let e = this._activeGeometry;
      let t = this._renderer.buffer;
      for (let r = 0; r < e.buffers.length; r++) {
        let a = e.buffers[r];
        t.updateBuffer(a);
      }
      e._gcLastUsed = this._renderer.gc.now;
    }
    checkCompatibility(e, t) {
      let r = e.attributes;
      let a = t._attributeData;
      for (let s in a)
        if (!r[s]) throw new Error(`shader and geometry incompatible, geometry missing the "${s}" attribute`);
    }
    getSignature(e, t) {
      let r = e.attributes;
      let a = t._attributeData;
      let s = ["g", e.uid];
      for (let o in r)
        if (a[o]) {
          s.push(o, a[o].location);
        }
      return s.join("-");
    }
    getVao(e, t) {
      return e._gpuData[this._renderer.uid]?.vaoCache[t._key] || this.initGeometryVao(e, t);
    }
    initGeometryVao(e, t, r = true) {
      let a = this._renderer.gl;
      let s = this._renderer.buffer;
      this._renderer.shader._getProgramData(t);
      this.checkCompatibility(e, t);
      let o = this.getSignature(e, t);
      let d = e._gpuData[this._renderer.uid];
      if (!d) {
        d = new GlGeometryGpuData();
        e._gpuData[this._renderer.uid] = d;
        this._managedGeometries.add(e);
      }
      let c = d.vaoCache;
      let f = c[o];
      if (f) {
        c[t._key] = f;
        return f;
      }
      ensureAttributes(e, t._attributeData);
      let l = e.buffers;
      f = a.createVertexArray();
      a.bindVertexArray(f);
      for (let b = 0; b < l.length; b++) {
        let _ = l[b];
        s.bind(_);
      }
      this.activateVao(e, t);
      c[t._key] = f;
      c[o] = f;
      a.bindVertexArray(null);
      return f;
    }
    onGeometryUnload(e, t = false) {
      let r = e._gpuData[this._renderer.uid];
      if (!r) return;
      let a = r.vaoCache;
      if (!t)
        for (let s in a) {
          if (this._activeVao === a[s]) {
            this.resetState();
          }
          this.gl.deleteVertexArray(a[s]);
        }
    }
    destroyAll(e = false) {
      this._managedGeometries.removeAll(e);
    }
    activateVao(e, t) {
      let r = this._renderer.gl;
      let a = this._renderer.buffer;
      let s = e.attributes;
      if (e.indexBuffer) {
        a.bind(e.indexBuffer);
      }
      let o = null;
      for (let d in s) {
        let c = s[d];
        let f = c.buffer;
        let l = a.getGlBuffer(f);
        let b = t._attributeData[d];
        if (b) {
          if (o !== l) {
            a.bind(f);
            o = l;
          }
          let _ = b.location;
          r.enableVertexAttribArray(_);
          let u = getAttributeInfoFromFormat(c.format);
          let p = getGlTypeFromFormat(c.format);
          if (b.format?.substring(1, 4) === "int") {
            r.vertexAttribIPointer(_, u.size, p, c.stride, c.offset);
          } else {
            r.vertexAttribPointer(_, u.size, p, u.normalised, c.stride, c.offset);
          }
          if (c.instance)
            if (this.hasInstance) {
              let m = c.divisor ?? 1;
              r.vertexAttribDivisor(_, m);
            } else throw new Error("geometry error, GPU Instancing is not supported on this device");
        }
      }
    }
    draw(e, t, r, a) {
      let { gl: s } = this._renderer;
      let o = this._activeGeometry;
      let d = topologyToGlMap[e || o.topology];
      a ?? (a = o.instanceCount);
      if (o.indexBuffer) {
        let c = o.indexBuffer.data.BYTES_PER_ELEMENT;
        let f = c === 2 ? s.UNSIGNED_SHORT : s.UNSIGNED_INT;
        let l = t || o.indexCount || o.indexBuffer.data.length;
        let b = (r || 0) * c;
        if (a !== 1) {
          s.drawElementsInstanced(d, l, f, b, a);
        } else {
          s.drawElements(d, l, f, b);
        }
      } else if (a !== 1) {
        s.drawArraysInstanced(d, r || 0, t || o.vertexCount, a);
      } else {
        s.drawArrays(d, r || 0, t || o.vertexCount);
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
