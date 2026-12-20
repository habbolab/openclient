var GpuBufferData;
var GpuBufferSystem;
var initGpuBufferSystem = __esm(() => {
  "use strict";

  initExtensions();
  initGCManagedHash();
  initFastCopy();
  GpuBufferData = class {
    static {
      __name(this, "GpuBufferData");
    }
    constructor(gpuBuffer) {
      this.gpuBuffer = gpuBuffer;
    }
    destroy() {
      this.gpuBuffer.destroy();
      this.gpuBuffer = null;
    }
  };
  GpuBufferSystem = class {
    static {
      __name(this, "GpuBufferSystem");
    }
    constructor(renderer) {
      this._renderer = renderer;
      this._managedBuffers = new GCManagedHash({
        renderer,
        type: "resource",
        onUnload: this.onBufferUnload.bind(this),
        name: "gpuBuffer",
      });
    }
    contextChange(gpu) {
      this._gpu = gpu;
      this.destroyAll();
    }
    getGPUBuffer(e) {
      e._gcLastUsed = this._renderer.gc.now;
      return e._gpuData[this._renderer.uid]?.gpuBuffer || this.createGPUBuffer(e);
    }
    updateBuffer(e) {
      let gpuBuffer = this.getGPUBuffer(e);
      let data = e.data;
      if (e._updateID && data) {
        e._updateID = 0;
        this._gpu.device.queue.writeBuffer(
          gpuBuffer,
          e._updateOffset,
          data.buffer,
          data.byteOffset + e._updateOffset,
          ((e._updateSize || data.byteLength) + 3) & -4,
        );
      }
      return gpuBuffer;
    }
    destroyAll() {
      this._managedBuffers.removeAll();
    }
    onBufferUnload(event) {
      event.off("update", this.updateBuffer, this);
      event.off("change", this.onBufferChange, this);
    }
    createGPUBuffer(e) {
      let buffer = this._gpu.device.createBuffer(e.descriptor);
      e._updateID = 0;
      if (e.data) {
        fastCopy(e.data.buffer, buffer.getMappedRange(), e.data.byteOffset, e.data.byteLength);
        buffer.unmap();
      }
      e._gpuData[this._renderer.uid] = new GpuBufferData(buffer);
      if (this._managedBuffers.add(e)) {
        e.on("update", this.updateBuffer, this);
        e.on("change", this.onBufferChange, this);
      }
      return buffer;
    }
    onBufferChange(event) {
      this._managedBuffers.remove(event);
      event._updateID = 0;
      this.createGPUBuffer(event);
    }
    destroy() {
      this._managedBuffers.destroy();
      this._renderer = null;
      this._gpu = null;
    }
  };
  GpuBufferSystem.extension = { type: [ExtensionType.WebGPUSystem], name: "buffer" };
});
