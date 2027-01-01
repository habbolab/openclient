var AbstractGlGraphicsAdaptor;
var __ont = __esm(() => {
  "use strict";

  AbstractGlGraphicsAdaptor = class {
    static {
      __name(this, "AbstractGlGraphicsAdaptor");
    }
    _getShader(renderer) {
      return this.shader;
    }
    execute(graphicsPipe, graphics) {
      let context = graphics.context;
      let renderer = graphicsPipe.renderer;
      let n = this._getRenderData(renderer, context);
      let { batcher: contextRenderData, instructions: instructionSet } = n;
      let customShader = context.customShader || this._getShader(n);
      customShader.groups[0] = renderer.globalUniforms.bindGroup;
      renderer.state.set(graphicsPipe.state);
      renderer.shader.bind(customShader);
      renderer.geometry.bind(contextRenderData.geometry, customShader.glProgram);
      let instructions = instructionSet.instructions;
      for (let i = 0; i < instructionSet.instructionSize; i++) {
        let instruction = instructions[i];
        if (instruction.size) {
          for (let j = 0; j < instruction.textures.count; j++)
            renderer.texture.bind(instruction.textures.textures[j], j);
          renderer.texture.unbindIntegerTextures(instruction.textures.count);
          renderer.geometry.draw(instruction.topology, instruction.size, instruction.start);
        }
      }
    }
    destroy() {
      this.shader.destroy(true);
      this.shader = null;
    }
  };
});
