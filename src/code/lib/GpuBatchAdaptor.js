var gpuBatchTempState;
var GpuBatchAdaptor;
var initGpuBatchAdaptor = __esm(() => {
  "use strict";

  initExtensions();
  initState();
  initTextureBatchBindGroup();
  gpuBatchTempState = StateExport.for2d();
  GpuBatchAdaptor = class {
    static {
      __name(this, "GpuBatchAdaptor");
    }
    start(e, t, r) {
      let a = e.renderer;
      let s = a.encoder;
      let o = r.gpuProgram;
      this._shader = r;
      this._geometry = t;
      s.setGeometry(t, o);
      gpuBatchTempState.blendMode = "normal";
      a.pipeline.getPipeline(t, o, gpuBatchTempState, void 0, r._overrides);
      let d = a.globalUniforms.bindGroup;
      s.resetBindGroup(1);
      s.setBindGroup(0, d, o);
    }
    execute(e, t) {
      let r = this._shader.gpuProgram;
      let a = e.renderer;
      let s = a.encoder;
      if (!t.bindGroup) {
        let c = t.textures;
        t.bindGroup = getTextureBatchBindGroup(c.textures, c.count, a.limits.maxBatchableTextures);
      }
      gpuBatchTempState.blendMode = t.blendMode;
      let o = a.bindGroup.getBindGroup(t.bindGroup, r, 1);
      let d = a.pipeline.getPipeline(this._geometry, r, gpuBatchTempState, t.topology, this._shader._overrides);
      t.bindGroup._touch(a.gc.now);
      s.setPipeline(d);
      s.renderPassEncoder.setBindGroup(1, o);
      s.renderPassEncoder.drawIndexed(t.size, 1, t.start);
    }
  };
  GpuBatchAdaptor.extension = { type: [ExtensionType.WebGPUPipesAdaptor], name: "batch" };
});
