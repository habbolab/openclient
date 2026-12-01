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
      let a = e.renderer;
      let s = this._didUploadHash[r.uid];
      a.shader.bind(r, s);
      if (!s) {
        this._didUploadHash[r.uid] = true;
      }
      a.shader.updateUniformGroup(a.globalUniforms.uniformGroup);
      a.geometry.bind(t, r.glProgram);
    }
    execute(e, t) {
      let r = e.renderer;
      this._tempState.blendMode = t.blendMode;
      r.state.set(this._tempState);
      let a = t.textures.textures;
      for (let s = 0; s < t.textures.count; s++) r.texture.bind(a[s], s);
      r.texture.unbindIntegerTextures(t.textures.count);
      r.geometry.draw(t.topology, t.size, t.start);
    }
  };
  GlBatchAdaptor.extension = { type: [ExtensionType.WebGLPipesAdaptor], name: "batch" };
});
