var AbstractGpuGraphicsAdaptor;
var __jrt = __esm(() => {
  "use strict";

  AbstractGpuGraphicsAdaptor = class {
    static {
      __name(this, "AbstractGpuGraphicsAdaptor");
    }
    constructor() {
      this._maxTextures = 0;
    }
    _getShader(renderer) {
      return this.shader;
    }
    execute(e, graphics) {
      let context = graphics.context;
      let renderer = e.renderer;
      let n = this._getRenderData(renderer, context);
      let { batcher: contextRenderData, instructions: d } = n;
      let customShader = context.customShader || this._getShader(n);
      let encoder = renderer.encoder;
      encoder.setGeometry(contextRenderData.geometry, customShader.gpuProgram);
      let bindGroup = renderer.globalUniforms.bindGroup;
      encoder.setBindGroup(0, bindGroup, customShader.gpuProgram);
      let uniformBindGroup = renderer.renderPipes.uniformBatch.getUniformBindGroup(
        customShader.resources.localUniforms,
        true,
      );
      encoder.setBindGroup(2, uniformBindGroup, customShader.gpuProgram);
      let layout = customShader.gpuProgram.layout;
      for (let i = 3; i < layout.length; i++) {
        let instruction = customShader.groups[i];
        if (!(!layout[i] || !instruction)) {
          for (let w in instruction.resources) {
            let I = instruction.resources[w];
            if (I?.isUniformGroup) {
              renderer.ubo.updateUniformGroup(I);
            }
          }
          encoder.setBindGroup(i, instruction, customShader.gpuProgram);
        }
      }
      let instructions = d.instructions;
      let p = null;
      for (let i = 0; i < d.instructionSize; i++) {
        let g = instructions[i];
        if (g.topology !== p) {
          p = g.topology;
          encoder.setPipelineFromGeometryProgramAndState(
            contextRenderData.geometry,
            customShader.gpuProgram,
            e.state,
            g.topology,
            customShader._overrides,
          );
        }
        customShader.groups[1] = g.bindGroup;
        encoder.setBindGroup(1, g.bindGroup, customShader.gpuProgram);
        encoder.renderPassEncoder.drawIndexed(g.size, 1, g.start);
      }
    }
    destroy() {
      this.shader.destroy();
      this.shader = null;
    }
  };
});
