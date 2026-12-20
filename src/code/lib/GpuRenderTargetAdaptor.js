function getCanvasContextFormat(i) {
  if (validCanvasContextFormats[i]) return i;
  let preferredCanvasFormat = navigator.gpu.getPreferredCanvasFormat();
  warn(
    `[WebGPU] CanvasSource format '${i}' is not a valid GPUCanvasContext format. Falling back to '${preferredCanvasFormat}'. Allowed formats are: bgra8unorm, rgba8unorm, rgba16float.`,
  );
  return preferredCanvasFormat;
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
    init(renderer, renderTargetSystem) {
      this._renderer = renderer;
      this._renderTargetSystem = renderTargetSystem;
      renderer.runners.contextChange.add(this);
      renderer.runners.destroy.add(this);
    }
    contextChange() {
      this._msaaRestore = null;
    }
    destroy() {
      this._msaaRestore = null;
    }
    copyToTexture(e, t, origin, a, origin2) {
      let renderer = this._renderer;
      this.finishRenderPass();
      let d = this._getGpuColorTexture(e);
      let gpuSource = renderer.texture.getGpuSource(t.source);
      renderer.encoder.commandEncoder.copyTextureToTexture(
        { texture: d, origin },
        { texture: gpuSource, origin: origin2 },
        a,
      );
      return t;
    }
    copyDepthTexture(e, t, origin, a, origin2) {
      let renderer = this._renderer;
      this.finishRenderPass();
      let texture = e.depthStencilAttachment.texture;
      let gpuSource = renderer.texture.getGpuSource(texture);
      let gpuSource2 = renderer.texture.getGpuSource(t.source);
      let l = renderer.encoder.commandEncoder === null;
      let b = l ? renderer.gpu.device.createCommandEncoder() : renderer.encoder.commandEncoder;
      b.copyTextureToTexture(
        { texture: gpuSource, origin },
        { texture: gpuSource2, origin: origin2 },
        { width: a.width, height: a.height },
      );
      if (l) {
        renderer.gpu.device.queue.submit([b.finish()]);
      }
    }
    startRenderPass(e, t = true, r, a, s = 0, o = 0) {
      let gpuRenderTarget = this._renderTargetSystem.getGpuRenderTarget(e);
      if (o !== 0 && gpuRenderTarget.msaaTextures?.length)
        throw new Error("[RenderTargetSystem] Rendering to array layers is not supported with MSAA render targets.");
      if (s > 0 && gpuRenderTarget.msaaTextures?.length)
        throw new Error("[RenderTargetSystem] Rendering to mip levels is not supported with MSAA render targets.");
      let f = t;
      if (typeof f == "boolean") {
        f = f ? Clear.ALL : Clear.NONE;
      }
      if ((e.stencil || e.depth) && !e.depthStencilAttachment) {
        e.ensureDepthStencilTexture();
      }
      let l = !!e.depthStencilAttachment;
      let activePass = this._activePass;
      let _ =
        activePass !== null &&
        activePass.renderTarget === e &&
        activePass.mipLevel === s &&
        activePass.layer === o &&
        activePass.depthStencil === l &&
        this._renderer.encoder.renderPassEncoder !== null &&
        f === Clear.NONE;
      this._renderer.pipeline.setRenderTarget(e);
      if (_) {
        this._renderer.encoder.setViewport(a);
        return;
      }
      let { descriptor: u, restore: p } = this._buildDescriptor(e, t, r, s, o);
      gpuRenderTarget.descriptor = u;
      let encoder = this._renderer.encoder;
      if (p) {
        encoder.endRenderPass();
        this._beginRestoredPass(e, p, encoder.commandEncoder, () => encoder.beginRenderPass(gpuRenderTarget));
      } else {
        encoder.beginRenderPass(gpuRenderTarget);
      }
      encoder.setViewport(a);
      this._activePass = { renderTarget: e, mipLevel: s, layer: o, depthStencil: l };
    }
    finishRenderPass() {
      this._renderer.encoder.endRenderPass();
      this._activePass = null;
    }
    _beginRestoredPass(e, t, r, a) {
      let msaaRestore = this._msaaRestore ?? (this._msaaRestore = new GpuMsaaRestore(this._renderer));
      for (let d of t) msaaRestore.copy(r, e, d, this._getGpuColorTexture(e, d));
      let o = a();
      for (let d of t) msaaRestore.draw(o, e, d);
      return o;
    }
    _getGpuColorTexture(e, t = 0) {
      if (e.colorAttachments.length === 0)
        throw new Error("[GpuRenderTargetAdaptor] cannot get gpu color texture from a depth-only render target");
      let texture = e.colorAttachments[t].texture;
      return texture instanceof CanvasSource && texture._gpuContext
        ? texture._gpuContext.getCurrentTexture()
        : this._renderer.texture.getGpuSource(texture);
    }
    getDescriptor(e, t, r, a = 0, s = 0) {
      return this._buildDescriptor(e, t, r, a, s).descriptor;
    }
    _buildDescriptor(e, t, r, a = 0, s = 0) {
      let o = null;
      if (typeof t == "boolean") {
        t = t ? Clear.ALL : Clear.NONE;
      }
      let renderTargetSystem = this._renderTargetSystem;
      let gpuRenderTarget = renderTargetSystem.getGpuRenderTarget(e);
      let f = e.colorAttachments.map((_, u) => {
        let texture = _.texture;
        let m = texture instanceof CanvasSource ? texture._gpuContext : null;
        let v;
        let w;
        let I = false;
        if (m) {
          if (s !== 0)
            throw new Error("[RenderTargetSystem] Rendering to array layers is not supported for canvas targets.");
          let currentTexture = m.getCurrentTexture();
          I = gpuRenderTarget.canvasTextures[u] !== currentTexture;
          gpuRenderTarget.canvasTextures[u] = currentTexture;
          v = currentTexture.createView(_.viewDescriptor);
        } else v = this._renderer.texture.getTextureRenderTargetView(_.texture, a, s, _.viewDescriptor);
        let C = gpuRenderTarget.msaaTextures[u];
        if (C) {
          w = v;
          v = this._renderer.texture.getTextureView(C);
        }
        let W = _.loadOp;
        if (t !== void 0) {
          W = t & Clear.COLOR ? "clear" : "load";
        }
        r ?? (r = renderTargetSystem.defaultClearColor);
        let T = !!C?.transient;
        let k = T && W !== "clear";
        let S = k && !I;
        if (k) {
          W = "clear";
          if (S) {
            (o ?? (o = [])).push(u);
          }
        }
        let V = { view: v, resolveTarget: w, storeOp: T ? "discard" : (_.storeOp ?? "store"), loadOp: W };
        if (texture.dimension === "3d") {
          V.depthSlice = s;
        }
        if (k) {
          V.clearValue = [0, 0, 0, 0];
        } else {
          if (W === "clear") {
            r ?? (r = _.clearValue ?? renderTargetSystem.defaultClearColor);
            V.clearValue = r;
          }
        }
        for (let z in _)
          if (z !== "texture" && z !== "viewDescriptor" && z !== "clearValue" && z !== "loadOp" && z !== "storeOp") {
            V[z] = _[z];
          }
        return V;
      });
      let l;
      if (e.depthStencilAttachment) {
        this._prepareDepthStencil(e, gpuRenderTarget);
        let depthStencilAttachment = e.depthStencilAttachment;
        let u = depthStencilAttachment.texture.format.includes("stencil");
        let p = depthStencilAttachment.texture.format.includes("depth");
        let m = gpuRenderTarget.transient ? "discard" : "store";
        let v = gpuRenderTarget.transient ? "clear" : "load";
        l = {
          view: this._renderer.texture.getTextureRenderTargetView(
            depthStencilAttachment.texture,
            a,
            s,
            depthStencilAttachment.viewDescriptor,
          ),
        };
        let depthReadOnly = depthStencilAttachment.depthReadOnly ?? false;
        let stencilReadOnly = depthStencilAttachment.stencilReadOnly ?? depthReadOnly;
        if (u && !stencilReadOnly) {
          l.stencilLoadOp = t & Clear.STENCIL ? "clear" : (depthStencilAttachment.stencilLoadOp ?? v);
          l.stencilStoreOp = depthStencilAttachment.stencilStoreOp ?? m;
          if (l.stencilLoadOp === "clear") {
            l.stencilClearValue = depthStencilAttachment.stencilClearValue ?? 0;
          }
        } else {
          if (u && stencilReadOnly) {
            l.stencilReadOnly = true;
          }
        }
        if (p && !depthReadOnly) {
          l.depthLoadOp = t & Clear.DEPTH ? "clear" : (depthStencilAttachment.depthLoadOp ?? v);
          l.depthStoreOp = depthStencilAttachment.depthStoreOp ?? m;
          if (l.depthLoadOp === "clear") {
            l.depthClearValue = depthStencilAttachment.depthClearValue ?? 1;
          }
        } else {
          if (p && depthReadOnly) {
            l.depthReadOnly = true;
          }
        }
        for (let C in depthStencilAttachment)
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
            l[C] = depthStencilAttachment[C];
          }
      }
      return { descriptor: { colorAttachments: f, depthStencilAttachment: l, label: e.label }, restore: o };
    }
    clear(e, t = true, r, a, s = 0, o = 0) {
      if (!t) return;
      let { gpu: renderer, encoder: renderer2 } = this._renderer;
      let device = renderer.device;
      if (renderer2.commandEncoder === null) {
        let commandEncoder = device.createCommandEncoder();
        let { descriptor: _, restore: u } = this._buildDescriptor(e, t, r, s, o);
        let p = __name(() => commandEncoder.beginRenderPass(_), "beginPass");
        let m = u ? this._beginRestoredPass(e, u, commandEncoder, p) : p();
        m.setViewport(a.x, a.y, a.width, a.height, 0, 1);
        m.end();
        let v = commandEncoder.finish();
        device.queue.submit([v]);
      } else this.startRenderPass(e, t, r, a, s, o);
    }
    initGpuRenderTarget(e) {
      e.isRoot = true;
      let gpuRenderTarget = new GpuRenderTarget();
      gpuRenderTarget.transient = !!e.colorTexture?.antialias && !!e.colorTexture.transient;
      e.colorAttachments.forEach((r, a) => {
        let texture = r.texture;
        if (texture instanceof CanvasSource) {
          let gpuContext = texture._gpuContext ?? (texture._gpuContext = texture.resource.getContext("webgpu"));
          let d = texture.transparent ? "premultiplied" : "opaque";
          let canvasContextFormat = getCanvasContextFormat(texture.format);
          try {
            gpuContext.configure({
              device: this._renderer.gpu.device,
              usage:
                GPUTextureUsage.TEXTURE_BINDING |
                GPUTextureUsage.COPY_DST |
                GPUTextureUsage.RENDER_ATTACHMENT |
                GPUTextureUsage.COPY_SRC,
              format: canvasContextFormat,
              alphaMode: d,
              ...(canvasContextFormat === "rgba16float" ? { toneMapping: { mode: "extended" } } : {}),
            });
          } catch (error) {
            console.error(error);
          }
          gpuRenderTarget.contexts[a] = gpuContext;
        }
        gpuRenderTarget.msaa = texture.source.antialias;
        if (texture.antialias) {
          let textureSourceRef = new TextureSourceRef({
            width: 0,
            height: 0,
            sampleCount: 4,
            autoGenerateMipmaps: false,
            transient: this._renderer.device.extensions.tileBased || gpuRenderTarget.transient,
            arrayLayerCount: texture.arrayLayerCount,
            format: texture.format,
          });
          gpuRenderTarget.msaaTextures[a] = textureSourceRef;
        }
      });
      if (gpuRenderTarget.msaa) {
        gpuRenderTarget.msaaSamples = 4;
      }
      return gpuRenderTarget;
    }
    _prepareDepthStencil(e, t) {
      let texture = e.depthStencilAttachment?.texture;
      if (!(!texture || !t.msaa)) {
        texture.sampleCount = 4;
        texture.transient = t.transient;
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
      let gpuRenderTarget = this._renderTargetSystem.getGpuRenderTarget(e);
      gpuRenderTarget.width = e.width;
      gpuRenderTarget.height = e.height;
      if (gpuRenderTarget.msaa) {
        e.colorAttachments.forEach((r, a) => {
          let texture = r.texture;
          gpuRenderTarget.msaaTextures[a]?.resize(texture.width, texture.height, texture._resolution);
          gpuRenderTarget.msaaBackTextures[a]?.resize(texture.width, texture.height, texture._resolution);
        });
      }
    }
  };
});
