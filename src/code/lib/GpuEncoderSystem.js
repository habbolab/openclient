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
      for (let i = 0; i < 16; i++) this._boundBindGroup[i] = { bindGroup: null, program: null, key: null };
    }
    renderStart() {
      this.commandFinished = new Promise((resolveCommandFinished) => {
        this._resolveCommandFinished = resolveCommandFinished;
      });
      this.commandEncoder = this._renderer.gpu.device.createCommandEncoder();
    }
    beginRenderPass(e) {
      this.endRenderPass();
      this._clearCache();
      this._passEncoder = this.commandEncoder.beginRenderPass(e.descriptor);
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
      let t = renderPassEncoder.finish({ label: this._bundleLabel });
      this.renderPassEncoder = this._passEncoder;
      this._clearCache();
      return new RenderBundle(t, this._bundleStateKey, this._gpu.device, this._bundleLabel);
    }
    isBundleValid(e) {
      return e?.stateKey === this._renderer.pipeline.bundleStateKey && e.device === this._gpu.device;
    }
    executeBundle(e) {
      let t = [];
      if (Array.isArray(e)) for (let i = 0; i < e.length; i++) t[i] = this._getGpuBundle(e[i]);
      else t[0] = this._getGpuBundle(e);
      this._clearCache();
      this._passEncoder.executeBundles(t);
    }
    _getGpuBundle(e) {
      if (!this.isBundleValid(e)) {
        warn(
          `Render bundle ${e?.label ?? "(unlabeled)"} was recorded against a different render target state or on a lost device. Re-record it \u2014 replaying it will either be rejected by WebGPU or draw with the wrong winding. Check encoder.isBundleValid(bundle) before executing.`,
        );
      }
      return e.gpuBundle;
    }
    setViewport(e) {
      this._passEncoder.setViewport(e.x, e.y, e.width, e.height, 0, 1);
    }
    setStencilReference(e) {
      this._passEncoder.setStencilReference(e);
    }
    setPipelineFromGeometryProgramAndState(e, t, r, a, s) {
      let pipeline = this._renderer.pipeline.getPipeline(e, t, r, a, s);
      this.setPipeline(pipeline);
    }
    setPipeline(boundPipeline) {
      if (this._boundPipeline !== boundPipeline) {
        this._boundPipeline = boundPipeline;
        this.renderPassEncoder.setPipeline(boundPipeline);
      }
    }
    _setVertexBuffer(e, t) {
      if (this._boundVertexBuffer[e] !== t) {
        this._boundVertexBuffer[e] = t;
        this.renderPassEncoder.setVertexBuffer(e, this._renderer.buffer.updateBuffer(t));
      }
    }
    _setIndexBuffer(boundIndexBuffer) {
      if (this._boundIndexBuffer === boundIndexBuffer) return;
      this._boundIndexBuffer = boundIndexBuffer;
      let t = boundIndexBuffer.data.BYTES_PER_ELEMENT === 2 ? "uint16" : "uint32";
      this.renderPassEncoder.setIndexBuffer(this._renderer.buffer.updateBuffer(boundIndexBuffer), t);
    }
    resetBindGroup(e) {
      let t = this._boundBindGroup[e];
      t.bindGroup = null;
      t.program = null;
      t.key = null;
    }
    setBindGroup(e, t, r) {
      let a = this._boundBindGroup[e];
      if (a.bindGroup === t && a.program === r && a.key === t._key) return;
      a.bindGroup = t;
      a.program = r;
      a.key = t._key;
      t._touch(this._renderer.gc.now);
      let bindGroup = this._renderer.bindGroup.getBindGroup(t, r, e);
      this.renderPassEncoder.setBindGroup(e, bindGroup);
    }
    setGeometry(e, t) {
      let bufferNamesToBind = this._renderer.pipeline.getBufferNamesToBind(e, t);
      for (let i = 0; i < bufferNamesToBind.length; i++)
        this._setVertexBuffer(i, e.attributes[bufferNamesToBind[i]].buffer);
      if (e.indexBuffer) {
        this._setIndexBuffer(e.indexBuffer);
      }
    }
    _setShaderBindGroups(e, t) {
      let gpuProgram = e.gpuProgram;
      let layout = gpuProgram.layout;
      for (let i = 0; i < layout.length; i++) {
        let o = e.groups[i];
        if (!(!layout[i] || !o)) {
          if (!t) {
            this._syncBindGroup(o);
          }
          this.setBindGroup(i, o, gpuProgram);
        }
      }
    }
    _syncBindGroup(e) {
      let resources = e.resources;
      let resourceKeys = e._resourceKeys;
      for (let i = 0; i < resourceKeys.length; i++) {
        let s = resources[resourceKeys[i]];
        if (s && s.isUniformGroup) {
          this._renderer.ubo.updateUniformGroup(s);
        }
      }
    }
    draw(e) {
      let {
        geometry: t,
        shader: r,
        state: a,
        topology: s,
        size: o,
        start: d,
        baseVertex: c,
        instanceCount: f,
        skipSync: l,
        firstInstance: b,
      } = e;
      this.setPipelineFromGeometryProgramAndState(t, r.gpuProgram, a, s, r._overrides);
      this.setGeometry(t, r.gpuProgram);
      this._setShaderBindGroups(r, l);
      if (t.indexBuffer) {
        this.renderPassEncoder.drawIndexed(
          o || t.indexCount || t.indexBuffer.data.length,
          f ?? t.instanceCount,
          d || 0,
          c || 0,
          b || 0,
        );
      } else {
        this.renderPassEncoder.draw(o || t.vertexCount, f ?? t.instanceCount, d || 0, b || 0);
      }
    }
    drawIndirect(e) {
      let { geometry: t, shader: r, state: a, topology: s, skipSync: o, indirectBuffer: d, indirectOffset: c } = e;
      this.setPipelineFromGeometryProgramAndState(t, r.gpuProgram, a, s, r._overrides);
      this.setGeometry(t, r.gpuProgram);
      this._setShaderBindGroups(r, o);
      if (t.indexBuffer) {
        this.renderPassEncoder.drawIndexedIndirect(d, c);
      } else {
        this.renderPassEncoder.drawIndirect(d, c);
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
        let t = this._boundBindGroup[i];
        t.bindGroup = null;
        t.program = null;
        t.key = null;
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
