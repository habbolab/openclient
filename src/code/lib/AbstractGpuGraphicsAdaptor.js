var AbstractGpuGraphicsAdaptor;
var initAbstractGpuGraphicsAdaptor = __esm(() => {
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
    execute(graphicsPipe, graphics) {
      let context = graphics.context;
      let renderer = graphicsPipe.renderer;
      let renderData = this._getRenderData(renderer, context);
      let { batcher: contextRenderData, instructions: instructionSet } = renderData;
      let customShader = context.customShader || this._getShader(renderData);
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
          for (let resourceName in instruction.resources) {
            let resource = instruction.resources[resourceName];
            if (resource?.isUniformGroup) {
              renderer.ubo.updateUniformGroup(resource);
            }
          }
          encoder.setBindGroup(i, instruction, customShader.gpuProgram);
        }
      }
      let instructions = instructionSet.instructions;
      let currentTopology = null;
      for (let i = 0; i < instructionSet.instructionSize; i++) {
        let drawInstruction = instructions[i];
        if (drawInstruction.topology !== currentTopology) {
          currentTopology = drawInstruction.topology;
          encoder.setPipelineFromGeometryProgramAndState(
            contextRenderData.geometry,
            customShader.gpuProgram,
            graphicsPipe.state,
            drawInstruction.topology,
            customShader._overrides,
          );
        }
        customShader.groups[1] = drawInstruction.bindGroup;
        encoder.setBindGroup(1, drawInstruction.bindGroup, customShader.gpuProgram);
        encoder.renderPassEncoder.drawIndexed(drawInstruction.size, 1, drawInstruction.start);
      }
    }
    destroy() {
      this.shader.destroy();
      this.shader = null;
    }
  };
});
