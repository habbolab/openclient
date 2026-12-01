var gpuProgramCache;
var GpuProgram;
var initGpuProgram = __esm(() => {
  "use strict";

  initCreateIdFromString();
  initExtractAttributesFromGpuProgram();
  initExtractStructAndGroups();
  initGetTextureSampleType();
  initGenerateLayoutHash();
  initRemoveStructAndGroupDuplicates();
  gpuProgramCache = Object.create(null);
  GpuProgram = class GpuProgram {
    static {
      __name(this, "GpuProgram");
    }
    constructor(e) {
      this._layoutKey = 0;
      this._attributeLocationsKey = 0;
      let { fragment: t, vertex: r, layout: a, gpuLayout: s, name: o } = e;
      this.name = o;
      this.fragment = t;
      this.vertex = r;
      if (t.source === r.source) {
        let d = extractStructAndGroups(t.source);
        this.structsAndGroups = d;
      } else {
        let d = extractStructAndGroups(r.source);
        let c = extractStructAndGroups(t.source);
        this.structsAndGroups = removeStructAndGroupDuplicates(d, c);
      }
      this.layout = a ?? generateLayoutHash(this.structsAndGroups);
      this.gpuLayout = s ?? generateGpuLayoutGroups(this.structsAndGroups);
      this.autoAssignGlobalUniforms = this.layout[0]?.globalUniforms !== void 0;
      this.autoAssignLocalUniforms = this.layout[1]?.localUniforms !== void 0;
      this._generateProgramKey();
    }
    _generateProgramKey() {
      let { vertex: e, fragment: t } = this;
      let r = e.source + t.source + e.entryPoint + t.entryPoint;
      this._layoutKey = createIdFromString(r, "program");
    }
    get attributeData() {
      this._attributeData ?? (this._attributeData = extractAttributesFromGpuProgram(this.vertex));
      return this._attributeData;
    }
    destroy() {
      this.gpuLayout = null;
      this.layout = null;
      this.structsAndGroups = null;
      this.fragment = null;
      this.vertex = null;
      gpuProgramCache[this._cacheKey] = null;
    }
    static from(e) {
      let t = `${e.vertex.source}:${e.fragment.source}:${e.fragment.entryPoint}:${e.vertex.entryPoint}`;
      if (!gpuProgramCache[t]) {
        gpuProgramCache[t] = new GpuProgram(e);
        gpuProgramCache[t]._cacheKey = t;
      }
      return gpuProgramCache[t];
    }
  };
});
