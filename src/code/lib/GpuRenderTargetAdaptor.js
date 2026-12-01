function getCanvasContextFormat(i) {
  if (validCanvasContextFormats[i]) return i;
  let e = navigator.gpu.getPreferredCanvasFormat();
  warn(
    `[WebGPU] CanvasSource format '${i}' is not a valid GPUCanvasContext format. Falling back to '${e}'. Allowed formats are: bgra8unorm, rgba8unorm, rgba16float.`,
  );
  return e;
}
var validCanvasContextFormats;
var GpuRenderTargetAdaptor;
var initGpuRenderTargetAdaptor = __esm(() => {
  "use strict";

  initWarn();
  initClear();
  initCanvasSource();
  initTextureSource();
  initGpuMsaaRestore();
  initGpuRenderTarget();
  validCanvasContextFormats = { bgra8unorm: true, rgba8unorm: true, rgba16float: true };
  __name(getCanvasContextFormat, "getCanvasContextFormat");
  GpuRenderTargetAdaptor = class {
    static {
      __name(this, "GpuRenderTargetAdaptor");
    }
    constructor() {
      this._activePass = null;
    }
    init(e, t) {
      this._renderer = e;
      this._renderTargetSystem = t;
      e.runners.contextChange.add(this);
      e.runners.destroy.add(this);
    }
    contextChange() {
      this._msaaRestore = null;
    }
    destroy() {
      this._msaaRestore = null;
    }
    copyToTexture(e, t, r, a, s) {
      let o = this._renderer;
      this.finishRenderPass();
      let d = this._getGpuColorTexture(e);
      let c = o.texture.getGpuSource(t.source);
      o.encoder.commandEncoder.copyTextureToTexture({ texture: d, origin: r }, { texture: c, origin: s }, a);
      return t;
    }
    copyDepthTexture(e, t, r, a, s) {
      let o = this._renderer;
      this.finishRenderPass();
      let d = e.depthStencilAttachment.texture;
      let c = o.texture.getGpuSource(d);
      let f = o.texture.getGpuSource(t.source);
      let l = o.encoder.commandEncoder === null;
      let b = l ? o.gpu.device.createCommandEncoder() : o.encoder.commandEncoder;
      b.copyTextureToTexture(
        { texture: c, origin: r },
        { texture: f, origin: s },
        { width: a.width, height: a.height },
      );
      if (l) {
        o.gpu.device.queue.submit([b.finish()]);
      }
    }
    startRenderPass(e, t = true, r, a, s = 0, o = 0) {
      let c = this._renderTargetSystem.getGpuRenderTarget(e);
      if (o !== 0 && c.msaaTextures?.length)
        throw new Error("[RenderTargetSystem] Rendering to array layers is not supported with MSAA render targets.");
      if (s > 0 && c.msaaTextures?.length)
        throw new Error("[RenderTargetSystem] Rendering to mip levels is not supported with MSAA render targets.");
      let f = t;
      if (typeof f == "boolean") {
        f = f ? Clear.ALL : Clear.NONE;
      }
      if ((e.stencil || e.depth) && !e.depthStencilAttachment) {
        e.ensureDepthStencilTexture();
      }
      let l = !!e.depthStencilAttachment;
      let b = this._activePass;
      let _ =
        b !== null &&
        b.renderTarget === e &&
        b.mipLevel === s &&
        b.layer === o &&
        b.depthStencil === l &&
        this._renderer.encoder.renderPassEncoder !== null &&
        f === Clear.NONE;
      this._renderer.pipeline.setRenderTarget(e);
      if (_) {
        this._renderer.encoder.setViewport(a);
        return;
      }
      let { descriptor: u, restore: p } = this._buildDescriptor(e, t, r, s, o);
      c.descriptor = u;
      let m = this._renderer.encoder;
      if (p) {
        m.endRenderPass();
        this._beginRestoredPass(e, p, m.commandEncoder, () => m.beginRenderPass(c));
      } else {
        m.beginRenderPass(c);
      }
      m.setViewport(a);
      this._activePass = { renderTarget: e, mipLevel: s, layer: o, depthStencil: l };
    }
    finishRenderPass() {
      this._renderer.encoder.endRenderPass();
      this._activePass = null;
    }
    _beginRestoredPass(e, t, r, a) {
      let s = this._msaaRestore ?? (this._msaaRestore = new GpuMsaaRestore(this._renderer));
      for (let d of t) s.copy(r, e, d, this._getGpuColorTexture(e, d));
      let o = a();
      for (let d of t) s.draw(o, e, d);
      return o;
    }
    _getGpuColorTexture(e, t = 0) {
      if (e.colorAttachments.length === 0)
        throw new Error("[GpuRenderTargetAdaptor] cannot get gpu color texture from a depth-only render target");
      let r = e.colorAttachments[t].texture;
      return r instanceof CanvasSource && r._gpuContext
        ? r._gpuContext.getCurrentTexture()
        : this._renderer.texture.getGpuSource(r);
    }
    getDescriptor(e, t, r, a = 0, s = 0) {
      return this._buildDescriptor(e, t, r, a, s).descriptor;
    }
    _buildDescriptor(e, t, r, a = 0, s = 0) {
      let o = null;
      if (typeof t == "boolean") {
        t = t ? Clear.ALL : Clear.NONE;
      }
      let d = this._renderTargetSystem;
      let c = d.getGpuRenderTarget(e);
      let f = e.colorAttachments.map((_, u) => {
        let p = _.texture;
        let m = p instanceof CanvasSource ? p._gpuContext : null;
        let v;
        let w;
        let I = false;
        if (m) {
          if (s !== 0)
            throw new Error("[RenderTargetSystem] Rendering to array layers is not supported for canvas targets.");
          let z = m.getCurrentTexture();
          I = c.canvasTextures[u] !== z;
          c.canvasTextures[u] = z;
          v = z.createView(_.viewDescriptor);
        } else v = this._renderer.texture.getTextureRenderTargetView(_.texture, a, s, _.viewDescriptor);
        let C = c.msaaTextures[u];
        if (C) {
          w = v;
          v = this._renderer.texture.getTextureView(C);
        }
        let E = _.loadOp;
        if (t !== void 0) {
          E = t & Clear.COLOR ? "clear" : "load";
        }
        r ?? (r = d.defaultClearColor);
        let R = !!C?.transient;
        let k = R && E !== "clear";
        let S = k && !I;
        if (k) {
          E = "clear";
          if (S) {
            (o ?? (o = [])).push(u);
          }
        }
        let G = { view: v, resolveTarget: w, storeOp: R ? "discard" : (_.storeOp ?? "store"), loadOp: E };
        if (p.dimension === "3d") {
          G.depthSlice = s;
        }
        if (k) {
          G.clearValue = [0, 0, 0, 0];
        } else {
          if (E === "clear") {
            r ?? (r = _.clearValue ?? d.defaultClearColor);
            G.clearValue = r;
          }
        }
        for (let z in _)
          if (z !== "texture" && z !== "viewDescriptor" && z !== "clearValue" && z !== "loadOp" && z !== "storeOp") {
            G[z] = _[z];
          }
        return G;
      });
      let l;
      if (e.depthStencilAttachment) {
        this._prepareDepthStencil(e, c);
        let _ = e.depthStencilAttachment;
        let u = _.texture.format.includes("stencil");
        let p = _.texture.format.includes("depth");
        let m = c.transient ? "discard" : "store";
        let v = c.transient ? "clear" : "load";
        l = { view: this._renderer.texture.getTextureRenderTargetView(_.texture, a, s, _.viewDescriptor) };
        let w = _.depthReadOnly ?? false;
        let I = _.stencilReadOnly ?? w;
        if (u && !I) {
          l.stencilLoadOp = t & Clear.STENCIL ? "clear" : (_.stencilLoadOp ?? v);
          l.stencilStoreOp = _.stencilStoreOp ?? m;
          if (l.stencilLoadOp === "clear") {
            l.stencilClearValue = _.stencilClearValue ?? 0;
          }
        } else {
          if (u && I) {
            l.stencilReadOnly = true;
          }
        }
        if (p && !w) {
          l.depthLoadOp = t & Clear.DEPTH ? "clear" : (_.depthLoadOp ?? v);
          l.depthStoreOp = _.depthStoreOp ?? m;
          if (l.depthLoadOp === "clear") {
            l.depthClearValue = _.depthClearValue ?? 1;
          }
        } else {
          if (p && w) {
            l.depthReadOnly = true;
          }
        }
        for (let C in _)
          if (
            C !== "texture" &&
            C !== "viewDescriptor" &&
            C !== "stencilLoadOp" &&
            C !== "stencilStoreOp" &&
            C !== "stencilClearValue" &&
            C !== "stencilReadOnly" &&
            C !== "depthLoadOp" &&
            C !== "depthStoreOp" &&
            C !== "depthClearValue" &&
            C !== "depthReadOnly"
          ) {
            l[C] = _[C];
          }
      }
      return { descriptor: { colorAttachments: f, depthStencilAttachment: l, label: e.label }, restore: o };
    }
    clear(e, t = true, r, a, s = 0, o = 0) {
      if (!t) return;
      let { gpu: d, encoder: c } = this._renderer;
      let f = d.device;
      if (c.commandEncoder === null) {
        let b = f.createCommandEncoder();
        let { descriptor: _, restore: u } = this._buildDescriptor(e, t, r, s, o);
        let p = __name(() => b.beginRenderPass(_), "beginPass");
        let m = u ? this._beginRestoredPass(e, u, b, p) : p();
        m.setViewport(a.x, a.y, a.width, a.height, 0, 1);
        m.end();
        let v = b.finish();
        f.queue.submit([v]);
      } else this.startRenderPass(e, t, r, a, s, o);
    }
    initGpuRenderTarget(e) {
      e.isRoot = true;
      let t = new GpuRenderTarget();
      t.transient = !!e.colorTexture?.antialias && !!e.colorTexture.transient;
      e.colorAttachments.forEach((r, a) => {
        let s = r.texture;
        if (s instanceof CanvasSource) {
          let o = s._gpuContext ?? (s._gpuContext = s.resource.getContext("webgpu"));
          let d = s.transparent ? "premultiplied" : "opaque";
          let c = getCanvasContextFormat(s.format);
          try {
            o.configure({
              device: this._renderer.gpu.device,
              usage:
                GPUTextureUsage.TEXTURE_BINDING |
                GPUTextureUsage.COPY_DST |
                GPUTextureUsage.RENDER_ATTACHMENT |
                GPUTextureUsage.COPY_SRC,
              format: c,
              alphaMode: d,
              ...(c === "rgba16float" ? { toneMapping: { mode: "extended" } } : {}),
            });
          } catch (f) {
            console.error(f);
          }
          t.contexts[a] = o;
        }
        t.msaa = s.source.antialias;
        if (s.antialias) {
          let o = new TextureSourceRef({
            width: 0,
            height: 0,
            sampleCount: 4,
            autoGenerateMipmaps: false,
            transient: this._renderer.device.extensions.tileBased || t.transient,
            arrayLayerCount: s.arrayLayerCount,
            format: s.format,
          });
          t.msaaTextures[a] = o;
        }
      });
      if (t.msaa) {
        t.msaaSamples = 4;
      }
      return t;
    }
    _prepareDepthStencil(e, t) {
      let r = e.depthStencilAttachment?.texture;
      if (!(!r || !t.msaa)) {
        r.sampleCount = 4;
        r.transient = t.transient;
      }
    }
    destroyGpuRenderTarget(e) {
      e.contexts.forEach((t) => {
        t.unconfigure();
      });
      e.msaaTextures.forEach((t) => {
        t.destroy();
      });
      e.msaaBackTextures.forEach((t) => {
        t?.destroy();
      });
      e.msaaTextures.length = 0;
      e.msaaBackTextures.length = 0;
      e.contexts.length = 0;
    }
    ensureDepthStencilTexture(e) {
      this._prepareDepthStencil(e, this._renderTargetSystem.getGpuRenderTarget(e));
    }
    resizeGpuRenderTarget(e) {
      let t = this._renderTargetSystem.getGpuRenderTarget(e);
      t.width = e.width;
      t.height = e.height;
      if (t.msaa) {
        e.colorAttachments.forEach((r, a) => {
          let s = r.texture;
          t.msaaTextures[a]?.resize(s.width, s.height, s._resolution);
          t.msaaBackTextures[a]?.resize(s.width, s.height, s._resolution);
        });
      }
    }
  };
});
