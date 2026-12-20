function bakeOverridesIntoSource(i, e) {
  for (let [t, r] of Object.entries(e)) {
    let regExp = new RegExp(`override\\s+${t}\\s*:\\s*(\\w+)\\s*(?:=[^;]*)?;`);
    i = i.replace(regExp, (s, o) => {
      let d;
      if (o === "u32") {
        d = `${Math.trunc(r)}u`;
      } else {
        if (o === "i32") {
          d = `${Math.trunc(r)}`;
        } else {
          d = Number.isInteger(r) ? `${r}.0` : `${r}`;
        }
      }
      return `const ${t}: ${o} = ${d};`;
    });
  }
  return i;
}
function getGraphicsStateKey(i, e, t, r, a, s) {
  return i * 35184372088832 + e * 536870912 + s * 16384 + (t << 8) + (r << 3) + a;
}
function getColorFormatId(i) {
  let e = colorFormatIds[i];
  if (e === void 0) {
    e = colorFormatIds[i] = nextColorFormatId++;
  }
  return e;
}
function getGlobalStateKey(i, e, t, r, a, s, o, d) {
  return (d << 20) | (s << 16) | (a << 13) | (t << 9) | (i << 6) | (o << 5) | (r << 1) | e;
}
function getBundleStateKey(i, e, t, r, a, s, o) {
  return (o << 11) | (s << 10) | (a << 9) | (r << 8) | (t << 5) | (e << 1) | i;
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
    setRenderTarget(e) {
      let texture = e.colorAttachments[0]?.texture;
      this._multisampleCount = texture?.source.antialias ? 4 : 1;
      this._colorTargetCount = e.colorAttachments.length;
      this._colorFormat = texture?.format ?? "bgra8unorm";
      this._colorFormatId = getColorFormatId(this._colorFormat);
      this._depthStencilFormat = e.depthStencilAttachment?.texture.format;
      this._depthStencilFormatData = depthStencilFormatData[this._depthStencilFormat] || noDepthStencilFormatData;
      this._depthReadOnly = e.depthStencilAttachment?.depthReadOnly ?? false;
      this._stencilReadOnly = e.depthStencilAttachment?.stencilReadOnly ?? this._depthReadOnly;
      this._invertFrontFace = this._renderer.renderTarget.isFrontFaceInverted(e, e.flipY);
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
      let e = [];
      for (let i = 0; i < this._colorTargetCount; i++) e.push(this._colorFormat);
      let t = { colorFormats: e, sampleCount: this._multisampleCount };
      let depthStencilFormatData = this._depthStencilFormatData;
      if (depthStencilFormatData.depth || depthStencilFormatData.stencil) {
        t.depthStencilFormat = this._depthStencilFormat;
        if (depthStencilFormatData.depth && this._depthReadOnly) {
          t.depthReadOnly = true;
        }
        if (depthStencilFormatData.stencil && this._stencilReadOnly) {
          t.stencilReadOnly = true;
        }
      }
      return t;
    }
    setPipeline(e, t, r, a) {
      let pipeline = this.getPipeline(e, t, r);
      a.setPipeline(pipeline);
    }
    getPipelineKey(e, t, r, a, s) {
      if (!e._layoutKey) {
        ensureAttributes(e, t.attributeData);
        this._generateBufferKey(e);
      }
      return getGraphicsStateKey(e._layoutKey, t._layoutKey, r.data, r._blendModeId, topologyStringToId[a], s.id);
    }
    getPipeline(e, t, r, a, s) {
      if (!e._layoutKey) {
        ensureAttributes(e, t.attributeData);
        this._generateBufferKey(e);
      }
      if (!a) {
        a = e.topology;
      }
      if (!s) {
        s = emptyShaderOverrides;
      }
      let graphicsStateKey = getGraphicsStateKey(
        e._layoutKey,
        t._layoutKey,
        r.data,
        r._blendModeId,
        topologyStringToId[a],
        s.id,
      );
      let d = this._pipeCache.get(graphicsStateKey);
      if (!d) {
        d = this._createPipeline(e, t, r, a, s);
        this._pipeCache.set(graphicsStateKey, d);
      }
      return d;
    }
    _createPipeline(e, t, r, topology, s) {
      let device = this._gpu.device;
      let d = this._createVertexBufferLayouts(e, t);
      let colorTargets = this._renderer.state.getColorTargets(r, this._colorTargetCount, this._colorFormat);
      let f = this._stencilMode === STENCIL_MODES.RENDERING_MASK_ADD ? 0 : this._colorMask;
      for (let i = 0; i < colorTargets.length; i++) colorTargets[i].writeMask = f;
      let pipeline = this._renderer.shader.getProgramData(t).pipeline;
      let b = Object.keys(s.data).length > 0;
      let _ = t.vertex.source;
      let u = t.fragment.source;
      let p;
      if (b) {
        if (this._renderer.limits.supportsOverrideConstants) {
          p = s.data;
        } else {
          _ = bakeOverridesIntoSource(_, s.data);
          u = bakeOverridesIntoSource(u, s.data);
        }
      }
      let m = {
        vertex: { module: this._getModule(_), entryPoint: t.vertex.entryPoint, constants: p, buffers: d },
        fragment: {
          module: this._getModule(u),
          entryPoint: t.fragment.entryPoint,
          targets: colorTargets,
          constants: p,
        },
        primitive: {
          topology,
          cullMode: r.culling ? "back" : "none",
          frontFace: r.clockwiseFrontFace !== this._invertFrontFace ? "cw" : "ccw",
        },
        layout: pipeline,
        multisample: { count: this._multisampleCount },
        label: t.name ? `PIXI Pipeline (${t.name})` : "PIXI Pipeline",
      };
      if (this._depthStencilFormatData.depth || this._depthStencilFormatData.stencil) {
        let depthStencilFormatData = this._depthStencilFormatData;
        m.depthStencil = {
          ...this._stencilState,
          format: this._depthStencilFormat,
          depthWriteEnabled: depthStencilFormatData.depth ? r.depthMask && !this._depthReadOnly : false,
          depthCompare: depthStencilFormatData.depth && r.depthTest ? "less" : "always",
        };
      }
      return device.createRenderPipeline(m);
    }
    _getModule(e) {
      return this._moduleCache[e] || this._createModule(e);
    }
    _createModule(e) {
      let device = this._gpu.device;
      this._moduleCache[e] = device.createShaderModule({ code: e });
      return this._moduleCache[e];
    }
    _generateBufferKey(e) {
      let t = [];
      let r = 0;
      let a = Object.keys(e.attributes).sort();
      for (let i = 0; i < a.length; i++) {
        let d = e.attributes[a[i]];
        t[r++] = d.offset;
        t[r++] = d.format;
        t[r++] = d.stride;
        t[r++] = d.instance;
      }
      let s = t.join("|");
      e._layoutKey = createIdFromString(s, "geometry");
      return e._layoutKey;
    }
    _generateAttributeLocationsKey(e) {
      let t = [];
      let r = 0;
      let a = Object.keys(e.attributeData).sort();
      for (let i = 0; i < a.length; i++) {
        let d = e.attributeData[a[i]];
        t[r++] = d.location;
      }
      let s = t.join("|");
      e._attributeLocationsKey = createIdFromString(s, "programAttributes");
      return e._attributeLocationsKey;
    }
    getBufferNamesToBind(e, t) {
      let r = (e._layoutKey << 16) | t._attributeLocationsKey;
      if (this._bindingNamesCache[r]) return this._bindingNamesCache[r];
      let a = this._createVertexBufferLayouts(e, t);
      let s = [];
      let attributeData = t.attributeData;
      for (let i = 0; i < a.length; i++) {
        let shaderLocation = Object.values(a[i].attributes)[0].shaderLocation;
        for (let l in attributeData)
          if (attributeData[l].location === shaderLocation) {
            s[i] = l;
            break;
          }
      }
      this._bindingNamesCache[r] = s;
      return s;
    }
    _createVertexBufferLayouts(e, t) {
      if (!t._attributeLocationsKey) {
        this._generateAttributeLocationsKey(t);
      }
      let r = (e._layoutKey << 16) | t._attributeLocationsKey;
      if (this._bufferLayoutsCache[r]) return this._bufferLayoutsCache[r];
      let a = [];
      e.buffers.forEach((s) => {
        let o = { arrayStride: 0, stepMode: "vertex", attributes: [] };
        let attributes = o.attributes;
        for (let c in t.attributeData) {
          let f = e.attributes[c];
          if ((f.divisor ?? 1) !== 1) {
            warn(
              `Attribute ${c} has an invalid divisor value of '${f.divisor}'. WebGPU only supports a divisor value of 1`,
            );
          }
          if (f.buffer === s) {
            o.arrayStride = f.stride;
            o.stepMode = f.instance ? "instance" : "vertex";
            attributes.push({ shaderLocation: t.attributeData[c].location, offset: f.offset, format: f.format });
          }
        }
        if (attributes.length) {
          a.push(o);
        }
      });
      this._bufferLayoutsCache[r] = a;
      return a;
    }
    _updatePipeHash() {
      var e;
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
      this._pipeCache = (e = this._pipeStateCaches)[globalStateKey] ?? (e[globalStateKey] = new Map());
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
