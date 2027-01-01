function bakeOverridesIntoSource(source, overrides) {
  for (let [name, value] of Object.entries(overrides)) {
    let regExp = new RegExp(`override\\s+${name}\\s*:\\s*(\\w+)\\s*(?:=[^;]*)?;`);
    source = source.replace(regExp, (match, type) => {
      let replacement;
      if (type === "u32") {
        replacement = `${Math.trunc(value)}u`;
      } else {
        if (type === "i32") {
          replacement = `${Math.trunc(value)}`;
        } else {
          replacement = Number.isInteger(value) ? `${value}.0` : `${value}`;
        }
      }
      return `const ${name}: ${type} = ${replacement};`;
    });
  }
  return source;
}
function getGeometryShaderKey(geometryKey, programKey) {
  return geometryKey * 65536 + programKey;
}
function getGraphicsStateKey(stateData, blendModeId, topologyId, overridesId) {
  return overridesId * 16384 + (stateData << 8) + (blendModeId << 3) + topologyId;
}
function getColorFormatId(format) {
  let id = nextColorFormatId[format];
  if (id === void 0) {
    id = nextColorFormatId[format] = colorFormatIdCounter++;
  }
  return id;
}
function getBundleStateKey(
  stencilMode,
  multisample,
  colorMask,
  colorTargetCount,
  depthStencilIndex,
  colorFormatId,
  depthReadOnly,
) {
  return (
    (depthStencilIndex << 13) |
    (depthReadOnly << 12) |
    (colorTargetCount << 9) |
    (colorMask << 5) |
    (stencilMode << 2) |
    (colorFormatId << 1) |
    multisample
  );
}
function getGlobalStateKey(
  multisample,
  colorTargetCount,
  depthStencilIndex,
  depthReadOnly,
  stencilReadOnly,
  invertFrontFace,
) {
  return (
    (invertFrontFace << 7) |
    (stencilReadOnly << 6) |
    (depthReadOnly << 5) |
    (depthStencilIndex << 4) |
    (colorTargetCount << 1) |
    multisample
  );
}
var emptyShaderOverrides;
var depthStencilFormatData;
var noDepthStencilFormatData;
var colorFormatIds;
var nextColorFormatId;
var colorFormatIdCounter;
var PipelineSystem;
var initPipelineSystem = __esm(() => {
  "use strict";

  initExtensions();
  initWarn();
  initEnsureAttributes();
  initShaderOverrides();
  initStencilModes();
  initCreateIdFromString();
  initGpuStencilModesToPixi();
  emptyShaderOverrides = { "point-list": 0, "line-list": 1, "line-strip": 2, "triangle-list": 3, "triangle-strip": 4 };
  depthStencilFormatData = new ShaderOverrides({});
  noDepthStencilFormatData = {
    "depth24plus-stencil8": { depth: true, stencil: true, index: 1 },
    depth24plus: { depth: true, stencil: false, index: 2 },
    depth32float: { depth: true, stencil: false, index: 3 },
    "depth32float-stencil8": { depth: true, stencil: true, index: 4 },
    depth16unorm: { depth: true, stencil: false, index: 5 },
    stencil8: { depth: false, stencil: true, index: 6 },
  };
  colorFormatIds = { depth: false, stencil: false, index: 0 };
  __name(bakeOverridesIntoSource, "bakeOverridesIntoSource");
  __name(getGeometryShaderKey, "getGeometryShaderKey");
  __name(getGraphicsStateKey, "getDrawStateKey");
  nextColorFormatId = Object.create(null);
  colorFormatIdCounter = 0;
  __name(getColorFormatId, "getColorFormatId");
  __name(getBundleStateKey, "getGlobalStateKey");
  __name(getGlobalStateKey, "getBundleStateKey");
  PipelineSystem = class {
    static {
      __name(this, "PipelineSystem");
    }
    constructor(renderer) {
      this._moduleCache = Object.create(null);
      this._bufferLayoutsCache = Object.create(null);
      this._bindingNamesCache = Object.create(null);
      this._pipeCache = new Map();
      this._pipeStateCaches = Object.create(null);
      this._colorMask = 15;
      this._multisampleCount = 1;
      this._colorFormats = ["bgra8unorm"];
      this._colorFormatId = getColorFormatId("bgra8unorm");
      this._depthStencilFormat = "depth24plus-stencil8";
      this._depthStencilFormatData = colorFormatIds;
      this._depthReadOnly = false;
      this._stencilReadOnly = false;
      this._invertFrontFace = false;
      this._renderer = renderer;
    }
    contextChange(gpu) {
      this._gpu = gpu;
      this._moduleCache = Object.create(null);
      this._pipeStateCaches = Object.create(null);
      this.setStencilMode(STENCIL_MODES.DISABLED);
      this._updatePipeHash();
    }
    setMultisampleCount(multisampleCount) {
      if (this._multisampleCount !== multisampleCount) {
        this._multisampleCount = multisampleCount;
        this._updatePipeHash();
      }
    }
    setRenderTarget(renderTarget) {
      let texture = renderTarget.colorAttachments[0]?.texture;
      this._multisampleCount = texture?.source.antialias ? 4 : 1;
      this._setColorFormats(renderTarget);
      this._depthStencilFormat = renderTarget.depthStencilAttachment?.texture.format;
      this._depthStencilFormatData = noDepthStencilFormatData[this._depthStencilFormat] || colorFormatIds;
      this._depthReadOnly = renderTarget.depthStencilAttachment?.depthReadOnly ?? false;
      this._stencilReadOnly = renderTarget.depthStencilAttachment?.stencilReadOnly ?? this._depthReadOnly;
      this._invertFrontFace = this._renderer.renderTarget.isFrontFaceInverted(renderTarget, renderTarget.flipY);
      this._updatePipeHash();
    }
    setColorMask(colorMask) {
      if (this._colorMask !== colorMask) {
        this._colorMask = colorMask;
        this._updatePipeHash();
      }
    }
    setStencilMode(stencilMode) {
      if (this._stencilMode !== stencilMode) {
        this._stencilMode = stencilMode;
        this._stencilState = GpuStencilModesToPixi[stencilMode];
        this._updatePipeHash();
      }
    }
    get bundleStateKey() {
      let depthStencilFormatData = this._depthStencilFormatData;
      return getGlobalStateKey(
        this._multisampleCount === 1 ? 0 : 1,
        depthStencilFormatData.index,
        depthStencilFormatData.depth && this._depthReadOnly ? 1 : 0,
        depthStencilFormatData.stencil && this._stencilReadOnly ? 1 : 0,
        this._invertFrontFace ? 1 : 0,
        this._colorFormatId,
      );
    }
    getBundleDescriptor() {
      let descriptor = { colorFormats: this._colorFormats.slice(), sampleCount: this._multisampleCount };
      let depthStencilFormatData = this._depthStencilFormatData;
      if (depthStencilFormatData.depth || depthStencilFormatData.stencil) {
        descriptor.depthStencilFormat = this._depthStencilFormat;
        if (depthStencilFormatData.depth && this._depthReadOnly) {
          descriptor.depthReadOnly = true;
        }
        if (depthStencilFormatData.stencil && this._stencilReadOnly) {
          descriptor.stencilReadOnly = true;
        }
      }
      return descriptor;
    }
    setPipeline(geometry, program, state, passEncoder) {
      let pipeline = this.getPipeline(geometry, program, state);
      passEncoder.setPipeline(pipeline);
    }
    getPipelineKey(geometry, program, state, topology, shaderOverrides) {
      if (!geometry._layoutKey) {
        ensureAttributes(geometry, program.attributeData);
        this._generateBufferKey(geometry);
      }
      return (
        getGeometryShaderKey(geometry._layoutKey, program._layoutKey) * 536870912 +
        getGraphicsStateKey(state.data, state._blendModeId, emptyShaderOverrides[topology], shaderOverrides.id)
      );
    }
    getPipeline(geometry, program, state, topology, shaderOverrides) {
      if (!geometry._layoutKey) {
        ensureAttributes(geometry, program.attributeData);
        this._generateBufferKey(geometry);
      }
      if (!topology) {
        topology = geometry.topology;
      }
      if (!shaderOverrides) {
        shaderOverrides = depthStencilFormatData;
      }
      let graphicsStateKey = getGeometryShaderKey(geometry._layoutKey, program._layoutKey);
      let graphicsStateKey2 = getGraphicsStateKey(
        state.data,
        state._blendModeId,
        emptyShaderOverrides[topology],
        shaderOverrides.id,
      );
      let pipeline = this._pipeCache.get(graphicsStateKey);
      if (!pipeline) {
        pipeline = new Map();
        this._pipeCache.set(graphicsStateKey, pipeline);
      }
      let gpuPipeline = pipeline.get(graphicsStateKey2);
      if (!gpuPipeline) {
        gpuPipeline = this._createPipeline(geometry, program, state, topology, shaderOverrides);
        pipeline.set(graphicsStateKey2, gpuPipeline);
      }
      return gpuPipeline;
    }
    _createPipeline(geometry, program, state, topology, shaderOverrides) {
      let device = this._gpu.device;
      let bufferLayouts = this._createVertexBufferLayouts(geometry, program);
      let colorTargets = this._renderer.state.getColorTargets(state, this._colorFormats);
      let writeMask = this._stencilMode === STENCIL_MODES.RENDERING_MASK_ADD ? 0 : this._colorMask;
      this._applyFragmentOutputs(colorTargets, program, writeMask);
      let pipeline = this._renderer.shader.getProgramData(program).pipeline;
      let hasOverrides = Object.keys(shaderOverrides.data).length > 0;
      let vertexSource = program.vertex.source;
      let fragmentSource = program.fragment.source;
      let constants;
      if (hasOverrides) {
        if (this._renderer.limits.supportsOverrideConstants) {
          constants = shaderOverrides.data;
        } else {
          vertexSource = bakeOverridesIntoSource(vertexSource, shaderOverrides.data);
          fragmentSource = bakeOverridesIntoSource(fragmentSource, shaderOverrides.data);
        }
      }
      let descriptor = {
        vertex: {
          module: this._getModule(vertexSource, program.name),
          entryPoint: program.vertex.entryPoint,
          constants,
          buffers: bufferLayouts,
        },
        fragment: {
          module: this._getModule(fragmentSource, program.name),
          entryPoint: program.fragment.entryPoint,
          targets: colorTargets,
          constants,
        },
        primitive: {
          topology,
          cullMode: state.culling ? "back" : "none",
          frontFace: state.clockwiseFrontFace !== this._invertFrontFace ? "cw" : "ccw",
        },
        layout: pipeline,
        multisample: { count: this._multisampleCount },
        label: program.name ? `PIXI Pipeline (${program.name})` : "PIXI Pipeline",
      };
      if (this._depthStencilFormatData.depth || this._depthStencilFormatData.stencil) {
        let depthStencilFormatData = this._depthStencilFormatData;
        descriptor.depthStencil = {
          ...this._stencilState,
          format: this._depthStencilFormat,
          depthWriteEnabled: depthStencilFormatData.depth ? state.depthMask && !this._depthReadOnly : false,
          depthCompare: depthStencilFormatData.depth && state.depthTest ? "less" : "always",
        };
      }
      return device.createRenderPipeline(descriptor);
    }
    _getModule(source, label) {
      return this._moduleCache[source] || this._createModule(source, label);
    }
    _createModule(source, label) {
      let device = this._gpu.device;
      this._moduleCache[source] = device.createShaderModule({
        code: source,
        label: label ? `PIXI Shader Module (${label})` : "PIXI Shader Module",
      });
      return this._moduleCache[source];
    }
    _generateBufferKey(geometry) {
      let parts = [];
      let index = 0;
      let attributeNames = Object.keys(geometry.attributes).sort();
      for (let i = 0; i < attributeNames.length; i++) {
        let attribute = geometry.attributes[attributeNames[i]];
        parts[index++] = attribute.offset;
        parts[index++] = attribute.format;
        parts[index++] = attribute.stride;
        parts[index++] = attribute.instance;
      }
      let key = parts.join("|");
      geometry._layoutKey = createIdFromString(key, "geometry");
      return geometry._layoutKey;
    }
    _generateAttributeLocationsKey(program) {
      let locations = [];
      let index = 0;
      let attributeNames = Object.keys(program.attributeData).sort();
      for (let i = 0; i < attributeNames.length; i++) {
        let attribute = program.attributeData[attributeNames[i]];
        locations[index++] = attribute.location;
      }
      let key = locations.join("|");
      program._attributeLocationsKey = createIdFromString(key, "programAttributes");
      return program._attributeLocationsKey;
    }
    getBufferNamesToBind(geometry, program) {
      if (!geometry._layoutKey) {
        ensureAttributes(geometry, program.attributeData);
        this._generateBufferKey(geometry);
      }
      if (!program._attributeLocationsKey) {
        this._generateAttributeLocationsKey(program);
      }
      let cacheKey = (geometry._layoutKey << 16) | program._attributeLocationsKey;
      if (this._bindingNamesCache[cacheKey]) return this._bindingNamesCache[cacheKey];
      let layouts = this._createVertexBufferLayouts(geometry, program);
      let names = [];
      let attributeData = program.attributeData;
      for (let i = 0; i < layouts.length; i++) {
        let shaderLocation = Object.values(layouts[i].attributes)[0].shaderLocation;
        for (let name in attributeData)
          if (attributeData[name].location === shaderLocation) {
            names[i] = name;
            break;
          }
      }
      this._bindingNamesCache[cacheKey] = names;
      return names;
    }
    _createVertexBufferLayouts(geometry, program) {
      if (!program._attributeLocationsKey) {
        this._generateAttributeLocationsKey(program);
      }
      let cacheKey = (geometry._layoutKey << 16) | program._attributeLocationsKey;
      if (this._bufferLayoutsCache[cacheKey]) return this._bufferLayoutsCache[cacheKey];
      let layouts = [];
      geometry.buffers.forEach((buffer) => {
        let layout = { arrayStride: 0, stepMode: "vertex", attributes: [] };
        let attributes = layout.attributes;
        for (let name in program.attributeData) {
          let attribute = geometry.attributes[name];
          if ((attribute.divisor ?? 1) !== 1) {
            warn(
              `Attribute ${name} has an invalid divisor value of '${attribute.divisor}'. WebGPU only supports a divisor value of 1`,
            );
          }
          if (attribute.buffer === buffer) {
            layout.arrayStride = attribute.stride;
            layout.stepMode = attribute.instance ? "instance" : "vertex";
            attributes.push({
              shaderLocation: program.attributeData[name].location,
              offset: attribute.offset,
              format: attribute.format,
            });
          }
        }
        if (attributes.length) {
          layouts.push(layout);
        }
      });
      this._bufferLayoutsCache[cacheKey] = layouts;
      return layouts;
    }
    _setColorFormats(renderTarget) {
      let colorAttachments = renderTarget.colorAttachments;
      let colorFormats = this._colorFormats;
      colorFormats.length = colorAttachments.length;
      for (let i = 0; i < colorAttachments.length; i++) colorFormats[i] = colorAttachments[i].texture.format;
      this._colorFormatId = getColorFormatId(colorFormats.join("|"));
    }
    _applyFragmentOutputs(colorTargets, program, writeMask) {
      let fragmentOutputMask = program.fragmentOutputMask ?? -1;
      for (let i = 0; i < colorTargets.length; i++) {
        let isOutputUsed = (fragmentOutputMask & (1 << i)) !== 0;
        colorTargets[i].writeMask = isOutputUsed ? writeMask : 0;
        if (!isOutputUsed) {
          colorTargets[i].blend = void 0;
        }
      }
    }
    _updatePipeHash() {
      var caches;
      let globalStateKey = getBundleStateKey(
        this._stencilMode,
        this._multisampleCount === 1 ? 0 : 1,
        this._colorMask,
        this._depthStencilFormatData.index,
        this._colorFormatId,
        this._depthReadOnly ? 1 : 0,
        this._invertFrontFace ? 1 : 0,
      );
      this._pipeCache = (caches = this._pipeStateCaches)[globalStateKey] ?? (caches[globalStateKey] = new Map());
    }
    destroy() {
      this._bufferLayoutsCache = null;
      this._pipeCache = null;
      this._gpu = null;
      this._renderer = null;
      this._bindingNamesCache = null;
      this._pipeStateCaches = null;
      this._moduleCache = null;
    }
  };
  PipelineSystem.extension = { type: [ExtensionType.WebGPUSystem], name: "pipeline" };
});
