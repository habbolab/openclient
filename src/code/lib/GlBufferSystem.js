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
      let { _gl: gl } = this;
      if (this._boundBufferBases[index] !== glBuffer) {
        this._boundBufferBases[index] = glBuffer;
        glBuffer._lastBindBaseLocation = index;
        gl.bindBufferBase(gl.UNIFORM_BUFFER, index, glBuffer.buffer);
      }
    }
    nextBindBase(hasTransformFeedback) {
      this._bindCallId++;
      this._minBaseLocation = 0;
      if (hasTransformFeedback) {
        this._boundBufferBases[0] = null;
        this._minBaseLocation = 1;
        if (this._nextBindBaseIndex < 1) {
          this._nextBindBaseIndex = 1;
        }
      }
    }
    freeLocationForBufferBase(glBuffer) {
      let freeIndex = this.getLastBindBaseLocation(glBuffer);
      if (freeIndex >= this._minBaseLocation) {
        glBuffer._lastBindCallId = this._bindCallId;
        return freeIndex;
      }
      let loopCount = 0;
      let index = this._nextBindBaseIndex;
      for (; loopCount < 2;) {
        if (index >= this._maxBindings) {
          index = this._minBaseLocation;
          loopCount++;
        }
        let boundBuffer = this._boundBufferBases[index];
        if (boundBuffer && boundBuffer._lastBindCallId === this._bindCallId) {
          index++;
          continue;
        }
        break;
      }
      freeIndex = index;
      this._nextBindBaseIndex = index + 1;
      return loopCount >= 2
        ? -1
        : ((glBuffer._lastBindCallId = this._bindCallId), (this._boundBufferBases[freeIndex] = null), freeIndex);
    }
    getLastBindBaseLocation(glBuffer) {
      let lastBindBaseLocation = glBuffer._lastBindBaseLocation;
      return this._boundBufferBases[lastBindBaseLocation] === glBuffer ? lastBindBaseLocation : -1;
    }
    bindBufferRange(glBuffer, index, offset, size) {
      let { _gl: gl } = this;
      if (!offset) {
        offset = 0;
      }
      if (!index) {
        index = 0;
      }
      this._boundBufferBases[index] = null;
      gl.bindBufferRange(gl.UNIFORM_BUFFER, index || 0, glBuffer.buffer, offset * 256, size || 256);
    }
    updateBuffer(buffer) {
      let { _gl: gl } = this;
      let glBuffer = this.getGlBuffer(buffer);
      if (buffer._updateID === glBuffer.updateID) return glBuffer;
      glBuffer.updateID = buffer._updateID;
      gl.bindBuffer(glBuffer.type, glBuffer.buffer);
      let data = buffer.data;
      let drawType = buffer.descriptor.usage & BufferUsage.STATIC ? gl.STATIC_DRAW : gl.DYNAMIC_DRAW;
      if (data) {
        if (glBuffer.byteLength >= data.byteLength) {
          gl.bufferSubData(
            glBuffer.type,
            buffer._updateOffset,
            data,
            buffer._updateOffset / data.BYTES_PER_ELEMENT,
            (buffer._updateSize || data.byteLength) / data.BYTES_PER_ELEMENT,
          );
        } else {
          glBuffer.byteLength = data.byteLength;
          gl.bufferData(glBuffer.type, data, drawType);
        }
      } else {
        glBuffer.byteLength = buffer.descriptor.size;
        gl.bufferData(glBuffer.type, glBuffer.byteLength, drawType);
      }
      return glBuffer;
    }
    destroyAll(contextLost = false) {
      this._managedBuffers.removeAll(contextLost);
    }
    onBufferUnload(buffer, contextLost = false) {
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
      this._managedBuffers.add(buffer);
      return glBuffer;
    }
    resetState() {
      this._boundBufferBases = Object.create(null);
    }
  };
  GlBufferSystem.extension = { type: [ExtensionType.WebGLSystem], name: "buffer" };
});
