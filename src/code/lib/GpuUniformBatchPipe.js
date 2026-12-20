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
      let bufferCount = 256 / minUniformOffsetAlignment;
      for (let i = 0; i < bufferCount; i++) {
        let usage = BufferUsage.UNIFORM | BufferUsage.COPY_DST;
        if (i === 0) {
          usage |= BufferUsage.COPY_SRC;
        }
        this._buffers.push(new PixiBuffer({ data: this._batchBuffer.data, usage }));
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
    _getBatch(floatCount) {
      let alignedByteSize = Math.ceil((floatCount * 4) / minUniformOffsetAlignment) * minUniformOffsetAlignment;
      return floatCount > minUniformOffsetAlignment / 4 ||
        this._batchBuffer.byteIndex + alignedByteSize <= this._batchBuffer.data.byteLength
        ? this
        : ((this._overflow ??= new GpuUniformBatchPipe(this._renderer)), this._overflow._getBatch(floatCount));
    }
    getUniformBindGroup(uniformGroup, duplicate) {
      if (!duplicate && this._bindGroupHash[uniformGroup.uid]) return this._bindGroupHash[uniformGroup.uid];
      this._renderer.ubo.ensureUniformGroup(uniformGroup);
      let data = uniformGroup.buffer.data;
      let batch = this._getBatch(data.length);
      if (batch !== this)
        return (this._bindGroupHash[uniformGroup.uid] = batch.getUniformBindGroup(uniformGroup, duplicate));
      let offset = this._batchBuffer.addEmptyGroup(data.length);
      this._renderer.ubo.syncUniformGroup(uniformGroup, this._batchBuffer.data, offset / 4);
      this._bindGroupHash[uniformGroup.uid] = this._getBindGroup(offset / minUniformOffsetAlignment);
      return this._bindGroupHash[uniformGroup.uid];
    }
    getUboResource(uniformGroup) {
      this._renderer.ubo.updateUniformGroup(uniformGroup);
      let data = uniformGroup.buffer.data;
      let batch = this._getBatch(data.length);
      if (batch !== this) return batch.getUboResource(uniformGroup);
      let offset = this._batchBuffer.addGroup(data);
      return this._getBufferResource(offset / minUniformOffsetAlignment);
    }
    getArrayBindGroup(data) {
      let batch = this._getBatch(data.length);
      if (batch !== this) return batch.getArrayBindGroup(data);
      let offset = this._batchBuffer.addGroup(data);
      return this._getBindGroup(offset / minUniformOffsetAlignment);
    }
    getArrayBufferResource(data) {
      let batch = this._getBatch(data.length);
      if (batch !== this) return batch.getArrayBufferResource(data);
      let index = this._batchBuffer.addGroup(data) / minUniformOffsetAlignment;
      return this._getBufferResource(index);
    }
    _getBufferResource(index) {
      if (!this._bufferResources[index]) {
        let buffer = this._buffers[index % 2];
        this._bufferResources[index] = new BufferResource({
          buffer,
          offset: ((index / 2) | 0) * 256,
          size: minUniformOffsetAlignment,
        });
      }
      return this._bufferResources[index];
    }
    _getBindGroup(index) {
      if (!this._bindGroups[index]) {
        let bindGroup = new BindGroup({ 0: this._getBufferResource(index) });
        this._bindGroups[index] = bindGroup;
      }
      return this._bindGroups[index];
    }
    _uploadBindGroups() {
      if (this._batchBuffer.byteIndex === 0) return;
      let buffer = this._renderer.buffer;
      let firstBuffer = this._buffers[0];
      firstBuffer.update(this._batchBuffer.byteIndex);
      buffer.updateBuffer(firstBuffer);
      let commandEncoder = this._renderer.gpu.device.createCommandEncoder();
      for (let i = 1; i < this._buffers.length; i++) {
        let targetBuffer = this._buffers[i];
        commandEncoder.copyBufferToBuffer(
          buffer.getGPUBuffer(firstBuffer),
          minUniformOffsetAlignment,
          buffer.getGPUBuffer(targetBuffer),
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
