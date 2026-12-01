var RenderTargetSystem;
var initRenderTargetSystem = __esm(() => {
  "use strict";

  initMatrix();
  initRectangle();
  initDeprecation();
  initWarn();
  initClear();
  initCalculateProjection();
  initRendererType();
  initSystemRunner();
  initCanvasSource();
  initTextureSource();
  initTexture();
  initGetCanvasTexture();
  initIsRenderingToScreen();
  initRenderTarget();
  RenderTargetSystem = class {
    static {
      __name(this, "RenderTargetSystem");
    }
    constructor(e) {
      this.rootViewPort = new Rectangle();
      this.viewport = new Rectangle();
      this.onRenderTargetChange = new SystemRunner("onRenderTargetChange");
      this.projectionMatrix = new Matrix();
      this.defaultClearColor = [0, 0, 0, 0];
      this._renderSurfaceToRenderTargetHash = new Map();
      this._gpuRenderTargetHash = Object.create(null);
      this._renderTargetStack = [];
      this._bindState = { target: null, frame: void 0, mipLevel: 0, layer: 0, flipY: false };
      this._bindFrame = new Rectangle();
      this._renderer = e;
      e.gc.addCollection(this, "_gpuRenderTargetHash", "hash");
    }
    get renderSurface() {
      return this._bindState.target;
    }
    get mipLevel() {
      return this._bindState.mipLevel;
    }
    get layer() {
      return this._bindState.layer;
    }
    finishRenderPass() {
      this.adaptor.finishRenderPass(this.renderTarget);
    }
    renderStart(e) {
      this._renderTargetStack.length = 0;
      this.push(e);
      this.rootViewPort.copyFrom(this.viewport);
      this.rootRenderTarget = this.renderTarget;
      this.renderingToScreen = isRenderingToScreen(this.rootRenderTarget);
      this.adaptor.prerender?.(this.rootRenderTarget);
    }
    postrender() {
      this.adaptor.postrender?.(this.rootRenderTarget);
    }
    bind(e, t = true, r, a, s = 0, o = 0, d) {
      let c;
      if ("target" in e) {
        c = e;
      } else {
        deprecation(
          "8.20.0",
          "RenderTargetSystem.bind: positional arguments are deprecated, please use an options object instead: bind({ target, clear, clearColor, frame, mipLevel, layer, flipY })",
        );
        c = { target: e, clear: t, clearColor: r, frame: a, mipLevel: s, layer: o, flipY: d };
      }
      let f = c.target;
      t = c.clear ?? true;
      r = c.clearColor;
      s = (c.mipLevel ?? 0) | 0;
      o = (c.layer ?? 0) | 0;
      d = c.flipY;
      a = c.frame;
      let l = this.getRenderTarget(f);
      let b = this.renderTarget !== l || !!l.flipY != !!d;
      this.renderTarget = l;
      let _ = this.getGpuRenderTarget(l);
      if (l.pixelWidth !== _.width || l.pixelHeight !== _.height) {
        this.adaptor.resizeGpuRenderTarget(l);
        _.width = l.pixelWidth;
        _.height = l.pixelHeight;
      }
      let u = l.colorAttachments[0]?.texture || l.depthStencilAttachment?.texture;
      let p = this.viewport;
      let m = u.dimension === "3d" ? Math.max(u.depth >> s, 1) : u.depthOrArrayLayers;
      if (o < 0 || o >= m) throw new Error(`[RenderTargetSystem] layer ${o} is out of bounds (layer count=${m}).`);
      let v = this._bindState;
      v.target = f;
      v.frame = a ? this._bindFrame.copyFrom(a) : void 0;
      v.mipLevel = s;
      v.layer = o;
      v.flipY = d;
      let w = Math.max(u.pixelWidth >> s, 1);
      let I = Math.max(u.pixelHeight >> s, 1);
      if (!a && f instanceof Texture) {
        a = f.frame;
      }
      if (a) {
        let C = u._resolution;
        let E = 1 << Math.max(s, 0);
        let R = (a.x * C + 0.5) | 0;
        let k = (a.y * C + 0.5) | 0;
        let S = (a.width * C + 0.5) | 0;
        let G = (a.height * C + 0.5) | 0;
        let z = Math.floor(R / E);
        let Y = Math.floor(k / E);
        let X = Math.ceil(S / E);
        let ee = Math.ceil(G / E);
        if (z < 0) {
          X += z;
          z = 0;
        }
        if (Y < 0) {
          ee += Y;
          Y = 0;
        }
        z = Math.min(z, w - 1);
        Y = Math.min(Y, I - 1);
        X = Math.min(X, w - z);
        ee = Math.min(ee, I - Y);
        X = Math.max(X, 1);
        ee = Math.max(ee, 1);
        p.x = z;
        p.y = Y;
        p.width = X;
        p.height = ee;
      } else {
        p.x = 0;
        p.y = 0;
        p.width = w;
        p.height = I;
      }
      l.flipY = d;
      calculateProjection(
        this.projectionMatrix,
        0,
        0,
        p.width / u.resolution,
        p.height / u.resolution,
        !l.isRoot != !!l.flipY,
      );
      this.adaptor.startRenderPass(l, t, r, p, s, o);
      if (b) {
        this.onRenderTargetChange.emit(l);
      }
      return l;
    }
    getBindState(e) {
      if (!this.renderTarget)
        throw new Error("[RenderTargetSystem] getBindState is only valid while a render surface is bound");
      let t = this._bindState;
      e ?? (e = {});
      e.target = t.target;
      e.clear = Clear.NONE;
      e.clearColor = void 0;
      if (t.frame) {
        if (e.frame) {
          e.frame.copyFrom(t.frame);
        } else {
          e.frame = t.frame.clone();
        }
      } else {
        e.frame = void 0;
      }
      e.mipLevel = t.mipLevel;
      e.layer = t.layer;
      e.flipY = !!t.flipY;
      return e;
    }
    isFrontFaceInverted(e, t) {
      if (!e) {
        e = this.renderTarget;
        if (!e) return false;
        t = e.flipY;
      }
      return !!t != (this._renderer.type === RendererType.WEBGL && !e.isRoot);
    }
    get frontFaceInverted() {
      deprecation(v8_21_0, "RenderTargetSystem.frontFaceInverted is deprecated, use isFrontFaceInverted() instead");
      return this.isFrontFaceInverted();
    }
    clear(e, t = Clear.ALL, r, a = this.mipLevel, s = this.layer) {
      if (t) {
        if (e) {
          e = this.getRenderTarget(e);
        }
        this.adaptor.clear(e || this.renderTarget, t, r, this.viewport, a, s);
      }
    }
    contextChange() {
      this._gpuRenderTargetHash = Object.create(null);
    }
    push(e, t = Clear.ALL, r, a, s = 0, o = 0, d) {
      let c;
      if ("target" in e) {
        c = e;
      } else {
        deprecation(
          "8.20.0",
          "RenderTargetSystem.push: positional arguments are deprecated, please use an options object instead: push({ target, clear, clearColor, frame, mipLevel, layer, flipY })",
        );
        c = { target: e, clear: t, clearColor: r, frame: a, mipLevel: s, layer: o, flipY: d };
      }
      let f = this.bind(c);
      this._renderTargetStack.push({
        target: c.target,
        clear: false,
        clearColor: void 0,
        frame: c.frame ? c.frame.clone() : void 0,
        mipLevel: c.mipLevel,
        layer: c.layer,
        flipY: c.flipY,
      });
      return f;
    }
    pop() {
      this._renderTargetStack.pop();
      let e = this._renderTargetStack[this._renderTargetStack.length - 1];
      if (!e) throw new Error("[RenderTargetSystem] pop: no previous binding to restore (unbalanced pop)");
      return this.bind(e);
    }
    getRenderTarget(e) {
      if (e.isTexture) {
        e = e.source;
      }
      return this._renderSurfaceToRenderTargetHash.get(e) ?? this._initRenderTarget(e);
    }
    copyToTexture(e, t, r, a, s) {
      let o = this.getRenderTarget(e);
      if (r.x < 0) {
        a.width += r.x;
        s.x -= r.x;
        r.x = 0;
      }
      if (r.y < 0) {
        a.height += r.y;
        s.y -= r.y;
        r.y = 0;
      }
      let { pixelWidth: d, pixelHeight: c } = o;
      a.width = Math.min(a.width, d - r.x);
      a.height = Math.min(a.height, c - r.y);
      return this.adaptor.copyToTexture(o, t, r, a, s);
    }
    copyDepthTexture(e, t, r, a, s = { x: 0, y: 0 }) {
      let o = this.getRenderTarget(e);
      if (!o.depthStencilAttachment) {
        warn("[RenderTargetSystem] copyDepthTexture: the source render target has no depth attachment to copy from");
        return;
      }
      let d = t.source;
      if (!d.format.includes("depth") && !d.format.includes("stencil")) {
        warn(
          `[RenderTargetSystem] copyDepthTexture: the destination texture must have a depth/stencil format (got '${d.format}')`,
        );
        return;
      }
      let c = r.x;
      let f = r.y;
      let l = s.x;
      let b = s.y;
      let _ = a.width;
      let u = a.height;
      if (c < 0) {
        _ += c;
        l -= c;
        c = 0;
      }
      if (f < 0) {
        u += f;
        b -= f;
        f = 0;
      }
      _ = Math.min(_, o.pixelWidth - c);
      u = Math.min(u, o.pixelHeight - f);
      _ = Math.min(_, d.pixelWidth - l);
      u = Math.min(u, d.pixelHeight - b);
      !(_ <= 0 || u <= 0) &&
        this.adaptor.copyDepthTexture(o, t, { x: c, y: f }, { width: _, height: u }, { x: l, y: b });
    }
    ensureDepthStencil() {
      if (!this.renderTarget.stencil) {
        if (this.renderTarget.depthStencilTexture) {
          warn(
            `[RenderTargetSystem] a stencil mask is being used, but the render target's depthStencilTexture format '${this.renderTarget.depthStencilTexture.format}' has no stencil aspect, so masking cannot work here. Use a 'depth24plus-stencil8' texture instead.`,
          );
          return;
        }
        this.renderTarget._depth = true;
        this.renderTarget._stencil = true;
        this.adaptor.startRenderPass(this.renderTarget, false, null, this.viewport, 0, this.layer);
      }
    }
    destroy() {
      this._renderer = null;
      this._renderSurfaceToRenderTargetHash.forEach((e, t) => {
        if (e !== t) {
          this._releaseRenderTarget(t, e);
        } else {
          e.off("destroy", this._onRenderTargetDestroy, this);
        }
      });
      this._renderSurfaceToRenderTargetHash.clear();
      for (let e of Object.values(this._gpuRenderTargetHash))
        if (e) {
          this.adaptor.destroyGpuRenderTarget(e);
        }
      this._gpuRenderTargetHash = Object.create(null);
    }
    _initRenderTarget(e) {
      let t = null;
      if (CanvasSource.test(e)) {
        e = getCanvasTexture(e).source;
      }
      if (e instanceof RenderTargetExport) {
        t = e;
        e.once("destroy", this._onRenderTargetDestroy, this);
      } else if (e instanceof TextureSourceRef) {
        let r = e.format;
        t =
          r.includes("depth") || r.includes("stencil")
            ? new RenderTargetExport({ colorTextures: 0, depthStencilTexture: e })
            : new RenderTargetExport({ colorTextures: [e] });
        if (e.source instanceof CanvasSource) {
          t.isRoot = true;
        }
        e.once("destroy", this._onRenderSurfaceDestroy, this);
      }
      this._renderSurfaceToRenderTargetHash.set(e, t);
      return t;
    }
    _onRenderSurfaceDestroy(e) {
      let t = this._renderSurfaceToRenderTargetHash.get(e);
      if (t) {
        this._releaseRenderTarget(e, t);
      }
    }
    _onRenderTargetDestroy(e) {
      this._renderSurfaceToRenderTargetHash.delete(e);
      this._releaseGpuRenderTarget(e);
    }
    _releaseRenderTarget(e, t) {
      t.destroy();
      this._renderSurfaceToRenderTargetHash.delete(e);
      e.off("destroy", this._onRenderSurfaceDestroy, this);
      this._releaseGpuRenderTarget(t);
    }
    _releaseGpuRenderTarget(e) {
      let t = this._gpuRenderTargetHash[e.uid];
      if (t) {
        this._gpuRenderTargetHash[e.uid] = null;
        this.adaptor.destroyGpuRenderTarget(t);
      }
    }
    getGpuRenderTarget(e) {
      return (
        this._gpuRenderTargetHash[e.uid] || (this._gpuRenderTargetHash[e.uid] = this.adaptor.initGpuRenderTarget(e))
      );
    }
    resetState() {
      this.renderTarget = null;
      this._bindState.target = null;
    }
  };
});
