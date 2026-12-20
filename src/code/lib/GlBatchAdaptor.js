var GlBatchAdaptor;
var initGlBatchAdaptor = __esm(() => {
  "use strict";

  initExtensions();
  initState();
  GlBatchAdaptor = class {
    static {
      __name(this, "GlBatchAdaptor");
    }
    constructor() {
      this._tempState = StateExport.for2d();
      this._didUploadHash = {};
    }
    init(batcherPipe) {
      batcherPipe.renderer.runners.contextChange.add(this);
    }
    contextChange() {
      this._didUploadHash = {};
    }
    start(batcherPipe, geometry, shader) {
      let renderer = batcherPipe.renderer;
      let didUpload = this._didUploadHash[shader.uid];
      renderer.shader.bind(shader, didUpload);
      if (!didUpload) {
        this._didUploadHash[shader.uid] = true;
      }
      renderer.shader.updateUniformGroup(renderer.globalUniforms.uniformGroup);
      renderer.geometry.bind(geometry, shader.glProgram);
    }
    execute(batcherPipe, batch) {
      let renderer = batcherPipe.renderer;
      this._tempState.blendMode = batch.blendMode;
      renderer.state.set(this._tempState);
      let textures = batch.textures.textures;
      for (let i = 0; i < batch.textures.count; i++) renderer.texture.bind(textures[i], i);
      renderer.texture.unbindIntegerTextures(batch.textures.count);
      renderer.geometry.draw(batch.topology, batch.size, batch.start);
    }
  };
  GlBatchAdaptor.extension = { type: [ExtensionType.WebGLPipesAdaptor], name: "batch" };
});
