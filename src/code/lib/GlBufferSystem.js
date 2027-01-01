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
      this._boundBuffers = [];
      this._boundOffsets = [];
      this._boundSizes = [];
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
      this._boundBuffers.length = 0;
    }
    contextChange() {
      this._gl = this._renderer.gl;
      this.destroyAll(true);
      this._boundBuffers.length = 0;
    }
    getGlBuffer(buffer) {
      buffer._gcLastUsed = this._renderer.gc.now;
      return buffer._gpuData[this._renderer.uid] || this.createGLBuffer(buffer);
    }
    bind(buffer) {
      let { _gl: gl } = this;
      let glBuffer = this.getGlBuffer(buffer);
      gl.bindBuffer(glBuffer.type, glBuffer.buffer);
    }
    bindBufferBase(glBuffer, index) {
      if (!(this._boundBuffers[index] === glBuffer && this._boundSizes[index] === -1)) {
        this._boundBuffers[index] = glBuffer;
        this._boundOffsets[index] = 0;
        this._boundSizes[index] = -1;
        this._gl.bindBufferBase(this._gl.UNIFORM_BUFFER, index, glBuffer.buffer);
      }
    }
    bindBufferRange(e, t = 0, r = 0, a) {
      a ?? (a = e.byteLength - r);
      !(this._boundBuffers[t] === e && this._boundOffsets[t] === r && this._boundSizes[t] === a) &&
        ((this._boundBuffers[t] = e),
        (this._boundOffsets[t] = r),
        (this._boundSizes[t] = a),
        this._gl.bindBufferRange(this._gl.UNIFORM_BUFFER, t, e.buffer, r, a));
    }
    updateBuffer(glBuffer) {
      let freeIndex = this.getGlBuffer(glBuffer);
      this._upload(glBuffer, freeIndex, freeIndex.type);
      return freeIndex;
    }
    write(e, t, r = 0) {
      let { _gl: a } = this;
      let n = this._ensureStorage(e);
      let boundBuffer = this._renderer.context.webGLVersion !== 2;
      if (boundBuffer && n.type === BufferType.ELEMENT_ARRAY_BUFFER && this._renderer.geometry._activeVao) {
        this._renderer.geometry.resetState();
      }
      let d = boundBuffer ? n.type : a.COPY_WRITE_BUFFER;
      a.bindBuffer(d, n.buffer);
      a.bufferSubData(d, r, t);
    }
    copy(glBuffer, t, r, offset = 0, size = 0) {
      if (this._renderer.context.webGLVersion !== 2)
        throw new Error("[GlBufferSystem] Copying between buffers requires WebGL2.");
      let { _gl: o } = this;
      let buffer = this._ensureStorage(glBuffer).buffer;
      let lastBindBaseLocation = this._ensureStorage(t).buffer;
      o.bindBuffer(o.COPY_READ_BUFFER, buffer);
      o.bindBuffer(o.COPY_WRITE_BUFFER, lastBindBaseLocation);
      o.copyBufferSubData(o.COPY_READ_BUFFER, o.COPY_WRITE_BUFFER, offset, size, r);
    }
    _ensureStorage(e) {
      let glBuffer = this.getGlBuffer(e);
      if (!(glBuffer.byteLength >= 0)) {
        if (glBuffer.type === BufferType.ELEMENT_ARRAY_BUFFER && this._renderer.geometry._activeVao) {
          this._renderer.geometry.resetState();
        }
        this._upload(e, glBuffer, glBuffer.type);
      }
      return glBuffer;
    }
    _upload(buffer, glBuffer, r) {
      let { _gl: gl } = this;
      if (buffer._updateID === glBuffer.updateID) return;
      glBuffer.updateID = buffer._updateID;
      gl.bindBuffer(r, glBuffer.buffer);
      let data = buffer.data;
      let drawType = buffer.descriptor.usage & BufferUsage.STATIC ? gl.STATIC_DRAW : gl.DYNAMIC_DRAW;
      if (data) {
        if (glBuffer.byteLength >= data.byteLength) {
          let d = buffer._updateOffset / data.BYTES_PER_ELEMENT;
          let c = (buffer._updateSize || data.byteLength) / data.BYTES_PER_ELEMENT;
          if (this._renderer.context.webGLVersion === 2) {
            gl.bufferSubData(r, buffer._updateOffset, data, d, c);
          } else {
            gl.bufferSubData(r, buffer._updateOffset, c === data.length ? data : data.subarray(d, d + c));
          }
        } else {
          glBuffer.byteLength = data.byteLength;
          gl.bufferData(r, data, drawType);
        }
      } else {
        glBuffer.byteLength = buffer.descriptor.size;
        gl.bufferData(r, glBuffer.byteLength, drawType);
      }
    }
    destroyAll(contextLost = false) {
      this._managedBuffers.removeAll(contextLost);
    }
    onBufferUnload(buffer, contextLost = false) {
      buffer.off("update", this.updateBuffer, this);
      buffer.off("update", this._updateIndexBuffer, this);
      let glBuffer = buffer._gpuData[this._renderer.uid];
      if (glBuffer) {
        if (!contextLost) {
          this._gl.deleteBuffer(glBuffer.buffer);
        }
      }
    }
    createGLBuffer(buffer) {
      let { _gl: gl } = this;
      let bufferType = BufferType.ARRAY_BUFFER;
      if (buffer.descriptor.usage & BufferUsage.INDEX) {
        bufferType = BufferType.ELEMENT_ARRAY_BUFFER;
      } else {
        if (buffer.descriptor.usage & BufferUsage.UNIFORM) {
          bufferType = BufferType.UNIFORM_BUFFER;
        }
      }
      let glBuffer = new GlBuffer(gl.createBuffer(), bufferType);
      buffer._gpuData[this._renderer.uid] = glBuffer;
      if (this._managedBuffers.add(buffer)) {
        if (bufferType === BufferType.ELEMENT_ARRAY_BUFFER) {
          buffer.on("update", this._updateIndexBuffer, this);
        } else {
          buffer.on("update", this.updateBuffer, this);
        }
      }
      return glBuffer;
    }
    _updateIndexBuffer(e) {
      let glBuffer = this.getGlBuffer(e);
      if (!(glBuffer.byteLength < 0)) {
        if (this._renderer.context.webGLVersion === 2) {
          this._upload(e, glBuffer, this._gl.COPY_WRITE_BUFFER);
          return;
        }
        if (this._renderer.geometry._activeVao) {
          this._renderer.geometry.resetState();
        }
        this._upload(e, glBuffer, glBuffer.type);
      }
    }
    resetState() {
      this._boundBuffers.length = 0;
    }
  };
  GlBufferSystem.extension = { type: [ExtensionType.WebGLSystem], name: "buffer" };
});
