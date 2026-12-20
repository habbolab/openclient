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
    start(batcherPipe, geometry, shader) {
      let renderer = batcherPipe.renderer;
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
    execute(batcherPipe, batch) {
      let gpuProgram = this._shader.gpuProgram;
      let renderer = batcherPipe.renderer;
      let encoder = renderer.encoder;
      if (!batch.bindGroup) {
        let textures = batch.textures;
        batch.bindGroup = getTextureBatchBindGroup(
          textures.textures,
          textures.count,
          renderer.limits.maxBatchableTextures,
        );
      }
      gpuBatchTempState.blendMode = batch.blendMode;
      let bindGroup = renderer.bindGroup.getBindGroup(batch.bindGroup, gpuProgram, 1);
      let pipeline = renderer.pipeline.getPipeline(
        this._geometry,
        gpuProgram,
        gpuBatchTempState,
        batch.topology,
        this._shader._overrides,
      );
      batch.bindGroup._touch(renderer.gc.now);
      encoder.setPipeline(pipeline);
      encoder.renderPassEncoder.setBindGroup(1, bindGroup);
      encoder.renderPassEncoder.drawIndexed(batch.size, 1, batch.start);
    }
  };
  GpuBatchAdaptor.extension = { type: [ExtensionType.WebGPUPipesAdaptor], name: "batch" };
});
