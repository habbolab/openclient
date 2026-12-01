var Filter;
var FilterExport;
var initFilter = __esm(() => {
  "use strict";

  initGlProgram();
  initGpuProgram();
  initShader();
  initState();
  Filter = class Filter extends Shader {
    static {
      __name(this, "_Filter");
    }
    constructor(e) {
      e = { ...Filter.defaultOptions, ...e };
      super(e);
      this.enabled = true;
      this._state = StateExport.for2d();
      this.blendMode = e.blendMode;
      this.padding = e.padding;
      if (typeof e.antialias == "boolean") {
        this.antialias = e.antialias ? "on" : "off";
      } else {
        this.antialias = e.antialias;
      }
      this.resolution = e.resolution;
      this.blendRequired = e.blendRequired;
      this.clipToViewport = e.clipToViewport;
      this.addResource("uTexture", 0, 1);
      if (e.blendRequired) {
        this.addResource("uBackTexture", 0, 3);
      }
    }
    apply(e, t, r, a) {
      e.applyFilter(this, t, r, a);
    }
    get blendMode() {
      return this._state.blendMode;
    }
    set blendMode(e) {
      this._state.blendMode = e;
    }
    static from(e) {
      let { gpu: t, gl: r, ...a } = e;
      let s;
      let o;
      if (t) {
        s = GpuProgram.from(t);
      }
      if (r) {
        o = GlProgramExport.from(r);
      }
      return new Filter({ gpuProgram: s, glProgram: o, ...a });
    }
  };
  Filter.defaultOptions = {
    blendMode: "normal",
    resolution: 1,
    padding: 0,
    antialias: "off",
    blendRequired: false,
    clipToViewport: true,
  };
  FilterExport = Filter;
});
