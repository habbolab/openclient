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
    constructor(gpuBuffer, updateID) {
      this.gpuBuffer = gpuBuffer;
      this.updateID = updateID;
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
    getGPUBuffer(buffer) {
      buffer._gcLastUsed = this._renderer.gc.now;
      return buffer._gpuData[this._renderer.uid]?.gpuBuffer || this.createGPUBuffer(buffer);
    }
    updateBuffer(buffer) {
      let gpuBuffer = this.getGPUBuffer(buffer);
      let r = buffer._gpuData[this._renderer.uid];
      let data = buffer.data;
      if (r.updateID !== buffer._updateID && data) {
        r.updateID = buffer._updateID;
        this._gpu.device.queue.writeBuffer(
          gpuBuffer,
          buffer._updateOffset,
          data.buffer,
          data.byteOffset + buffer._updateOffset,
          ((buffer._updateSize || data.byteLength) + 3) & -4,
        );
      }
      return gpuBuffer;
    }
    write(e, t, r = 0) {
      this._gpu.device.queue.writeBuffer(this.getGPUBuffer(e), r, t.buffer, t.byteOffset, t.byteLength);
    }
    copy(e, t, r, a = 0, n = 0) {
      let device = this._gpu.device;
      let commandEncoder = device.createCommandEncoder({ label: "GpuBufferSystem.copy" });
      commandEncoder.copyBufferToBuffer(this.getGPUBuffer(e), a, this.getGPUBuffer(t), n, r);
      device.queue.submit([commandEncoder.finish()]);
    }
    destroyAll() {
      this._managedBuffers.removeAll();
    }
    onBufferUnload(event) {
      event.off("update", this.updateBuffer, this);
      event.off("change", this.onBufferChange, this);
    }
    createGPUBuffer(bufferSource) {
      let buffer = this._gpu.device.createBuffer(bufferSource.descriptor);
      if (bufferSource.data) {
        fastCopy(
          bufferSource.data.buffer,
          buffer.getMappedRange(),
          bufferSource.data.byteOffset,
          bufferSource.data.byteLength,
        );
        buffer.unmap();
      }
      bufferSource._gpuData[this._renderer.uid] = new GpuBufferData(buffer, bufferSource._updateID);
      if (this._managedBuffers.add(bufferSource)) {
        bufferSource.on("update", this.updateBuffer, this);
        bufferSource.on("change", this.onBufferChange, this);
      }
      return buffer;
    }
    onBufferChange(event) {
      this._managedBuffers.remove(event);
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
