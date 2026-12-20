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
    init(renderer, renderTargetSystem) {
      this._renderer = renderer;
      this._renderTargetSystem = renderTargetSystem;
      renderer.runners.contextChange.add(this);
    }
    contextChange() {
      this._clearColorCache = [0, 0, 0, 0];
      this._viewPortCache = new Rectangle();
      this._boundFramebuffer = void 0;
      let e = this._renderer.gl;
      this._drawBuffersCache = [];
      for (let i = 1; i <= 16; i++)
        this._drawBuffersCache[i] = Array.from({ length: i }, (t, i) => e.COLOR_ATTACHMENT0 + i);
    }
    copyToTexture(e, r, t, i, s) {
      let renderTargetSystem = this._renderTargetSystem;
      let renderer = this._renderer;
      let gpuRenderTarget = renderTargetSystem.getGpuRenderTarget(e);
      let f = renderer.gl;
      this.finishRenderPass(e);
      f.bindFramebuffer(f.FRAMEBUFFER, gpuRenderTarget.resolveTargetFramebuffer);
      this._boundFramebuffer = gpuRenderTarget.resolveTargetFramebuffer;
      renderer.texture.bind(r, 0);
      f.copyTexSubImage2D(f.TEXTURE_2D, 0, s.x, s.y, t.x, t.y, i.width, i.height);
      return r;
    }
    copyDepthTexture(e, r, t, i, s) {
      let renderTargetSystem = this._renderTargetSystem;
      let d = this._renderer.gl;
      this.finishRenderPass(e);
      let renderTarget = renderTargetSystem.getRenderTarget(r);
      let gpuRenderTarget = renderTargetSystem.getGpuRenderTarget(e);
      let gpuRenderTarget2 = renderTargetSystem.getGpuRenderTarget(renderTarget);
      d.bindFramebuffer(d.READ_FRAMEBUFFER, gpuRenderTarget.framebuffer);
      d.bindFramebuffer(d.DRAW_FRAMEBUFFER, gpuRenderTarget2.framebuffer);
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
      let gpuRenderTarget = this._renderTargetSystem.getGpuRenderTarget(e);
      if (o !== 0 && this._renderer.context.webGLVersion < 2)
        throw new Error("[RenderTargetSystem] Rendering to array layers requires WebGL2.");
      if (s > 0) {
        if (gpuRenderTarget.msaa)
          throw new Error("[RenderTargetSystem] Rendering to mip levels is not supported with MSAA render targets.");
        if (this._renderer.context.webGLVersion < 2)
          throw new Error("[RenderTargetSystem] Rendering to mip levels requires WebGL2.");
      }
      e.colorAttachments.forEach((_) => {
        this._renderer.texture.unbind(_.texture);
      });
      let f = this._renderer.gl;
      this.bindFramebuffer(gpuRenderTarget.framebuffer);
      if (
        !e.isRoot &&
        e.colorAttachments.length > 0 &&
        (gpuRenderTarget._attachedMipLevel !== s || gpuRenderTarget._attachedLayer !== o)
      ) {
        e.colorAttachments.forEach((_, u) => {
          let texture = _.texture;
          let glSource = this._renderer.texture.getGlSource(texture);
          if (glSource.target === f.TEXTURE_2D) {
            if (o !== 0)
              throw new Error("[RenderTargetSystem] layer must be 0 when rendering to 2D textures in WebGL.");
            f.framebufferTexture2D(f.FRAMEBUFFER, f.COLOR_ATTACHMENT0 + u, f.TEXTURE_2D, glSource.texture, s);
          } else if (glSource.target === f.TEXTURE_2D_ARRAY || glSource.target === f.TEXTURE_3D)
            f.framebufferTextureLayer(f.FRAMEBUFFER, f.COLOR_ATTACHMENT0 + u, glSource.texture, s, o);
          else if (glSource.target === f.TEXTURE_CUBE_MAP) {
            if (o < 0 || o > 5) throw new Error("[RenderTargetSystem] Cube map layer must be between 0 and 5.");
            f.framebufferTexture2D(
              f.FRAMEBUFFER,
              f.COLOR_ATTACHMENT0 + u,
              f.TEXTURE_CUBE_MAP_POSITIVE_X + o,
              glSource.texture,
              s,
            );
          } else throw new Error("[RenderTargetSystem] Unsupported texture target for render-to-layer in WebGL.");
        });
        gpuRenderTarget._attachedMipLevel = s;
        gpuRenderTarget._attachedLayer = o;
      }
      if (gpuRenderTarget.framebuffer) {
        if (e.depthStencilAttachment) {
          this._attachDepthStencilTexture(e, s, o);
        } else {
          if (!gpuRenderTarget.depthStencilRenderBuffer && (e.stencil || e.depth)) {
            this._initStencil(gpuRenderTarget);
          }
        }
      }
      // patch 023-stencil-clear-firefox
      if (gpuRenderTarget._ocClearStencil && gpuRenderTarget.framebuffer) {
        gpuRenderTarget._ocClearStencil = false;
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
      let viewPortCache = this._viewPortCache;
      if (
        viewPortCache.x !== i.x ||
        viewPortCache.y !== l ||
        viewPortCache.width !== i.width ||
        viewPortCache.height !== i.height
      ) {
        viewPortCache.x = i.x;
        viewPortCache.y = l;
        viewPortCache.width = i.width;
        viewPortCache.height = i.height;
        f.viewport(i.x, l, i.width, i.height);
      }
      this.clear(e, r, t);
    }
    finishRenderPass(e) {
      let gpuRenderTarget = this._renderTargetSystem.getGpuRenderTarget(e);
      if (!gpuRenderTarget.msaa || e.colorAttachments.length === 0) return;
      let i = this._renderer.gl;
      i.bindFramebuffer(i.FRAMEBUFFER, gpuRenderTarget.resolveTargetFramebuffer);
      i.bindFramebuffer(i.READ_FRAMEBUFFER, gpuRenderTarget.framebuffer);
      i.blitFramebuffer(
        0,
        0,
        gpuRenderTarget.width,
        gpuRenderTarget.height,
        0,
        0,
        gpuRenderTarget.width,
        gpuRenderTarget.height,
        i.COLOR_BUFFER_BIT,
        i.NEAREST,
      );
      i.bindFramebuffer(i.FRAMEBUFFER, gpuRenderTarget.framebuffer);
      this._boundFramebuffer = gpuRenderTarget.framebuffer;
    }
    initGpuRenderTarget(e) {
      let t = this._renderer.gl;
      let glRenderTarget = new GlRenderTarget();
      glRenderTarget._attachedMipLevel = 0;
      glRenderTarget._attachedLayer = 0;
      let colorTexture = e.colorTexture;
      return colorTexture instanceof CanvasSource
        ? (this._renderer.context.ensureCanvasSize(colorTexture.resource),
          (glRenderTarget.framebuffer = null),
          glRenderTarget)
        : ((glRenderTarget.width = e.pixelWidth),
          (glRenderTarget.height = e.pixelHeight),
          e.colorAttachments.length === 0 ? this._initDepth(e, glRenderTarget) : this._initColor(e, glRenderTarget),
          e.depthStencilAttachment && this._attachDepthStencilTexture(e, 0, 0),
          t.bindFramebuffer(t.FRAMEBUFFER, null),
          (this._boundFramebuffer = null),
          glRenderTarget);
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
      let renderTargetSystem = this._renderTargetSystem;
      if (typeof r == "boolean") {
        r = r ? Clear.ALL : Clear.NONE;
      }
      if (e.colorAttachments.length === 0 && ((r &= ~Clear.COLOR), !r)) return;
      let c = this._renderer.gl;
      let f = !!(r & Clear.DEPTH) && !this._renderer.state.depthMaskEnabled;
      if (r & Clear.COLOR) {
        t ?? (t = renderTargetSystem.defaultClearColor);
        let clearColorCache = this._clearColorCache;
        let b = t;
        if (
          clearColorCache[0] !== b[0] ||
          clearColorCache[1] !== b[1] ||
          clearColorCache[2] !== b[2] ||
          clearColorCache[3] !== b[3]
        ) {
          clearColorCache[0] = b[0];
          clearColorCache[1] = b[1];
          clearColorCache[2] = b[2];
          clearColorCache[3] = b[3];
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
      let gpuRenderTarget = this._renderTargetSystem.getGpuRenderTarget(e);
      gpuRenderTarget.width = e.pixelWidth;
      gpuRenderTarget.height = e.pixelHeight;
      if (e.colorAttachments.length > 0) {
        this._resizeColor(e, gpuRenderTarget);
      }
      if (gpuRenderTarget.depthStencilRenderBuffer) {
        this._resizeStencil(gpuRenderTarget);
      }
      this._boundFramebuffer = void 0;
    }
    _initColor(e, r) {
      let renderer = this._renderer;
      let i = renderer.gl;
      let framebuffer = i.createFramebuffer();
      r.resolveTargetFramebuffer = framebuffer;
      i.bindFramebuffer(i.FRAMEBUFFER, framebuffer);
      e.colorAttachments.forEach((d, c) => {
        let texture = d.texture;
        if (texture.antialias) {
          if (renderer.context.supports.msaa) {
            r.msaa = true;
          } else {
            warn("[RenderTexture] Antialiasing on textures is not supported in WebGL1");
          }
        }
        renderer.texture.bindSource(texture, 0);
        let glSource = renderer.texture.getGlSource(texture);
        let texture2 = glSource.texture;
        if (glSource.target === i.TEXTURE_2D)
          i.framebufferTexture2D(i.FRAMEBUFFER, i.COLOR_ATTACHMENT0 + c, i.TEXTURE_2D, texture2, 0);
        else if (glSource.target === i.TEXTURE_2D_ARRAY || glSource.target === i.TEXTURE_3D)
          i.framebufferTextureLayer(i.FRAMEBUFFER, i.COLOR_ATTACHMENT0 + c, texture2, 0, 0);
        else if (glSource.target === i.TEXTURE_CUBE_MAP)
          i.framebufferTexture2D(i.FRAMEBUFFER, i.COLOR_ATTACHMENT0 + c, i.TEXTURE_CUBE_MAP_POSITIVE_X, texture2, 0);
        else throw new Error("[RenderTargetSystem] Unsupported texture target for framebuffer attachment.");
      });
      if (r.msaa) {
        let framebuffer = i.createFramebuffer();
        r.framebuffer = framebuffer;
        i.bindFramebuffer(i.FRAMEBUFFER, framebuffer);
        e.colorAttachments.forEach((c, f) => {
          let renderbuffer = i.createRenderbuffer();
          r.msaaRenderBuffer[f] = renderbuffer;
        });
      } else r.framebuffer = framebuffer;
      this._resizeColor(e, r);
    }
    _initDepth(e, r) {
      let renderer = this._renderer;
      if (renderer.context.webGLVersion < 2)
        throw new Error("[RenderTargetSystem] Depth-only render targets require WebGL2.");
      let i = renderer.gl;
      let framebuffer = i.createFramebuffer();
      r.resolveTargetFramebuffer = framebuffer;
      r.framebuffer = framebuffer;
      i.bindFramebuffer(i.FRAMEBUFFER, framebuffer);
      i.drawBuffers([i.NONE]);
      i.readBuffer(i.NONE);
    }
    _resizeColor(e, r) {
      let texture = e.colorAttachments[0].texture;
      r._attachedMipLevel = 0;
      r._attachedLayer = 0;
      e.colorAttachments.forEach((i, s) => {
        if (s !== 0) {
          i.texture.resize(texture.width, texture.height, texture._resolution);
        }
      });
      if (r.msaa) {
        let renderer = this._renderer;
        let s = renderer.gl;
        let framebuffer = r.framebuffer;
        s.bindFramebuffer(s.FRAMEBUFFER, framebuffer);
        e.colorAttachments.forEach((d, c) => {
          let texture = d.texture;
          renderer.texture.bindSource(texture, 0);
          let internalFormat = renderer.texture.getGlSource(texture).internalFormat;
          let _ = r.msaaRenderBuffer[c];
          s.bindRenderbuffer(s.RENDERBUFFER, _);
          s.renderbufferStorageMultisample(s.RENDERBUFFER, 4, internalFormat, texture.pixelWidth, texture.pixelHeight);
          s.framebufferRenderbuffer(s.FRAMEBUFFER, s.COLOR_ATTACHMENT0 + c, s.RENDERBUFFER, _);
        });
      }
    }
    _attachDepthStencilTexture(e, r, t) {
      let renderer = this._renderer;
      let s = renderer.gl;
      let texture = e.depthStencilAttachment.texture;
      let glSource = renderer.texture.getGlSource(texture);
      let texture2 = glSource.texture;
      let format = texture.format;
      let l;
      if (format === "depth24plus-stencil8" || format === "depth32float-stencil8") {
        l = s.DEPTH_STENCIL_ATTACHMENT;
      } else {
        if (format === "stencil8") {
          l = s.STENCIL_ATTACHMENT;
        } else {
          l = s.DEPTH_ATTACHMENT;
        }
      }
      if (glSource.target === s.TEXTURE_2D) {
        s.framebufferTexture2D(s.FRAMEBUFFER, l, s.TEXTURE_2D, texture2, r);
      } else {
        if (glSource.target === s.TEXTURE_2D_ARRAY || glSource.target === s.TEXTURE_3D) {
          s.framebufferTextureLayer(s.FRAMEBUFFER, l, texture2, r, t);
        } else {
          if (glSource.target === s.TEXTURE_CUBE_MAP) {
            s.framebufferTexture2D(s.FRAMEBUFFER, l, s.TEXTURE_CUBE_MAP_POSITIVE_X + t, texture2, r);
          }
        }
      }
    }
    _initStencil(e) {
      if (e.framebuffer === null) return;
      let r = this._renderer.gl;
      let renderbuffer = r.createRenderbuffer();
      e.depthStencilRenderBuffer = renderbuffer;
      r.bindRenderbuffer(r.RENDERBUFFER, renderbuffer);
      r.framebufferRenderbuffer(r.FRAMEBUFFER, r.DEPTH_STENCIL_ATTACHMENT, r.RENDERBUFFER, renderbuffer);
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
      let resource = e.colorAttachments[0].texture.resource;
      if (this._renderer.context.multiView && CanvasSource.test(resource)) {
        this._renderer.context.ensureCanvasSize(resource);
      }
    }
    postrender(e) {
      if (!this._renderer.context.multiView || e.colorAttachments.length === 0) return;
      let texture = e.colorAttachments[0].texture;
      if (CanvasSource.test(texture.resource)) {
        let canvas = this._renderer.context.canvas;
        let i = texture;
        i.context2D.drawImage(canvas, 0, i.pixelHeight - canvas.height);
      }
    }
    _setDrawBuffers(e, r) {
      let length = e.colorAttachments.length;
      let i = this._drawBuffersCache[length];
      if (this._renderer.context.webGLVersion === 1) {
        let drawBuffers = this._renderer.context.extensions.drawBuffers;
        if (drawBuffers) {
          drawBuffers.drawBuffersWEBGL(i);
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
    bindFramebuffer(boundFramebuffer) {
      if (this._boundFramebuffer !== boundFramebuffer) {
        this._boundFramebuffer = boundFramebuffer;
        this._renderer.gl.bindFramebuffer(this._renderer.gl.FRAMEBUFFER, boundFramebuffer);
      }
    }
  };
});
