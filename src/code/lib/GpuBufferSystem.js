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
    constructor(e) {
      this.gpuBuffer = e;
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
    constructor(e) {
      this._renderer = e;
      this._managedBuffers = new GCManagedHash({
        renderer: e,
        type: "resource",
        onUnload: this.onBufferUnload.bind(this),
        name: "gpuBuffer",
      });
    }
    contextChange(e) {
      this._gpu = e;
      this.destroyAll();
    }
    getGPUBuffer(e) {
      e._gcLastUsed = this._renderer.gc.now;
      return e._gpuData[this._renderer.uid]?.gpuBuffer || this.createGPUBuffer(e);
    }
    updateBuffer(e) {
      let t = this.getGPUBuffer(e);
      let r = e.data;
      if (e._updateID && r) {
        e._updateID = 0;
        this._gpu.device.queue.writeBuffer(
          t,
          e._updateOffset,
          r.buffer,
          r.byteOffset + e._updateOffset,
          ((e._updateSize || r.byteLength) + 3) & -4,
        );
      }
      return t;
    }
    destroyAll() {
      this._managedBuffers.removeAll();
    }
    onBufferUnload(e) {
      e.off("update", this.updateBuffer, this);
      e.off("change", this.onBufferChange, this);
    }
    createGPUBuffer(e) {
      let t = this._gpu.device.createBuffer(e.descriptor);
      e._updateID = 0;
      if (e.data) {
        fastCopy(e.data.buffer, t.getMappedRange(), e.data.byteOffset, e.data.byteLength);
        t.unmap();
      }
      e._gpuData[this._renderer.uid] = new GpuBufferData(t);
      if (this._managedBuffers.add(e)) {
        e.on("update", this.updateBuffer, this);
        e.on("change", this.onBufferChange, this);
      }
      return t;
    }
    onBufferChange(e) {
      this._managedBuffers.remove(e);
      e._updateID = 0;
      this.createGPUBuffer(e);
    }
    destroy() {
      this._managedBuffers.destroy();
      this._renderer = null;
      this._gpu = null;
    }
  };
  GpuBufferSystem.extension = { type: [ExtensionType.WebGPUSystem], name: "buffer" };
});
