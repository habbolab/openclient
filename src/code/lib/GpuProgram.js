var gpuProgramCache;
var GpuProgram;
var initGpuProgram = __esm(() => {
  "use strict";

  initCreateIdFromString();
  initExtractAttributesFromGpuProgram();
  InitLocationMask();
  initExtractStructAndGroups();
  initGetTextureSampleType();
  initGenerateLayoutHash();
  initRemoveStructAndGroupDuplicates();
  gpuProgramCache = Object.create(null);
  GpuProgram = class GpuProgram {
    static {
      __name(this, "GpuProgram");
    }
    constructor(options) {
      this._layoutKey = 0;
      this._attributeLocationsKey = 0;
      let { fragment, vertex, layout, gpuLayout, name } = options;
      this.name = name;
      this.fragment = fragment;
      this.vertex = vertex;
      if (fragment.source === vertex.source) {
        let sharedStructsAndGroups = extractStructAndGroups(fragment.source);
        this.structsAndGroups = sharedStructsAndGroups;
      } else {
        let vertexStructsAndGroups = extractStructAndGroups(vertex.source);
        let fragmentStructsAndGroups = extractStructAndGroups(fragment.source);
        this.structsAndGroups = removeStructAndGroupDuplicates(vertexStructsAndGroups, fragmentStructsAndGroups);
      }
      this.layout = layout ?? generateLayoutHash(this.structsAndGroups);
      this.gpuLayout = gpuLayout ?? generateGpuLayoutGroups(this.structsAndGroups);
      this.autoAssignGlobalUniforms = this.layout[0]?.globalUniforms !== void 0;
      this.autoAssignLocalUniforms = this.layout[1]?.localUniforms !== void 0;
      this._generateProgramKey();
    }
    _generateProgramKey() {
      let { vertex, fragment } = this;
      let programKey = vertex.source + fragment.source + vertex.entryPoint + fragment.entryPoint;
      this._layoutKey = createIdFromString(programKey, "program");
    }
    get attributeData() {
      this._attributeData ?? (this._attributeData = extractAttributesFromGpuProgram(this.vertex));
      return this._attributeData;
    }
    get fragmentOutputMask() {
      if (this._fragmentOutputMask === void 0) {
        this._fragmentOutputMask = extractFragmentOutputMaskFromGpuProgram(this.fragment);
      }
      return this._fragmentOutputMask;
    }
    destroy() {
      this.gpuLayout = null;
      this.layout = null;
      this.structsAndGroups = null;
      this.fragment = null;
      this.vertex = null;
      gpuProgramCache[this._cacheKey] = null;
    }
    static from(options) {
      let cacheKey = `${options.vertex.source}:${options.fragment.source}:${options.fragment.entryPoint}:${options.vertex.entryPoint}`;
      if (!gpuProgramCache[cacheKey]) {
        gpuProgramCache[cacheKey] = new GpuProgram(options);
        gpuProgramCache[cacheKey]._cacheKey = cacheKey;
      }
      return gpuProgramCache[cacheKey];
    }
  };
});
