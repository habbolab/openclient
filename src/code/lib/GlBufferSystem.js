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
    bindBufferRange(glBuffer, index = 0, offset = 0, size) {
      size ?? (size = glBuffer.byteLength - offset);
      !(
        this._boundBuffers[index] === glBuffer &&
        this._boundOffsets[index] === offset &&
        this._boundSizes[index] === size
      ) &&
        ((this._boundBuffers[index] = glBuffer),
        (this._boundOffsets[index] = offset),
        (this._boundSizes[index] = size),
        this._gl.bindBufferRange(this._gl.UNIFORM_BUFFER, index, glBuffer.buffer, offset, size));
    }
    updateBuffer(glBuffer) {
      let freeIndex = this.getGlBuffer(glBuffer);
      this._upload(glBuffer, freeIndex, freeIndex.type);
      return freeIndex;
    }
    write(buffer, data, offset = 0) {
      let { _gl: gl } = this;
      let glBuffer = this._ensureStorage(buffer);
      let boundBuffer = this._renderer.context.webGLVersion !== 2;
      if (boundBuffer && glBuffer.type === BufferType.ELEMENT_ARRAY_BUFFER && this._renderer.geometry._activeVao) {
        this._renderer.geometry.resetState();
      }
      let target = boundBuffer ? glBuffer.type : gl.COPY_WRITE_BUFFER;
      gl.bindBuffer(target, glBuffer.buffer);
      gl.bufferSubData(target, offset, data);
    }
    copy(glBuffer, destination, byteLength, offset = 0, size = 0) {
      if (this._renderer.context.webGLVersion !== 2)
        throw new Error("[GlBufferSystem] Copying between buffers requires WebGL2.");
      let { _gl: gl } = this;
      let buffer = this._ensureStorage(glBuffer).buffer;
      let lastBindBaseLocation = this._ensureStorage(destination).buffer;
      gl.bindBuffer(gl.COPY_READ_BUFFER, buffer);
      gl.bindBuffer(gl.COPY_WRITE_BUFFER, lastBindBaseLocation);
      gl.copyBufferSubData(gl.COPY_READ_BUFFER, gl.COPY_WRITE_BUFFER, offset, size, byteLength);
    }
    _ensureStorage(buffer) {
      let glBuffer = this.getGlBuffer(buffer);
      if (!(glBuffer.byteLength >= 0)) {
        if (glBuffer.type === BufferType.ELEMENT_ARRAY_BUFFER && this._renderer.geometry._activeVao) {
          this._renderer.geometry.resetState();
        }
        this._upload(buffer, glBuffer, glBuffer.type);
      }
      return glBuffer;
    }
    _upload(buffer, glBuffer, target) {
      let { _gl: gl } = this;
      if (buffer._updateID === glBuffer.updateID) return;
      glBuffer.updateID = buffer._updateID;
      gl.bindBuffer(target, glBuffer.buffer);
      let data = buffer.data;
      let drawType = buffer.descriptor.usage & BufferUsage.STATIC ? gl.STATIC_DRAW : gl.DYNAMIC_DRAW;
      if (data) {
        if (glBuffer.byteLength >= data.byteLength) {
          let elementOffset = buffer._updateOffset / data.BYTES_PER_ELEMENT;
          let elementCount = (buffer._updateSize || data.byteLength) / data.BYTES_PER_ELEMENT;
          if (this._renderer.context.webGLVersion === 2) {
            gl.bufferSubData(target, buffer._updateOffset, data, elementOffset, elementCount);
          } else {
            gl.bufferSubData(
              target,
              buffer._updateOffset,
              elementCount === data.length ? data : data.subarray(elementOffset, elementOffset + elementCount),
            );
          }
        } else {
          glBuffer.byteLength = data.byteLength;
          gl.bufferData(target, data, drawType);
        }
      } else {
        glBuffer.byteLength = buffer.descriptor.size;
        gl.bufferData(target, glBuffer.byteLength, drawType);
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
    _updateIndexBuffer(buffer) {
      let glBuffer = this.getGlBuffer(buffer);
      if (!(glBuffer.byteLength < 0)) {
        if (this._renderer.context.webGLVersion === 2) {
          this._upload(buffer, glBuffer, this._gl.COPY_WRITE_BUFFER);
          return;
        }
        if (this._renderer.geometry._activeVao) {
          this._renderer.geometry.resetState();
        }
        this._upload(buffer, glBuffer, glBuffer.type);
      }
    }
    resetState() {
      this._boundBuffers.length = 0;
    }
  };
  GlBufferSystem.extension = { type: [ExtensionType.WebGLSystem], name: "buffer" };
});
