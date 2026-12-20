var minUniformOffsetAlignment;
var GpuUniformBatchPipe;
var initGpuUniformBatchPipe = __esm(() => {
  "use strict";

  initExtensions();
  initBuffer();
  initBufferResource();
  initBufferUsage();
  initUboBatch();
  initBindGroup();
  minUniformOffsetAlignment = 128;
  GpuUniformBatchPipe = class GpuUniformBatchPipe {
    static {
      __name(this, "GpuUniformBatchPipe");
    }
    constructor(renderer) {
      this._bindGroupHash = Object.create(null);
      this._buffers = [];
      this._bindGroups = [];
      this._bufferResources = [];
      this._overflow = null;
      this._renderer = renderer;
      this._batchBuffer = new UboBatch({ minUniformOffsetAlignment: minUniformOffsetAlignment });
      let t = 256 / minUniformOffsetAlignment;
      for (let i = 0; i < t; i++) {
        let a = BufferUsage.UNIFORM | BufferUsage.COPY_DST;
        if (i === 0) {
          a |= BufferUsage.COPY_SRC;
        }
        this._buffers.push(new PixiBuffer({ data: this._batchBuffer.data, usage: a }));
      }
    }
    renderEnd() {
      this._uploadBindGroups();
      this._resetBindGroups();
      this._overflow?.renderEnd();
    }
    _resetBindGroups() {
      this._bindGroupHash = Object.create(null);
      this._batchBuffer.clear();
    }
    _getBatch(e) {
      let t = Math.ceil((e * 4) / minUniformOffsetAlignment) * minUniformOffsetAlignment;
      return e > minUniformOffsetAlignment / 4 || this._batchBuffer.byteIndex + t <= this._batchBuffer.data.byteLength
        ? this
        : ((this._overflow ??= new GpuUniformBatchPipe(this._renderer)), this._overflow._getBatch(e));
    }
    getUniformBindGroup(e, t) {
      if (!t && this._bindGroupHash[e.uid]) return this._bindGroupHash[e.uid];
      this._renderer.ubo.ensureUniformGroup(e);
      let data = e.buffer.data;
      let a = this._getBatch(data.length);
      if (a !== this) return (this._bindGroupHash[e.uid] = a.getUniformBindGroup(e, t));
      let s = this._batchBuffer.addEmptyGroup(data.length);
      this._renderer.ubo.syncUniformGroup(e, this._batchBuffer.data, s / 4);
      this._bindGroupHash[e.uid] = this._getBindGroup(s / minUniformOffsetAlignment);
      return this._bindGroupHash[e.uid];
    }
    getUboResource(e) {
      this._renderer.ubo.updateUniformGroup(e);
      let data = e.buffer.data;
      let r = this._getBatch(data.length);
      if (r !== this) return r.getUboResource(e);
      let a = this._batchBuffer.addGroup(data);
      return this._getBufferResource(a / minUniformOffsetAlignment);
    }
    getArrayBindGroup(e) {
      let t = this._getBatch(e.length);
      if (t !== this) return t.getArrayBindGroup(e);
      let r = this._batchBuffer.addGroup(e);
      return this._getBindGroup(r / minUniformOffsetAlignment);
    }
    getArrayBufferResource(e) {
      let t = this._getBatch(e.length);
      if (t !== this) return t.getArrayBufferResource(e);
      let a = this._batchBuffer.addGroup(e) / minUniformOffsetAlignment;
      return this._getBufferResource(a);
    }
    _getBufferResource(e) {
      if (!this._bufferResources[e]) {
        let t = this._buffers[e % 2];
        this._bufferResources[e] = new BufferResource({
          buffer: t,
          offset: ((e / 2) | 0) * 256,
          size: minUniformOffsetAlignment,
        });
      }
      return this._bufferResources[e];
    }
    _getBindGroup(e) {
      if (!this._bindGroups[e]) {
        let bindGroup = new BindGroup({ 0: this._getBufferResource(e) });
        this._bindGroups[e] = bindGroup;
      }
      return this._bindGroups[e];
    }
    _uploadBindGroups() {
      if (this._batchBuffer.byteIndex === 0) return;
      let buffer = this._renderer.buffer;
      let t = this._buffers[0];
      t.update(this._batchBuffer.byteIndex);
      buffer.updateBuffer(t);
      let commandEncoder = this._renderer.gpu.device.createCommandEncoder();
      for (let i = 1; i < this._buffers.length; i++) {
        let s = this._buffers[i];
        commandEncoder.copyBufferToBuffer(
          buffer.getGPUBuffer(t),
          minUniformOffsetAlignment,
          buffer.getGPUBuffer(s),
          0,
          Math.max(0, this._batchBuffer.byteIndex - minUniformOffsetAlignment),
        );
      }
      this._renderer.gpu.device.queue.submit([commandEncoder.finish()]);
    }
    destroy() {
      this._overflow?.destroy();
      this._overflow = null;
      for (let i = 0; i < this._bindGroups.length; i++) this._bindGroups[i]?.destroy();
      this._bindGroups = null;
      this._bindGroupHash = null;
      for (let i = 0; i < this._buffers.length; i++) this._buffers[i].destroy();
      this._buffers = null;
      for (let i = 0; i < this._bufferResources.length; i++) this._bufferResources[i].destroy();
      this._bufferResources = null;
      this._batchBuffer.destroy();
      this._renderer = null;
    }
  };
  GpuUniformBatchPipe.extension = { type: [ExtensionType.WebGPUPipes], name: "uniformBatch" };
});
