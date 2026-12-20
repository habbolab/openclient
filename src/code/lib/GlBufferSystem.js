var GlBufferSystem;
var initGlBufferSystem = __esm(() => {
  "use strict";

  initExtensions();
  initGCManagedHash();
  initBufferUsage();
  initBufferType();
  initGlBuffer();
  GlBufferSystem = class {
    static {
      __name(this, "GlBufferSystem");
    }
    constructor(renderer) {
      this._boundBufferBases = Object.create(null);
      this._minBaseLocation = 0;
      this._nextBindBaseIndex = this._minBaseLocation;
      this._bindCallId = 0;
      this._renderer = renderer;
      this._managedBuffers = new GCManagedHash({
        renderer,
        type: "resource",
        onUnload: this.onBufferUnload.bind(this),
        name: "glBuffer",
      });
    }
    destroy() {
      this._managedBuffers.destroy();
      this._renderer = null;
      this._gl = null;
      this._boundBufferBases = {};
    }
    contextChange() {
      this._gl = this._renderer.gl;
      this.destroyAll(true);
      this._maxBindings = this._renderer.limits.maxUniformBindings;
    }
    getGlBuffer(e) {
      e._gcLastUsed = this._renderer.gc.now;
      return e._gpuData[this._renderer.uid] || this.createGLBuffer(e);
    }
    bind(e) {
      let { _gl: t } = this;
      let glBuffer = this.getGlBuffer(e);
      t.bindBuffer(glBuffer.type, glBuffer.buffer);
    }
    bindBufferBase(e, t) {
      let { _gl: r } = this;
      if (this._boundBufferBases[t] !== e) {
        this._boundBufferBases[t] = e;
        e._lastBindBaseLocation = t;
        r.bindBufferBase(r.UNIFORM_BUFFER, t, e.buffer);
      }
    }
    nextBindBase(e) {
      this._bindCallId++;
      this._minBaseLocation = 0;
      if (e) {
        this._boundBufferBases[0] = null;
        this._minBaseLocation = 1;
        if (this._nextBindBaseIndex < 1) {
          this._nextBindBaseIndex = 1;
        }
      }
    }
    freeLocationForBufferBase(e) {
      let t = this.getLastBindBaseLocation(e);
      if (t >= this._minBaseLocation) {
        e._lastBindCallId = this._bindCallId;
        return t;
      }
      let r = 0;
      let a = this._nextBindBaseIndex;
      for (; r < 2;) {
        if (a >= this._maxBindings) {
          a = this._minBaseLocation;
          r++;
        }
        let s = this._boundBufferBases[a];
        if (s && s._lastBindCallId === this._bindCallId) {
          a++;
          continue;
        }
        break;
      }
      t = a;
      this._nextBindBaseIndex = a + 1;
      return r >= 2 ? -1 : ((e._lastBindCallId = this._bindCallId), (this._boundBufferBases[t] = null), t);
    }
    getLastBindBaseLocation(e) {
      let lastBindBaseLocation = e._lastBindBaseLocation;
      return this._boundBufferBases[lastBindBaseLocation] === e ? lastBindBaseLocation : -1;
    }
    bindBufferRange(e, t, r, a) {
      let { _gl: s } = this;
      if (!r) {
        r = 0;
      }
      if (!t) {
        t = 0;
      }
      this._boundBufferBases[t] = null;
      s.bindBufferRange(s.UNIFORM_BUFFER, t || 0, e.buffer, r * 256, a || 256);
    }
    updateBuffer(e) {
      let { _gl: t } = this;
      let glBuffer = this.getGlBuffer(e);
      if (e._updateID === glBuffer.updateID) return glBuffer;
      glBuffer.updateID = e._updateID;
      t.bindBuffer(glBuffer.type, glBuffer.buffer);
      let data = e.data;
      let s = e.descriptor.usage & BufferUsage.STATIC ? t.STATIC_DRAW : t.DYNAMIC_DRAW;
      if (data) {
        if (glBuffer.byteLength >= data.byteLength) {
          t.bufferSubData(
            glBuffer.type,
            e._updateOffset,
            data,
            e._updateOffset / data.BYTES_PER_ELEMENT,
            (e._updateSize || data.byteLength) / data.BYTES_PER_ELEMENT,
          );
        } else {
          glBuffer.byteLength = data.byteLength;
          t.bufferData(glBuffer.type, data, s);
        }
      } else {
        glBuffer.byteLength = e.descriptor.size;
        t.bufferData(glBuffer.type, glBuffer.byteLength, s);
      }
      return glBuffer;
    }
    destroyAll(e = false) {
      this._managedBuffers.removeAll(e);
    }
    onBufferUnload(e, t = false) {
      let r = e._gpuData[this._renderer.uid];
      if (r) {
        if (!t) {
          this._gl.deleteBuffer(r.buffer);
        }
      }
    }
    createGLBuffer(e) {
      let { _gl: t } = this;
      let r = BufferType.ARRAY_BUFFER;
      if (e.descriptor.usage & BufferUsage.INDEX) {
        r = BufferType.ELEMENT_ARRAY_BUFFER;
      } else {
        if (e.descriptor.usage & BufferUsage.UNIFORM) {
          r = BufferType.UNIFORM_BUFFER;
        }
      }
      let glBuffer = new GlBuffer(t.createBuffer(), r);
      e._gpuData[this._renderer.uid] = glBuffer;
      this._managedBuffers.add(e);
      return glBuffer;
    }
    resetState() {
      this._boundBufferBases = Object.create(null);
    }
  };
  GlBufferSystem.extension = { type: [ExtensionType.WebGLSystem], name: "buffer" };
});
