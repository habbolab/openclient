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
    constructor(e) {
      this._boundBindGroup = Object.create(null);
      this._boundVertexBuffer = Object.create(null);
      this._renderer = e;
      for (let t = 0; t < 16; t++) this._boundBindGroup[t] = { bindGroup: null, program: null, key: null };
    }
    renderStart() {
      this.commandFinished = new Promise((e) => {
        this._resolveCommandFinished = e;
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
    beginBundle(e) {
      if (this._passEncoder !== this.renderPassEncoder)
        throw new Error("Cannot begin a new render bundle while one is already being recorded.");
      this._clearCache();
      let t = this._renderer.pipeline;
      let r = t.getBundleDescriptor();
      r.label = e;
      this._bundleStateKey = t.bundleStateKey;
      this._bundleLabel = e;
      this.renderPassEncoder = this._gpu.device.createRenderBundleEncoder(r);
    }
    endBundle() {
      let e = this.renderPassEncoder;
      if (!e || !("finish" in e)) throw new Error("endBundle called without an active render bundle.");
      let t = e.finish({ label: this._bundleLabel });
      this.renderPassEncoder = this._passEncoder;
      this._clearCache();
      return new RenderBundle(t, this._bundleStateKey, this._gpu.device, this._bundleLabel);
    }
    isBundleValid(e) {
      return e?.stateKey === this._renderer.pipeline.bundleStateKey && e.device === this._gpu.device;
    }
    executeBundle(e) {
      let t = [];
      if (Array.isArray(e)) for (let r = 0; r < e.length; r++) t[r] = this._getGpuBundle(e[r]);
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
      let o = this._renderer.pipeline.getPipeline(e, t, r, a, s);
      this.setPipeline(o);
    }
    setPipeline(e) {
      if (this._boundPipeline !== e) {
        this._boundPipeline = e;
        this.renderPassEncoder.setPipeline(e);
      }
    }
    _setVertexBuffer(e, t) {
      if (this._boundVertexBuffer[e] !== t) {
        this._boundVertexBuffer[e] = t;
        this.renderPassEncoder.setVertexBuffer(e, this._renderer.buffer.updateBuffer(t));
      }
    }
    _setIndexBuffer(e) {
      if (this._boundIndexBuffer === e) return;
      this._boundIndexBuffer = e;
      let t = e.data.BYTES_PER_ELEMENT === 2 ? "uint16" : "uint32";
      this.renderPassEncoder.setIndexBuffer(this._renderer.buffer.updateBuffer(e), t);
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
      let s = this._renderer.bindGroup.getBindGroup(t, r, e);
      this.renderPassEncoder.setBindGroup(e, s);
    }
    setGeometry(e, t) {
      let r = this._renderer.pipeline.getBufferNamesToBind(e, t);
      for (let a = 0; a < r.length; a++) this._setVertexBuffer(a, e.attributes[r[a]].buffer);
      if (e.indexBuffer) {
        this._setIndexBuffer(e.indexBuffer);
      }
    }
    _setShaderBindGroups(e, t) {
      let r = e.gpuProgram;
      let a = r.layout;
      for (let s = 0; s < a.length; s++) {
        let o = e.groups[s];
        if (!(!a[s] || !o)) {
          if (!t) {
            this._syncBindGroup(o);
          }
          this.setBindGroup(s, o, r);
        }
      }
    }
    _syncBindGroup(e) {
      let t = e.resources;
      let r = e._resourceKeys;
      for (let a = 0; a < r.length; a++) {
        let s = t[r[a]];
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
      for (let e = 0; e < 16; e++) {
        let t = this._boundBindGroup[e];
        t.bindGroup = null;
        t.program = null;
        t.key = null;
        this._boundVertexBuffer[e] = null;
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
    contextChange(e) {
      this._gpu = e;
    }
  };
  GpuEncoderSystem.extension = { type: [ExtensionType.WebGPUSystem], name: "encoder", priority: 1 };
});
