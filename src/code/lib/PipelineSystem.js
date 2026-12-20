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
function getGraphicsStateKey(geometryKey, programKey, stateData, blendModeId, topologyId, overridesId) {
  return (
    geometryKey * 35184372088832 +
    programKey * 536870912 +
    overridesId * 16384 +
    (stateData << 8) +
    (blendModeId << 3) +
    topologyId
  );
}
function getColorFormatId(format) {
  let id = colorFormatIds[format];
  if (id === void 0) {
    id = colorFormatIds[format] = nextColorFormatId++;
  }
  return id;
}
function getGlobalStateKey(
  stencilMode,
  multisample,
  colorMask,
  colorTargetCount,
  depthStencilIndex,
  colorFormatId,
  depthReadOnly,
  invertFrontFace,
) {
  return (
    (invertFrontFace << 20) |
    (colorFormatId << 16) |
    (depthStencilIndex << 13) |
    (colorMask << 9) |
    (stencilMode << 6) |
    (depthReadOnly << 5) |
    (colorTargetCount << 1) |
    multisample
  );
}
function getBundleStateKey(
  multisample,
  colorTargetCount,
  depthStencilIndex,
  depthReadOnly,
  stencilReadOnly,
  invertFrontFace,
  colorFormatId,
) {
  return (
    (colorFormatId << 11) |
    (invertFrontFace << 10) |
    (stencilReadOnly << 9) |
    (depthReadOnly << 8) |
    (depthStencilIndex << 5) |
    (colorTargetCount << 1) |
    multisample
  );
}
var topologyStringToId;
var emptyShaderOverrides;
var depthStencilFormatData;
var noDepthStencilFormatData;
var colorFormatIds;
var nextColorFormatId;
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
  topologyStringToId = { "point-list": 0, "line-list": 1, "line-strip": 2, "triangle-list": 3, "triangle-strip": 4 };
  emptyShaderOverrides = new ShaderOverrides({});
  depthStencilFormatData = {
    "depth24plus-stencil8": { depth: true, stencil: true, index: 1 },
    depth24plus: { depth: true, stencil: false, index: 2 },
    depth32float: { depth: true, stencil: false, index: 3 },
    "depth32float-stencil8": { depth: true, stencil: true, index: 4 },
    depth16unorm: { depth: true, stencil: false, index: 5 },
    stencil8: { depth: false, stencil: true, index: 6 },
  };
  noDepthStencilFormatData = { depth: false, stencil: false, index: 0 };
  __name(bakeOverridesIntoSource, "bakeOverridesIntoSource");
  __name(getGraphicsStateKey, "getGraphicsStateKey");
  colorFormatIds = Object.create(null);
  nextColorFormatId = 0;
  __name(getColorFormatId, "getColorFormatId");
  __name(getGlobalStateKey, "getGlobalStateKey");
  __name(getBundleStateKey, "getBundleStateKey");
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
      this._colorTargetCount = 1;
      this._colorFormat = "bgra8unorm";
      this._colorFormatId = getColorFormatId("bgra8unorm");
      this._depthStencilFormat = "depth24plus-stencil8";
      this._depthStencilFormatData = noDepthStencilFormatData;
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
      this._colorTargetCount = renderTarget.colorAttachments.length;
      this._colorFormat = texture?.format ?? "bgra8unorm";
      this._colorFormatId = getColorFormatId(this._colorFormat);
      this._depthStencilFormat = renderTarget.depthStencilAttachment?.texture.format;
      this._depthStencilFormatData = depthStencilFormatData[this._depthStencilFormat] || noDepthStencilFormatData;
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
      return getBundleStateKey(
        this._multisampleCount === 1 ? 0 : 1,
        this._colorTargetCount,
        depthStencilFormatData.index,
        depthStencilFormatData.depth && this._depthReadOnly ? 1 : 0,
        depthStencilFormatData.stencil && this._stencilReadOnly ? 1 : 0,
        this._invertFrontFace ? 1 : 0,
        this._colorFormatId,
      );
    }
    getBundleDescriptor() {
      let colorFormats = [];
      for (let i = 0; i < this._colorTargetCount; i++) colorFormats.push(this._colorFormat);
      let descriptor = { colorFormats, sampleCount: this._multisampleCount };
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
      return getGraphicsStateKey(
        geometry._layoutKey,
        program._layoutKey,
        state.data,
        state._blendModeId,
        topologyStringToId[topology],
        shaderOverrides.id,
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
        shaderOverrides = emptyShaderOverrides;
      }
      let graphicsStateKey = getGraphicsStateKey(
        geometry._layoutKey,
        program._layoutKey,
        state.data,
        state._blendModeId,
        topologyStringToId[topology],
        shaderOverrides.id,
      );
      let pipeline = this._pipeCache.get(graphicsStateKey);
      if (!pipeline) {
        pipeline = this._createPipeline(geometry, program, state, topology, shaderOverrides);
        this._pipeCache.set(graphicsStateKey, pipeline);
      }
      return pipeline;
    }
    _createPipeline(geometry, program, state, topology, shaderOverrides) {
      let device = this._gpu.device;
      let bufferLayouts = this._createVertexBufferLayouts(geometry, program);
      let colorTargets = this._renderer.state.getColorTargets(state, this._colorTargetCount, this._colorFormat);
      let writeMask = this._stencilMode === STENCIL_MODES.RENDERING_MASK_ADD ? 0 : this._colorMask;
      for (let i = 0; i < colorTargets.length; i++) colorTargets[i].writeMask = writeMask;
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
          module: this._getModule(vertexSource),
          entryPoint: program.vertex.entryPoint,
          constants,
          buffers: bufferLayouts,
        },
        fragment: {
          module: this._getModule(fragmentSource),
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
    _getModule(source) {
      return this._moduleCache[source] || this._createModule(source);
    }
    _createModule(source) {
      let device = this._gpu.device;
      this._moduleCache[source] = device.createShaderModule({ code: source });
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
    _updatePipeHash() {
      var caches;
      let globalStateKey = getGlobalStateKey(
        this._stencilMode,
        this._multisampleCount === 1 ? 0 : 1,
        this._colorMask,
        this._colorTargetCount,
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
