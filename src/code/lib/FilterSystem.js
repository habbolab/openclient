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
    constructor(e) {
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
      this.renderer = e;
    }
    get activeBackTexture() {
      return this._activeFilterData?.backTexture;
    }
    push(e) {
      let t = this.renderer;
      let r = e.filterEffect.filters;
      let a = this._pushFilterData();
      a.skip = false;
      a.filters = r;
      a.container = e.container;
      a.outputRenderSurface = t.renderTarget.renderSurface;
      let s = t.renderTarget.renderTarget.colorTexture.source;
      let o = s.resolution;
      let d = s.antialias;
      if (r.every((l) => !l.enabled)) {
        a.skip = true;
        return;
      }
      let c = a.bounds;
      this._calculateFilterArea(e, c);
      this._calculateFilterBounds(a, t.renderTarget.rootViewPort, d, o, 1);
      if (a.skip) return;
      let f = this._getPreviousFilterData();
      this._setupFilterTextures(a, c, t, f);
    }
    generateFilteredTexture({ texture: e, filters: t }) {
      if (t.every((l) => !l.enabled)) return e;
      let r = this._pushFilterData();
      this._activeFilterData = r;
      r.skip = false;
      r.filters = t;
      let a = e.source;
      let s = a.resolution;
      let o = a.antialias;
      let d = r.bounds;
      d.clear();
      d.addRect(e.frame);
      this._calculateFilterBounds(r, d.rectangle, o, s, 0);
      if (r.skip) {
        this._popFilterData();
        return e;
      }
      r.outputRenderSurface = TexturePool.getOptimalTexture({
        width: d.width,
        height: d.height,
        resolution: r.resolution,
        antialias: r.antialias,
      });
      r.backTexture = Texture.EMPTY;
      r.inputTexture = e;
      this.renderer.renderTarget.finishRenderPass();
      this._applyFiltersToTexture(r, true);
      let f = r.outputRenderSurface;
      f.source.alphaMode = "premultiplied-alpha";
      this._popFilterData();
      return f;
    }
    pop() {
      let e = this.renderer;
      let t = this._popFilterData();
      if (!t.skip) {
        e.globalUniforms.pop();
        e.renderTarget.finishRenderPass();
        this._activeFilterData = t;
        this._applyFiltersToTexture(t, false);
        if (t.blendRequired) {
          TexturePool.returnTexture(t.backTexture);
        }
        TexturePool.returnTexture(t.inputTexture);
      }
    }
    getBackTexture(e, t, r) {
      let a = e.colorTexture.source._resolution;
      let s = TexturePool.getOptimalTexture({ width: t.width, height: t.height, resolution: a });
      let o = t.minX;
      let d = t.minY;
      if (r) {
        o -= r.minX;
        d -= r.minY;
      }
      o = Math.floor(o * a);
      d = Math.floor(d * a);
      let c = Math.ceil(t.width * a);
      let f = Math.ceil(t.height * a);
      this.renderer.renderTarget.copyToTexture(e, s, { x: o, y: d }, { width: c, height: f }, { x: 0, y: 0 });
      return s;
    }
    applyFilter(e, t, r, a) {
      let s = this.renderer;
      let o = this._activeFilterData;
      let c = o.outputRenderSurface === r;
      let f = this._findClosestFilterData();
      let l = f ? f.inputTexture.source._resolution : s.renderTarget.rootRenderTarget.colorTexture.source._resolution;
      let b = 0;
      let _ = 0;
      if (c && f) {
        b = f.bounds.minX;
        _ = f.bounds.minY;
      }
      this._updateFilterUniforms(t, r, o, b, _, l, c, a);
      let u = e.enabled ? e : this._getPassthroughFilter();
      this._setupBindGroupsAndRender(u, t, s);
    }
    calculateSpriteMatrix(e, t) {
      let r = this._activeFilterData;
      let a = e.set(r.inputTexture._source.width, 0, 0, r.inputTexture._source.height, r.bounds.minX, r.bounds.minY);
      let s = t.worldTransform.copyTo(Matrix.shared);
      let o = t.renderGroup || t.parentRenderGroup;
      if (o && o.cacheToLocalTransform) {
        s.prepend(o.cacheToLocalTransform);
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
        let a = r.renderPipes.uniformBatch.getUboResource(this._filterGlobalUniforms);
        this._globalFilterBindGroup.setResource(a, 0);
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
        let s = r.renderTarget.getRenderTarget(e.outputRenderSurface);
        e.backTexture = this.getBackTexture(s, t, a?.bounds);
      }
      r.renderTarget.bind({ target: e.inputTexture, clear: true });
      r.globalUniforms.push({ offset: t });
    }
    _updateFilterUniforms(e, t, r, a, s, o, d, c) {
      let f = this._filterGlobalUniforms.uniforms;
      let l = f.uOutputFrame;
      let b = f.uInputSize;
      let _ = f.uInputPixel;
      let u = f.uInputClamp;
      let p = f.uGlobalFrame;
      let m = f.uOutputTexture;
      if (d) {
        l[0] = r.bounds.minX - a;
        l[1] = r.bounds.minY - s;
      } else {
        l[0] = 0;
        l[1] = 0;
      }
      l[2] = e.frame.width;
      l[3] = e.frame.height;
      b[0] = e.source.width;
      b[1] = e.source.height;
      b[2] = 1 / b[0];
      b[3] = 1 / b[1];
      _[0] = e.source.pixelWidth;
      _[1] = e.source.pixelHeight;
      _[2] = 1 / _[0];
      _[3] = 1 / _[1];
      u[0] = 0.5 * _[2];
      u[1] = 0.5 * _[3];
      u[2] = e.frame.width * b[2] - 0.5 * _[2];
      u[3] = e.frame.height * b[3] - 0.5 * _[3];
      let v = this.renderer.renderTarget.rootRenderTarget.colorTexture;
      p[0] = a * o;
      p[1] = s * o;
      p[2] = v.source.width * o;
      p[3] = v.source.height * o;
      if (t instanceof Texture) {
        t.source.resource = null;
      }
      let w = this.renderer.renderTarget.getRenderTarget(t);
      this.renderer.renderTarget.bind({ target: t, clear: !!c });
      if (t instanceof Texture) {
        m[0] = t.frame.width;
        m[1] = t.frame.height;
      } else {
        m[0] = w.width;
        m[1] = w.height;
      }
      m[2] = w.isRoot ? -1 : 1;
      this._filterGlobalUniforms.update();
    }
    _findClosestFilterData() {
      for (let e = this._filterStackIndex - 1; e >= 0; e--) {
        let t = this._filterStack[e];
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
        let a = (e.container.renderGroup || e.container.parentRenderGroup).cacheToLocalTransform;
        if (a) {
          t.applyMatrix(a);
        }
      }
    }
    _applyFiltersToTexture(e, t) {
      let r = e.inputTexture;
      let a = e.bounds;
      let s = e.filters;
      let o = e.firstEnabledIndex;
      let d = e.lastEnabledIndex;
      this._globalFilterBindGroup.setResource(r.source.style, 2);
      this._globalFilterBindGroup.setResource(e.backTexture.source, 3);
      if (o === d) s[o].apply(this, r, e.outputRenderSurface, t);
      else {
        let c = e.inputTexture;
        let f = TexturePool.getOptimalTexture({ width: a.width, height: a.height, resolution: c.source._resolution });
        let l = f;
        for (let b = o; b < d; b++) {
          let _ = s[b];
          if (!_.enabled) continue;
          _.apply(this, c, l, true);
          let u = c;
          c = l;
          l = u;
        }
        s[d].apply(this, c, e.outputRenderSurface, t);
        TexturePool.returnTexture(f);
      }
    }
    _calculateFilterBounds(e, t, r, a, s) {
      let o = this.renderer;
      let d = e.bounds;
      let c = e.filters;
      let f = 1 / 0;
      let l = 0;
      let b = true;
      let _ = false;
      let u = false;
      let p = true;
      let m = -1;
      let v = -1;
      for (let w = 0; w < c.length; w++) {
        let I = c[w];
        if (!I.enabled) continue;
        if (m === -1) {
          m = w;
        }
        v = w;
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
        if (!!!(I.compatibleRenderers & o.type)) {
          u = false;
          break;
        }
        if (I.blendRequired && !(o.backBuffer?.useBackBuffer ?? true)) {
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
        d.fitBounds(0, t.width / a, 0, t.height / a);
      }
      d.scale(f)
        .ceil()
        .scale(1 / f)
        .pad((l | 0) * s);
      if (!d.isPositive) {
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
      for (let e = this._filterStackIndex - 2; e >= 0; e--) {
        let t = this._filterStack[e];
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
