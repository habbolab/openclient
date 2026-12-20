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
    start(e, geometry, shader) {
      let renderer = e.renderer;
      let encoder = renderer.encoder;
      let gpuProgram = shader.gpuProgram;
      this._shader = shader;
      this._geometry = geometry;
      encoder.setGeometry(geometry, gpuProgram);
      gpuBatchTempState.blendMode = "normal";
      renderer.pipeline.getPipeline(geometry, gpuProgram, gpuBatchTempState, void 0, shader._overrides);
      let bindGroup = renderer.globalUniforms.bindGroup;
      encoder.resetBindGroup(1);
      encoder.setBindGroup(0, bindGroup, gpuProgram);
    }
    execute(e, t) {
      let gpuProgram = this._shader.gpuProgram;
      let renderer = e.renderer;
      let encoder = renderer.encoder;
      if (!t.bindGroup) {
        let textures = t.textures;
        t.bindGroup = getTextureBatchBindGroup(textures.textures, textures.count, renderer.limits.maxBatchableTextures);
      }
      gpuBatchTempState.blendMode = t.blendMode;
      let bindGroup = renderer.bindGroup.getBindGroup(t.bindGroup, gpuProgram, 1);
      let pipeline = renderer.pipeline.getPipeline(
        this._geometry,
        gpuProgram,
        gpuBatchTempState,
        t.topology,
        this._shader._overrides,
      );
      t.bindGroup._touch(renderer.gc.now);
      encoder.setPipeline(pipeline);
      encoder.renderPassEncoder.setBindGroup(1, bindGroup);
      encoder.renderPassEncoder.drawIndexed(t.size, 1, t.start);
    }
  };
  GpuBatchAdaptor.extension = { type: [ExtensionType.WebGPUPipesAdaptor], name: "batch" };
});
