var GlRenderTargetAdaptor;
var initGlRenderTargetAdaptor = __esm(() => {
  "use strict";

  initRectangle();
  initWarn();
  initCanvasSource();
  initClear();
  initGlRenderTarget();
  GlRenderTargetAdaptor = class {
    static {
      __name(this, "GlRenderTargetAdaptor");
    }
    constructor() {
      this._clearColorCache = [0, 0, 0, 0];
      this._viewPortCache = new Rectangle();
      this._boundFramebuffer = void 0;
    }
    init(e, r) {
      this._renderer = e;
      this._renderTargetSystem = r;
      e.runners.contextChange.add(this);
    }
    contextChange() {
      this._clearColorCache = [0, 0, 0, 0];
      this._viewPortCache = new Rectangle();
      this._boundFramebuffer = void 0;
      let e = this._renderer.gl;
      this._drawBuffersCache = [];
      for (let r = 1; r <= 16; r++)
        this._drawBuffersCache[r] = Array.from({ length: r }, (t, i) => e.COLOR_ATTACHMENT0 + i);
    }
    copyToTexture(e, r, t, i, s) {
      let o = this._renderTargetSystem;
      let d = this._renderer;
      let c = o.getGpuRenderTarget(e);
      let f = d.gl;
      this.finishRenderPass(e);
      f.bindFramebuffer(f.FRAMEBUFFER, c.resolveTargetFramebuffer);
      this._boundFramebuffer = c.resolveTargetFramebuffer;
      d.texture.bind(r, 0);
      f.copyTexSubImage2D(f.TEXTURE_2D, 0, s.x, s.y, t.x, t.y, i.width, i.height);
      return r;
    }
    copyDepthTexture(e, r, t, i, s) {
      let o = this._renderTargetSystem;
      let d = this._renderer.gl;
      this.finishRenderPass(e);
      let c = o.getRenderTarget(r);
      let f = o.getGpuRenderTarget(e);
      let l = o.getGpuRenderTarget(c);
      d.bindFramebuffer(d.READ_FRAMEBUFFER, f.framebuffer);
      d.bindFramebuffer(d.DRAW_FRAMEBUFFER, l.framebuffer);
      this._boundFramebuffer = void 0;
      d.blitFramebuffer(
        t.x,
        t.y,
        t.x + i.width,
        t.y + i.height,
        s.x,
        s.y,
        s.x + i.width,
        s.y + i.height,
        d.DEPTH_BUFFER_BIT,
        d.NEAREST,
      );
    }
    startRenderPass(e, r = true, t, i, s = 0, o = 0) {
      let c = this._renderTargetSystem.getGpuRenderTarget(e);
      if (o !== 0 && this._renderer.context.webGLVersion < 2)
        throw new Error("[RenderTargetSystem] Rendering to array layers requires WebGL2.");
      if (s > 0) {
        if (c.msaa)
          throw new Error("[RenderTargetSystem] Rendering to mip levels is not supported with MSAA render targets.");
        if (this._renderer.context.webGLVersion < 2)
          throw new Error("[RenderTargetSystem] Rendering to mip levels requires WebGL2.");
      }
      e.colorAttachments.forEach((_) => {
        this._renderer.texture.unbind(_.texture);
      });
      let f = this._renderer.gl;
      this.bindFramebuffer(c.framebuffer);
      if (!e.isRoot && e.colorAttachments.length > 0 && (c._attachedMipLevel !== s || c._attachedLayer !== o)) {
        e.colorAttachments.forEach((_, u) => {
          let p = _.texture;
          let m = this._renderer.texture.getGlSource(p);
          if (m.target === f.TEXTURE_2D) {
            if (o !== 0)
              throw new Error("[RenderTargetSystem] layer must be 0 when rendering to 2D textures in WebGL.");
            f.framebufferTexture2D(f.FRAMEBUFFER, f.COLOR_ATTACHMENT0 + u, f.TEXTURE_2D, m.texture, s);
          } else if (m.target === f.TEXTURE_2D_ARRAY || m.target === f.TEXTURE_3D)
            f.framebufferTextureLayer(f.FRAMEBUFFER, f.COLOR_ATTACHMENT0 + u, m.texture, s, o);
          else if (m.target === f.TEXTURE_CUBE_MAP) {
            if (o < 0 || o > 5) throw new Error("[RenderTargetSystem] Cube map layer must be between 0 and 5.");
            f.framebufferTexture2D(
              f.FRAMEBUFFER,
              f.COLOR_ATTACHMENT0 + u,
              f.TEXTURE_CUBE_MAP_POSITIVE_X + o,
              m.texture,
              s,
            );
          } else throw new Error("[RenderTargetSystem] Unsupported texture target for render-to-layer in WebGL.");
        });
        c._attachedMipLevel = s;
        c._attachedLayer = o;
      }
      if (c.framebuffer) {
        if (e.depthStencilAttachment) {
          this._attachDepthStencilTexture(e, s, o);
        } else {
          if (!c.depthStencilRenderBuffer && (e.stencil || e.depth)) {
            this._initStencil(c);
          }
        }
      }
      // patch 023-stencil-clear-firefox
      if (c._ocClearStencil && c.framebuffer) {
        c._ocClearStencil = false;
        let scissor = f.isEnabled(f.SCISSOR_TEST);
        if (scissor) f.disable(f.SCISSOR_TEST);
        f.clear(f.STENCIL_BUFFER_BIT);
        if (scissor) f.enable(f.SCISSOR_TEST);
      }
      // end patch 023-stencil-clear-firefox
      if (e.colorAttachments.length > 1) {
        this._setDrawBuffers(e, f);
      }
      let l = i.y;
      if (e.isRoot) {
        l = e.pixelHeight - i.height - i.y;
      }
      let b = this._viewPortCache;
      if (b.x !== i.x || b.y !== l || b.width !== i.width || b.height !== i.height) {
        b.x = i.x;
        b.y = l;
        b.width = i.width;
        b.height = i.height;
        f.viewport(i.x, l, i.width, i.height);
      }
      this.clear(e, r, t);
    }
    finishRenderPass(e) {
      let t = this._renderTargetSystem.getGpuRenderTarget(e);
      if (!t.msaa || e.colorAttachments.length === 0) return;
      let i = this._renderer.gl;
      i.bindFramebuffer(i.FRAMEBUFFER, t.resolveTargetFramebuffer);
      i.bindFramebuffer(i.READ_FRAMEBUFFER, t.framebuffer);
      i.blitFramebuffer(0, 0, t.width, t.height, 0, 0, t.width, t.height, i.COLOR_BUFFER_BIT, i.NEAREST);
      i.bindFramebuffer(i.FRAMEBUFFER, t.framebuffer);
      this._boundFramebuffer = t.framebuffer;
    }
    initGpuRenderTarget(e) {
      let t = this._renderer.gl;
      let i = new GlRenderTarget();
      i._attachedMipLevel = 0;
      i._attachedLayer = 0;
      let s = e.colorTexture;
      return s instanceof CanvasSource
        ? (this._renderer.context.ensureCanvasSize(s.resource), (i.framebuffer = null), i)
        : ((i.width = e.pixelWidth),
          (i.height = e.pixelHeight),
          e.colorAttachments.length === 0 ? this._initDepth(e, i) : this._initColor(e, i),
          e.depthStencilAttachment && this._attachDepthStencilTexture(e, 0, 0),
          t.bindFramebuffer(t.FRAMEBUFFER, null),
          (this._boundFramebuffer = null),
          i);
    }
    destroyGpuRenderTarget(e) {
      let r = this._renderer.gl;
      if (e.framebuffer) {
        r.deleteFramebuffer(e.framebuffer);
        e.framebuffer = null;
      }
      if (e.resolveTargetFramebuffer) {
        r.deleteFramebuffer(e.resolveTargetFramebuffer);
        e.resolveTargetFramebuffer = null;
      }
      if (e.depthStencilRenderBuffer) {
        r.deleteRenderbuffer(e.depthStencilRenderBuffer);
        e.depthStencilRenderBuffer = null;
      }
      e.msaaRenderBuffer.forEach((t) => {
        r.deleteRenderbuffer(t);
      });
      e.msaaRenderBuffer.length = 0;
    }
    clear(e, r, t, i, s = 0, o = 0) {
      if (!r) return;
      if (o !== 0) throw new Error("[RenderTargetSystem] Clearing array layers is not supported in WebGL renderer.");
      let d = this._renderTargetSystem;
      if (typeof r == "boolean") {
        r = r ? Clear.ALL : Clear.NONE;
      }
      if (e.colorAttachments.length === 0 && ((r &= ~Clear.COLOR), !r)) return;
      let c = this._renderer.gl;
      let f = !!(r & Clear.DEPTH) && !this._renderer.state.depthMaskEnabled;
      if (r & Clear.COLOR) {
        t ?? (t = d.defaultClearColor);
        let l = this._clearColorCache;
        let b = t;
        if (l[0] !== b[0] || l[1] !== b[1] || l[2] !== b[2] || l[3] !== b[3]) {
          l[0] = b[0];
          l[1] = b[1];
          l[2] = b[2];
          l[3] = b[3];
          c.clearColor(b[0], b[1], b[2], b[3]);
        }
      }
      if (f) {
        c.depthMask(true);
      }
      c.clear(r);
      if (f) {
        c.depthMask(false);
      }
    }
    resizeGpuRenderTarget(e) {
      if (e.isRoot) return;
      let r = this._renderTargetSystem.getGpuRenderTarget(e);
      r.width = e.pixelWidth;
      r.height = e.pixelHeight;
      if (e.colorAttachments.length > 0) {
        this._resizeColor(e, r);
      }
      if (r.depthStencilRenderBuffer) {
        this._resizeStencil(r);
      }
      this._boundFramebuffer = void 0;
    }
    _initColor(e, r) {
      let t = this._renderer;
      let i = t.gl;
      let s = i.createFramebuffer();
      r.resolveTargetFramebuffer = s;
      i.bindFramebuffer(i.FRAMEBUFFER, s);
      e.colorAttachments.forEach((d, c) => {
        let f = d.texture;
        if (f.antialias) {
          if (t.context.supports.msaa) {
            r.msaa = true;
          } else {
            warn("[RenderTexture] Antialiasing on textures is not supported in WebGL1");
          }
        }
        t.texture.bindSource(f, 0);
        let l = t.texture.getGlSource(f);
        let b = l.texture;
        if (l.target === i.TEXTURE_2D)
          i.framebufferTexture2D(i.FRAMEBUFFER, i.COLOR_ATTACHMENT0 + c, i.TEXTURE_2D, b, 0);
        else if (l.target === i.TEXTURE_2D_ARRAY || l.target === i.TEXTURE_3D)
          i.framebufferTextureLayer(i.FRAMEBUFFER, i.COLOR_ATTACHMENT0 + c, b, 0, 0);
        else if (l.target === i.TEXTURE_CUBE_MAP)
          i.framebufferTexture2D(i.FRAMEBUFFER, i.COLOR_ATTACHMENT0 + c, i.TEXTURE_CUBE_MAP_POSITIVE_X, b, 0);
        else throw new Error("[RenderTargetSystem] Unsupported texture target for framebuffer attachment.");
      });
      if (r.msaa) {
        let d = i.createFramebuffer();
        r.framebuffer = d;
        i.bindFramebuffer(i.FRAMEBUFFER, d);
        e.colorAttachments.forEach((c, f) => {
          let l = i.createRenderbuffer();
          r.msaaRenderBuffer[f] = l;
        });
      } else r.framebuffer = s;
      this._resizeColor(e, r);
    }
    _initDepth(e, r) {
      let t = this._renderer;
      if (t.context.webGLVersion < 2) throw new Error("[RenderTargetSystem] Depth-only render targets require WebGL2.");
      let i = t.gl;
      let s = i.createFramebuffer();
      r.resolveTargetFramebuffer = s;
      r.framebuffer = s;
      i.bindFramebuffer(i.FRAMEBUFFER, s);
      i.drawBuffers([i.NONE]);
      i.readBuffer(i.NONE);
    }
    _resizeColor(e, r) {
      let t = e.colorAttachments[0].texture;
      r._attachedMipLevel = 0;
      r._attachedLayer = 0;
      e.colorAttachments.forEach((i, s) => {
        if (s !== 0) {
          i.texture.resize(t.width, t.height, t._resolution);
        }
      });
      if (r.msaa) {
        let i = this._renderer;
        let s = i.gl;
        let o = r.framebuffer;
        s.bindFramebuffer(s.FRAMEBUFFER, o);
        e.colorAttachments.forEach((d, c) => {
          let f = d.texture;
          i.texture.bindSource(f, 0);
          let b = i.texture.getGlSource(f).internalFormat;
          let _ = r.msaaRenderBuffer[c];
          s.bindRenderbuffer(s.RENDERBUFFER, _);
          s.renderbufferStorageMultisample(s.RENDERBUFFER, 4, b, f.pixelWidth, f.pixelHeight);
          s.framebufferRenderbuffer(s.FRAMEBUFFER, s.COLOR_ATTACHMENT0 + c, s.RENDERBUFFER, _);
        });
      }
    }
    _attachDepthStencilTexture(e, r, t) {
      let i = this._renderer;
      let s = i.gl;
      let o = e.depthStencilAttachment.texture;
      let d = i.texture.getGlSource(o);
      let c = d.texture;
      let f = o.format;
      let l;
      if (f === "depth24plus-stencil8" || f === "depth32float-stencil8") {
        l = s.DEPTH_STENCIL_ATTACHMENT;
      } else {
        if (f === "stencil8") {
          l = s.STENCIL_ATTACHMENT;
        } else {
          l = s.DEPTH_ATTACHMENT;
        }
      }
      if (d.target === s.TEXTURE_2D) {
        s.framebufferTexture2D(s.FRAMEBUFFER, l, s.TEXTURE_2D, c, r);
      } else {
        if (d.target === s.TEXTURE_2D_ARRAY || d.target === s.TEXTURE_3D) {
          s.framebufferTextureLayer(s.FRAMEBUFFER, l, c, r, t);
        } else {
          if (d.target === s.TEXTURE_CUBE_MAP) {
            s.framebufferTexture2D(s.FRAMEBUFFER, l, s.TEXTURE_CUBE_MAP_POSITIVE_X + t, c, r);
          }
        }
      }
    }
    _initStencil(e) {
      if (e.framebuffer === null) return;
      let r = this._renderer.gl;
      let t = r.createRenderbuffer();
      e.depthStencilRenderBuffer = t;
      r.bindRenderbuffer(r.RENDERBUFFER, t);
      r.framebufferRenderbuffer(r.FRAMEBUFFER, r.DEPTH_STENCIL_ATTACHMENT, r.RENDERBUFFER, t);
      this._resizeStencil(e);
    }
    _resizeStencil(e) {
      let r = this._renderer.gl;
      r.bindRenderbuffer(r.RENDERBUFFER, e.depthStencilRenderBuffer);
      if (e.msaa) {
        r.renderbufferStorageMultisample(r.RENDERBUFFER, 4, r.DEPTH24_STENCIL8, e.width, e.height);
      } else {
        r.renderbufferStorage(
          r.RENDERBUFFER,
          this._renderer.context.webGLVersion === 2 ? r.DEPTH24_STENCIL8 : r.DEPTH_STENCIL,
          e.width,
          e.height,
        );
      }
      // patch 023-stencil-clear-firefox
      e._ocClearStencil = true;
      // end patch 023-stencil-clear-firefox
    }
    prerender(e) {
      if (e.colorAttachments.length === 0) return;
      let r = e.colorAttachments[0].texture.resource;
      if (this._renderer.context.multiView && CanvasSource.test(r)) {
        this._renderer.context.ensureCanvasSize(r);
      }
    }
    postrender(e) {
      if (!this._renderer.context.multiView || e.colorAttachments.length === 0) return;
      let r = e.colorAttachments[0].texture;
      if (CanvasSource.test(r.resource)) {
        let t = this._renderer.context.canvas;
        let i = r;
        i.context2D.drawImage(t, 0, i.pixelHeight - t.height);
      }
    }
    _setDrawBuffers(e, r) {
      let t = e.colorAttachments.length;
      let i = this._drawBuffersCache[t];
      if (this._renderer.context.webGLVersion === 1) {
        let s = this._renderer.context.extensions.drawBuffers;
        if (s) {
          s.drawBuffersWEBGL(i);
        } else {
          warn("[RenderTexture] This WebGL1 context does not support rendering to multiple targets");
        }
      } else r.drawBuffers(i);
    }
    resetState() {
      this._boundFramebuffer = void 0;
      this._viewPortCache = new Rectangle();
      this._clearColorCache = [0, 0, 0, 0];
    }
    bindFramebuffer(e) {
      if (this._boundFramebuffer !== e) {
        this._boundFramebuffer = e;
        this._renderer.gl.bindFramebuffer(this._renderer.gl.FRAMEBUFFER, e);
      }
    }
  };
});
