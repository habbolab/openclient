var quadGeometry;
var FilterData;
var FilterSystem;
var initFilterSystem = __esm(() => {
  "use strict";

  initExtensions();
  initPassthroughFilter();
  initMatrix();
  initBindGroup();
  initGeometry();
  initUniformGroup();
  initTexture();
  initTexturePool();
  initRendererType();
  initBounds();
  initGetGlobalRenderableBounds();
  initWarn();
  quadGeometry = new Geometry({
    attributes: {
      aPosition: { buffer: new Float32Array([0, 0, 1, 0, 1, 1, 0, 1]), format: "float32x2", stride: 8, offset: 0 },
    },
    indexBuffer: new Uint32Array([0, 1, 2, 0, 2, 3]),
  });
  FilterData = class {
    static {
      __name(this, "FilterData");
    }
    constructor() {
      this.skip = false;
      this.inputTexture = null;
      this.backTexture = null;
      this.filters = null;
      this.bounds = new Bounds();
      this.container = null;
      this.blendRequired = false;
      this.outputRenderSurface = null;
      this.firstEnabledIndex = -1;
      this.lastEnabledIndex = -1;
    }
  };
  FilterSystem = class {
    static {
      __name(this, "FilterSystem");
    }
    constructor(renderer) {
      this._filterStackIndex = 0;
      this._filterStack = [];
      this._filterGlobalUniforms = new UniformGroupExport({
        uInputSize: { value: new Float32Array(4), type: "vec4<f32>" },
        uInputPixel: { value: new Float32Array(4), type: "vec4<f32>" },
        uInputClamp: { value: new Float32Array(4), type: "vec4<f32>" },
        uOutputFrame: { value: new Float32Array(4), type: "vec4<f32>" },
        uGlobalFrame: { value: new Float32Array(4), type: "vec4<f32>" },
        uOutputTexture: { value: new Float32Array(4), type: "vec4<f32>" },
      });
      this._globalFilterBindGroup = new BindGroup({});
      this.renderer = renderer;
    }
    get activeBackTexture() {
      return this._activeFilterData?.backTexture;
    }
    push(e) {
      let renderer = this.renderer;
      let filters = e.filterEffect.filters;
      let a = this._pushFilterData();
      a.skip = false;
      a.filters = filters;
      a.container = e.container;
      a.outputRenderSurface = renderer.renderTarget.renderSurface;
      let source = renderer.renderTarget.renderTarget.colorTexture.source;
      let resolution = source.resolution;
      let antialias = source.antialias;
      if (filters.every((l) => !l.enabled)) {
        a.skip = true;
        return;
      }
      let bounds = a.bounds;
      this._calculateFilterArea(e, bounds);
      this._calculateFilterBounds(a, renderer.renderTarget.rootViewPort, antialias, resolution, 1);
      if (a.skip) return;
      let f = this._getPreviousFilterData();
      this._setupFilterTextures(a, bounds, renderer, f);
    }
    generateFilteredTexture({ texture: e, filters: t }) {
      if (t.every((l) => !l.enabled)) return e;
      let r = this._pushFilterData();
      this._activeFilterData = r;
      r.skip = false;
      r.filters = t;
      let source = e.source;
      let resolution = source.resolution;
      let antialias = source.antialias;
      let bounds = r.bounds;
      bounds.clear();
      bounds.addRect(e.frame);
      this._calculateFilterBounds(r, bounds.rectangle, antialias, resolution, 0);
      if (r.skip) {
        this._popFilterData();
        return e;
      }
      r.outputRenderSurface = TexturePool.getOptimalTexture({
        width: bounds.width,
        height: bounds.height,
        resolution: r.resolution,
        antialias: r.antialias,
      });
      r.backTexture = Texture.EMPTY;
      r.inputTexture = e;
      this.renderer.renderTarget.finishRenderPass();
      this._applyFiltersToTexture(r, true);
      let outputRenderSurface = r.outputRenderSurface;
      outputRenderSurface.source.alphaMode = "premultiplied-alpha";
      this._popFilterData();
      return outputRenderSurface;
    }
    pop() {
      let renderer = this.renderer;
      let t = this._popFilterData();
      if (!t.skip) {
        renderer.globalUniforms.pop();
        renderer.renderTarget.finishRenderPass();
        this._activeFilterData = t;
        this._applyFiltersToTexture(t, false);
        if (t.blendRequired) {
          TexturePool.returnTexture(t.backTexture);
        }
        TexturePool.returnTexture(t.inputTexture);
      }
    }
    getBackTexture(e, t, r) {
      let resolution = e.colorTexture.source._resolution;
      let optimalTexture = TexturePool.getOptimalTexture({ width: t.width, height: t.height, resolution });
      let o = t.minX;
      let d = t.minY;
      if (r) {
        o -= r.minX;
        d -= r.minY;
      }
      o = Math.floor(o * resolution);
      d = Math.floor(d * resolution);
      let c = Math.ceil(t.width * resolution);
      let f = Math.ceil(t.height * resolution);
      this.renderer.renderTarget.copyToTexture(
        e,
        optimalTexture,
        { x: o, y: d },
        { width: c, height: f },
        { x: 0, y: 0 },
      );
      return optimalTexture;
    }
    applyFilter(e, t, r, a) {
      let renderer = this.renderer;
      let activeFilterData = this._activeFilterData;
      let c = activeFilterData.outputRenderSurface === r;
      let f = this._findClosestFilterData();
      let l = f
        ? f.inputTexture.source._resolution
        : renderer.renderTarget.rootRenderTarget.colorTexture.source._resolution;
      let b = 0;
      let _ = 0;
      if (c && f) {
        b = f.bounds.minX;
        _ = f.bounds.minY;
      }
      this._updateFilterUniforms(t, r, activeFilterData, b, _, l, c, a);
      let u = e.enabled ? e : this._getPassthroughFilter();
      this._setupBindGroupsAndRender(u, t, renderer);
    }
    calculateSpriteMatrix(e, t) {
      let activeFilterData = this._activeFilterData;
      let a = e.set(
        activeFilterData.inputTexture._source.width,
        0,
        0,
        activeFilterData.inputTexture._source.height,
        activeFilterData.bounds.minX,
        activeFilterData.bounds.minY,
      );
      let s = t.worldTransform.copyTo(Matrix.shared);
      let renderGroup = t.renderGroup || t.parentRenderGroup;
      if (renderGroup && renderGroup.cacheToLocalTransform) {
        s.prepend(renderGroup.cacheToLocalTransform);
      }
      s.invert();
      a.prepend(s);
      a.scale(1 / t.texture.orig.width, 1 / t.texture.orig.height);
      a.translate(t.anchor.x, t.anchor.y);
      return a;
    }
    destroy() {
      this._passthroughFilter?.destroy(true);
      this._passthroughFilter = null;
    }
    _getPassthroughFilter() {
      this._passthroughFilter ?? (this._passthroughFilter = new PassthroughFilter());
      return this._passthroughFilter;
    }
    _setupBindGroupsAndRender(e, t, r) {
      if (r.renderPipes.uniformBatch) {
        let uboResource = r.renderPipes.uniformBatch.getUboResource(this._filterGlobalUniforms);
        this._globalFilterBindGroup.setResource(uboResource, 0);
      } else this._globalFilterBindGroup.setResource(this._filterGlobalUniforms, 0);
      this._globalFilterBindGroup.setResource(t.source, 1);
      this._globalFilterBindGroup.setResource(t.source.style, 2);
      e.groups[0] = this._globalFilterBindGroup;
      r.encoder.draw({ geometry: quadGeometry, shader: e, state: e._state, topology: "triangle-list" });
      if (r.type === RendererType.WEBGL) {
        r.renderTarget.finishRenderPass();
      }
    }
    _setupFilterTextures(e, t, r, a) {
      e.backTexture = Texture.EMPTY;
      e.inputTexture = TexturePool.getOptimalTexture({
        width: t.width,
        height: t.height,
        resolution: e.resolution,
        antialias: e.antialias,
      });
      if (e.blendRequired) {
        r.renderTarget.finishRenderPass();
        let renderTarget = r.renderTarget.getRenderTarget(e.outputRenderSurface);
        e.backTexture = this.getBackTexture(renderTarget, t, a?.bounds);
      }
      r.renderTarget.bind({ target: e.inputTexture, clear: true });
      r.globalUniforms.push({ offset: t });
    }
    _updateFilterUniforms(e, t, r, a, s, o, d, c) {
      let uniforms = this._filterGlobalUniforms.uniforms;
      let uOutputFrame = uniforms.uOutputFrame;
      let uInputSize = uniforms.uInputSize;
      let uInputPixel = uniforms.uInputPixel;
      let uInputClamp = uniforms.uInputClamp;
      let uGlobalFrame = uniforms.uGlobalFrame;
      let uOutputTexture = uniforms.uOutputTexture;
      if (d) {
        uOutputFrame[0] = r.bounds.minX - a;
        uOutputFrame[1] = r.bounds.minY - s;
      } else {
        uOutputFrame[0] = 0;
        uOutputFrame[1] = 0;
      }
      uOutputFrame[2] = e.frame.width;
      uOutputFrame[3] = e.frame.height;
      uInputSize[0] = e.source.width;
      uInputSize[1] = e.source.height;
      uInputSize[2] = 1 / uInputSize[0];
      uInputSize[3] = 1 / uInputSize[1];
      uInputPixel[0] = e.source.pixelWidth;
      uInputPixel[1] = e.source.pixelHeight;
      uInputPixel[2] = 1 / uInputPixel[0];
      uInputPixel[3] = 1 / uInputPixel[1];
      uInputClamp[0] = 0.5 * uInputPixel[2];
      uInputClamp[1] = 0.5 * uInputPixel[3];
      uInputClamp[2] = e.frame.width * uInputSize[2] - 0.5 * uInputPixel[2];
      uInputClamp[3] = e.frame.height * uInputSize[3] - 0.5 * uInputPixel[3];
      let colorTexture = this.renderer.renderTarget.rootRenderTarget.colorTexture;
      uGlobalFrame[0] = a * o;
      uGlobalFrame[1] = s * o;
      uGlobalFrame[2] = colorTexture.source.width * o;
      uGlobalFrame[3] = colorTexture.source.height * o;
      if (t instanceof Texture) {
        t.source.resource = null;
      }
      let renderTarget = this.renderer.renderTarget.getRenderTarget(t);
      this.renderer.renderTarget.bind({ target: t, clear: !!c });
      if (t instanceof Texture) {
        uOutputTexture[0] = t.frame.width;
        uOutputTexture[1] = t.frame.height;
      } else {
        uOutputTexture[0] = renderTarget.width;
        uOutputTexture[1] = renderTarget.height;
      }
      uOutputTexture[2] = renderTarget.isRoot ? -1 : 1;
      this._filterGlobalUniforms.update();
    }
    _findClosestFilterData() {
      for (let i = this._filterStackIndex - 1; i >= 0; i--) {
        let t = this._filterStack[i];
        if (!t.skip) return t;
      }
      return null;
    }
    _calculateFilterArea(e, t) {
      if (e.renderables) {
        getGlobalRenderableBounds(e.renderables, t);
      } else {
        if (e.filterEffect.filterArea) {
          t.clear();
          t.addRect(e.filterEffect.filterArea);
          t.applyMatrix(e.container.worldTransform);
        } else {
          e.container.getFastGlobalBounds(true, t);
        }
      }
      if (e.container) {
        let cacheToLocalTransform = (e.container.renderGroup || e.container.parentRenderGroup).cacheToLocalTransform;
        if (cacheToLocalTransform) {
          t.applyMatrix(cacheToLocalTransform);
        }
      }
    }
    _applyFiltersToTexture(e, t) {
      let inputTexture = e.inputTexture;
      let bounds = e.bounds;
      let filters = e.filters;
      let firstEnabledIndex = e.firstEnabledIndex;
      let lastEnabledIndex = e.lastEnabledIndex;
      this._globalFilterBindGroup.setResource(inputTexture.source.style, 2);
      this._globalFilterBindGroup.setResource(e.backTexture.source, 3);
      if (firstEnabledIndex === lastEnabledIndex)
        filters[firstEnabledIndex].apply(this, inputTexture, e.outputRenderSurface, t);
      else {
        let c = e.inputTexture;
        let optimalTexture = TexturePool.getOptimalTexture({
          width: bounds.width,
          height: bounds.height,
          resolution: c.source._resolution,
        });
        let l = optimalTexture;
        for (let i = firstEnabledIndex; i < lastEnabledIndex; i++) {
          let _ = filters[i];
          if (!_.enabled) continue;
          _.apply(this, c, l, true);
          let u = c;
          c = l;
          l = u;
        }
        filters[lastEnabledIndex].apply(this, c, e.outputRenderSurface, t);
        TexturePool.returnTexture(optimalTexture);
      }
    }
    _calculateFilterBounds(e, t, r, a, s) {
      let renderer = this.renderer;
      let bounds = e.bounds;
      let filters = e.filters;
      let f = 1 / 0;
      let l = 0;
      let b = true;
      let _ = false;
      let u = false;
      let p = true;
      let m = -1;
      let v = -1;
      for (let i = 0; i < filters.length; i++) {
        let I = filters[i];
        if (!I.enabled) continue;
        if (m === -1) {
          m = i;
        }
        v = i;
        f = Math.min(f, I.resolution === "inherit" ? a : I.resolution);
        l += I.padding;
        if (I.antialias === "off") {
          b = false;
        } else {
          if (I.antialias === "inherit" && b) {
            b = r;
          }
        }
        if (!I.clipToViewport) {
          p = false;
        }
        if (!!!(I.compatibleRenderers & renderer.type)) {
          u = false;
          break;
        }
        if (I.blendRequired && !(renderer.backBuffer?.useBackBuffer ?? true)) {
          warn(
            "Blend filter requires backBuffer on WebGL renderer to be enabled. Set `useBackBuffer: true` in the renderer options.",
          );
          u = false;
          break;
        }
        u = true;
        if (!_) {
          _ = I.blendRequired;
        }
      }
      if (!u) {
        e.skip = true;
        return;
      }
      if (p) {
        bounds.fitBounds(0, t.width / a, 0, t.height / a);
      }
      bounds
        .scale(f)
        .ceil()
        .scale(1 / f)
        .pad((l | 0) * s);
      if (!bounds.isPositive) {
        e.skip = true;
        return;
      }
      e.antialias = b;
      e.resolution = f;
      e.blendRequired = _;
      e.firstEnabledIndex = m;
      e.lastEnabledIndex = v;
    }
    _popFilterData() {
      this._filterStackIndex--;
      return this._filterStack[this._filterStackIndex];
    }
    _getPreviousFilterData() {
      for (let i = this._filterStackIndex - 2; i >= 0; i--) {
        let t = this._filterStack[i];
        if (!t.skip) return t;
      }
      return null;
    }
    _pushFilterData() {
      let e = this._filterStack[this._filterStackIndex];
      if (!e) {
        e = this._filterStack[this._filterStackIndex] = new FilterData();
      }
      this._filterStackIndex++;
      return e;
    }
  };
  FilterSystem.extension = { type: [ExtensionType.WebGLSystem, ExtensionType.WebGPUSystem], name: "filter" };
});
