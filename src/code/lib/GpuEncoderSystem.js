var GpuEncoderSystem;
var initGpuEncoderSystem = __esm(() => {
  "use strict";

  initExtensions();
  initWarn();
  initRenderBundle();
  GpuEncoderSystem = class {
    static {
      __name(this, "GpuEncoderSystem");
    }
    constructor(renderer) {
      this._boundBindGroup = Object.create(null);
      this._boundVertexBuffer = Object.create(null);
      this._renderer = renderer;
      for (let i = 0; i < 16; i++) this._boundBindGroup[i] = { bindGroup: null, program: null, entry: null };
    }
    renderStart() {
      this.commandFinished = new Promise((resolveCommandFinished) => {
        this._resolveCommandFinished = resolveCommandFinished;
      });
      this.commandEncoder = this._renderer.gpu.device.createCommandEncoder();
    }
    beginRenderPass(renderTarget) {
      this.endRenderPass();
      this._clearCache();
      this._passEncoder = this.commandEncoder.beginRenderPass(renderTarget.descriptor);
      this.renderPassEncoder = this._passEncoder;
      return this._passEncoder;
    }
    endRenderPass() {
      if (this._passEncoder) {
        this._passEncoder.end();
      }
      this.renderPassEncoder = null;
      this._passEncoder = null;
    }
    beginBundle(bundleLabel) {
      if (this._passEncoder !== this.renderPassEncoder)
        throw new Error("Cannot begin a new render bundle while one is already being recorded.");
      this._clearCache();
      let pipeline = this._renderer.pipeline;
      let bundleDescriptor = pipeline.getBundleDescriptor();
      bundleDescriptor.label = bundleLabel;
      this._bundleStateKey = pipeline.bundleStateKey;
      this._bundleLabel = bundleLabel;
      this.renderPassEncoder = this._gpu.device.createRenderBundleEncoder(bundleDescriptor);
    }
    endBundle() {
      let renderPassEncoder = this.renderPassEncoder;
      if (!renderPassEncoder || !("finish" in renderPassEncoder))
        throw new Error("endBundle called without an active render bundle.");
      let gpuBundle = renderPassEncoder.finish({ label: this._bundleLabel });
      this.renderPassEncoder = this._passEncoder;
      this._clearCache();
      return new RenderBundle(gpuBundle, this._bundleStateKey, this._gpu.device, this._bundleLabel);
    }
    isBundleValid(bundle) {
      return bundle?.stateKey === this._renderer.pipeline.bundleStateKey && bundle.device === this._gpu.device;
    }
    executeBundle(bundle) {
      let gpuBundles = [];
      if (Array.isArray(bundle)) for (let i = 0; i < bundle.length; i++) gpuBundles[i] = this._getGpuBundle(bundle[i]);
      else gpuBundles[0] = this._getGpuBundle(bundle);
      this._clearCache();
      this._passEncoder.executeBundles(gpuBundles);
    }
    _getGpuBundle(bundle) {
      if (!this.isBundleValid(bundle)) {
        warn(
          `Render bundle ${bundle?.label ?? "(unlabeled)"} was recorded against a different render target state or on a lost device. Re-record it \u2014 replaying it will either be rejected by WebGPU or draw with the wrong winding. Check encoder.isBundleValid(bundle) before executing.`,
        );
      }
      return bundle.gpuBundle;
    }
    setViewport(viewport) {
      this._passEncoder.setViewport(viewport.x, viewport.y, viewport.width, viewport.height, 0, 1);
    }
    setStencilReference(stencilReference) {
      this._passEncoder.setStencilReference(stencilReference);
    }
    setPipelineFromGeometryProgramAndState(geometry, program, state, topology, overrides) {
      let pipeline = this._renderer.pipeline.getPipeline(geometry, program, state, topology, overrides);
      this.setPipeline(pipeline);
    }
    setPipeline(boundPipeline) {
      if (this._boundPipeline !== boundPipeline) {
        this._boundPipeline = boundPipeline;
        this.renderPassEncoder.setPipeline(boundPipeline);
      }
    }
    _setVertexBuffer(slot, buffer) {
      if (this._boundVertexBuffer[slot] !== buffer) {
        this._boundVertexBuffer[slot] = buffer;
        this.renderPassEncoder.setVertexBuffer(slot, this._renderer.buffer.updateBuffer(buffer));
      }
    }
    _setIndexBuffer(boundIndexBuffer) {
      if (this._boundIndexBuffer !== boundIndexBuffer) {
        this._boundIndexBuffer = boundIndexBuffer;
        this.renderPassEncoder.setIndexBuffer(
          this._renderer.buffer.updateBuffer(boundIndexBuffer),
          boundIndexBuffer.indexFormat,
        );
      }
    }
    resetBindGroup(index) {
      let bound = this._boundBindGroup[index];
      bound.bindGroup = null;
      bound.program = null;
      bound.entry = null;
    }
    setBindGroup(index, group, program) {
      let bound = this._boundBindGroup[index];
      if (bound.bindGroup === group && bound.program === program && bound.entry === group._gpuEntry) return;
      bound.bindGroup = group;
      bound.program = program;
      group._touch(this._renderer.gc.now);
      let bindGroup = this._renderer.bindGroup.getBindGroup(group, program, index);
      bound.entry = group._gpuEntry;
      this.renderPassEncoder.setBindGroup(index, bindGroup);
    }
    setGeometry(geometry, program) {
      let bufferNamesToBind = this._renderer.pipeline.getBufferNamesToBind(geometry, program);
      for (let i = 0; i < bufferNamesToBind.length; i++)
        this._setVertexBuffer(i, geometry.attributes[bufferNamesToBind[i]].buffer);
      if (geometry.indexBuffer) {
        this._setIndexBuffer(geometry.indexBuffer);
      }
    }
    _setShaderBindGroups(shader, skipSync) {
      let gpuProgram = shader.gpuProgram;
      let layout = gpuProgram.layout;
      for (let i = 0; i < layout.length; i++) {
        let group = shader.groups[i];
        if (!(!layout[i] || !group)) {
          if (!skipSync) {
            this._syncBindGroup(group);
          }
          this.setBindGroup(i, group, gpuProgram);
        }
      }
    }
    _syncBindGroup(bindGroup) {
      let resources = bindGroup.resources;
      let resourceKeys = bindGroup._syncKeys;
      for (let i = 0; i < resourceKeys.length; i++) {
        let resource = resources[resourceKeys[i]];
        if (resource) {
          this._renderer.ubo.updateUniformGroup(resource);
        }
      }
    }
    draw(options) {
      let {
        geometry,
        shader,
        state,
        topology,
        size,
        start,
        baseVertex,
        instanceCount,
        skipSync,
        skipBindGroups,
        firstInstance,
      } = options;
      this.setPipelineFromGeometryProgramAndState(geometry, shader.gpuProgram, state, topology, shader._overrides);
      this.setGeometry(geometry, shader.gpuProgram);
      if (!skipBindGroups) {
        this._setShaderBindGroups(shader, skipSync);
      }
      if (geometry.indexBuffer) {
        this.renderPassEncoder.drawIndexed(
          size || geometry.indexCount || geometry.indexBuffer._indexLength,
          instanceCount ?? geometry.instanceCount,
          start || 0,
          baseVertex || 0,
          firstInstance || 0,
        );
      } else {
        this.renderPassEncoder.draw(
          size || geometry.vertexCount,
          instanceCount ?? geometry.instanceCount,
          start || 0,
          firstInstance || 0,
        );
      }
    }
    drawIndirect(options) {
      let { geometry, shader, state, topology, skipSync, skipBindGroups, indirectBuffer, indirectOffset } = options;
      this.setPipelineFromGeometryProgramAndState(geometry, shader.gpuProgram, state, topology, shader._overrides);
      this.setGeometry(geometry, shader.gpuProgram);
      if (!skipBindGroups) {
        this._setShaderBindGroups(shader, skipSync);
      }
      if (geometry.indexBuffer) {
        this.renderPassEncoder.drawIndexedIndirect(indirectBuffer, indirectOffset);
      } else {
        this.renderPassEncoder.drawIndirect(indirectBuffer, indirectOffset);
      }
    }
    finishRenderPass() {
      if (this._passEncoder) {
        this._passEncoder.end();
        this.renderPassEncoder = null;
        this._passEncoder = null;
      }
    }
    postrender() {
      this.finishRenderPass();
      this._gpu.device.queue.submit([this.commandEncoder.finish()]);
      this._resolveCommandFinished();
      this.commandEncoder = null;
    }
    _clearCache() {
      for (let i = 0; i < 16; i++) {
        let bound = this._boundBindGroup[i];
        bound.bindGroup = null;
        bound.program = null;
        bound.entry = null;
        this._boundVertexBuffer[i] = null;
      }
      this._boundIndexBuffer = null;
      this._boundPipeline = null;
    }
    destroy() {
      this._renderer = null;
      this._gpu = null;
      this._boundBindGroup = null;
      this._boundVertexBuffer = null;
      this._boundIndexBuffer = null;
      this._boundPipeline = null;
      this.renderPassEncoder = null;
      this._passEncoder = null;
    }
    contextChange(gpu) {
      this._gpu = gpu;
    }
  };
  GpuEncoderSystem.extension = { type: [ExtensionType.WebGPUSystem], name: "encoder", priority: 1 };
});
