var glProgramProcesses;
var programCache;
var GlProgram;
var GlProgramExport;
var initGlProgram = __esm(() => {
  "use strict";

  initCreateIdFromString();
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
    constructor(e) {
      e = { ...GlProgram.defaultOptions, ...e };
      let t = e.fragment.indexOf("#version 300 es") !== -1;
      let r = {
        stripVersion: t,
        ensurePrecision: {
          requestedFragmentPrecision: e.preferredFragmentPrecision,
          requestedVertexPrecision: e.preferredVertexPrecision,
          maxSupportedVertexPrecision: "highp",
          maxSupportedFragmentPrecision: getMaxFragmentPrecision(),
        },
        setProgramName: { name: e.name },
        addProgramDefines: t,
        insertVersion: t,
      };
      let a = e.fragment;
      let s = e.vertex;
      Object.keys(glProgramProcesses).forEach((o) => {
        let d = r[o];
        a = glProgramProcesses[o](a, d, true);
        s = glProgramProcesses[o](s, d, false);
      });
      this.fragment = a;
      this.vertex = s;
      this.transformFeedbackVaryings = e.transformFeedbackVaryings;
      this._key = createIdFromString(`${this.vertex}:${this.fragment}`, "gl-program");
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
    static from(e) {
      let t = `${e.vertex}:${e.fragment}`;
      if (!programCache[t]) {
        programCache[t] = new GlProgram(e);
        programCache[t]._cacheKey = t;
      }
      return programCache[t];
    }
  };
  GlProgram.defaultOptions = { preferredVertexPrecision: "highp", preferredFragmentPrecision: "mediump" };
  GlProgramExport = GlProgram;
});
