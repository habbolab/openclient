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
    init(e) {
      e.renderer.runners.contextChange.add(this);
    }
    contextChange() {
      this._didUploadHash = {};
    }
    start(e, t, r) {
      let renderer = e.renderer;
      let s = this._didUploadHash[r.uid];
      renderer.shader.bind(r, s);
      if (!s) {
        this._didUploadHash[r.uid] = true;
      }
      renderer.shader.updateUniformGroup(renderer.globalUniforms.uniformGroup);
      renderer.geometry.bind(t, r.glProgram);
    }
    execute(e, t) {
      let renderer = e.renderer;
      this._tempState.blendMode = t.blendMode;
      renderer.state.set(this._tempState);
      let textures = t.textures.textures;
      for (let i = 0; i < t.textures.count; i++) renderer.texture.bind(textures[i], i);
      renderer.texture.unbindIntegerTextures(t.textures.count);
      renderer.geometry.draw(t.topology, t.size, t.start);
    }
  };
  GlBatchAdaptor.extension = { type: [ExtensionType.WebGLPipesAdaptor], name: "batch" };
});
