var glProgramProcesses;
var programCache;
var GlProgram;
var GlProgramExport;
var initGlProgram = __esm(() => {
  "use strict";

  initCreateIdFromString();
  initExtractFragmentOutputMaskFromGlProgram();
  initGetMaxFragmentPrecision();
  initAddProgramDefines();
  initEnsurePrecision();
  initInsertVersion();
  initSetProgramName();
  initStripVersion();
  glProgramProcesses = {
    stripVersion: stripVersion,
    ensurePrecision: ensurePrecision,
    addProgramDefines: addProgramDefines,
    setProgramName: setProgramName,
    insertVersion: insertVersion,
  };
  programCache = Object.create(null);
  GlProgram = class GlProgram {
    static {
      __name(this, "_GlProgram");
    }
    constructor(options) {
      options = { ...GlProgram.defaultOptions, ...options };
      let isVersion300 = options.fragment.indexOf("#version 300 es") !== -1;
      let processOptions = {
        stripVersion: isVersion300,
        ensurePrecision: {
          requestedFragmentPrecision: options.preferredFragmentPrecision,
          requestedVertexPrecision: options.preferredVertexPrecision,
          maxSupportedVertexPrecision: "highp",
          maxSupportedFragmentPrecision: getMaxFragmentPrecision(),
        },
        setProgramName: { name: options.name },
        addProgramDefines: isVersion300,
        insertVersion: isVersion300,
      };
      let fragment = options.fragment;
      let vertex = options.vertex;
      Object.keys(glProgramProcesses).forEach((processName) => {
        let processOption = processOptions[processName];
        fragment = glProgramProcesses[processName](fragment, processOption, true);
        vertex = glProgramProcesses[processName](vertex, processOption, false);
      });
      this.fragment = fragment;
      this.vertex = vertex;
      this.transformFeedbackVaryings = options.transformFeedbackVaryings;
      this._key = createIdFromString(`${this.vertex}:${this.fragment}`, "gl-program");
    }
    get fragmentOutputMask() {
      if (this._fragmentOutputMask === void 0) {
        this._fragmentOutputMask = extractFragmentOutputMaskFromGlProgram(this.fragment);
      }
      return this._fragmentOutputMask;
    }
    destroy() {
      this.fragment = null;
      this.vertex = null;
      this._attributeData = null;
      this._uniformData = null;
      this._uniformBlockData = null;
      this.transformFeedbackVaryings = null;
      programCache[this._cacheKey] = null;
    }
    static from(options) {
      let key = `${options.vertex}:${options.fragment}`;
      if (!programCache[key]) {
        programCache[key] = new GlProgram(options);
        programCache[key]._cacheKey = key;
      }
      return programCache[key];
    }
  };
  GlProgram.defaultOptions = { preferredVertexPrecision: "highp", preferredFragmentPrecision: "mediump" };
  GlProgramExport = GlProgram;
});
