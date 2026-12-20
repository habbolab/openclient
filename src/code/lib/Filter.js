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
    constructor(options) {
      options = { ...Filter.defaultOptions, ...options };
      super(options);
      this.enabled = true;
      this._state = StateExport.for2d();
      this.blendMode = options.blendMode;
      this.padding = options.padding;
      if (typeof options.antialias == "boolean") {
        this.antialias = options.antialias ? "on" : "off";
      } else {
        this.antialias = options.antialias;
      }
      this.resolution = options.resolution;
      this.blendRequired = options.blendRequired;
      this.clipToViewport = options.clipToViewport;
      this.addResource("uTexture", 0, 1);
      if (options.blendRequired) {
        this.addResource("uBackTexture", 0, 3);
      }
    }
    apply(filterSystem, input, output, clearMode) {
      filterSystem.applyFilter(this, input, output, clearMode);
    }
    get blendMode() {
      return this._state.blendMode;
    }
    set blendMode(value) {
      this._state.blendMode = value;
    }
    static from(options) {
      let { gpu: gpuSource, gl: glSource, ...rest } = options;
      let gpuProgram;
      let glProgram;
      if (gpuSource) {
        gpuProgram = GpuProgram.from(gpuSource);
      }
      if (glSource) {
        glProgram = GlProgramExport.from(glSource);
      }
      return new Filter({ gpuProgram, glProgram, ...rest });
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
