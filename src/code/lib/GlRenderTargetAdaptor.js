var GlRenderTargetAdaptor;
var initGlRenderTargetAdaptor = __esm(() => {
  "use strict";

  initRectangle();
  initWarn();
  initCanvasSource();
  initIsIntegerFormat();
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
      this._canvasMultisampled = false;
      this._clearUint = new Uint32Array(4);
      this._clearInt = new Int32Array(4);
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
      let gl = this._renderer.gl;
      this._canvasMultisampled = !!gl.getContextAttributes()?.antialias;
      this._drawBuffersCache = [];
    }
    copyToTexture(sourceRenderTarget, destinationTexture, originSrc, size, originDest) {
      let renderTargetSystem = this._renderTargetSystem;
      let renderer = this._renderer;
      let gpuRenderTarget = renderTargetSystem.getGpuRenderTarget(sourceRenderTarget);
      let gl = renderer.gl;
      this.finishRenderPass(sourceRenderTarget);
      gl.bindFramebuffer(gl.FRAMEBUFFER, gpuRenderTarget.resolveTargetFramebuffer);
      this._boundFramebuffer = gpuRenderTarget.resolveTargetFramebuffer;
      renderer.texture.bind(destinationTexture, 0);
      gl.copyTexSubImage2D(
        gl.TEXTURE_2D,
        0,
        originDest.x,
        originDest.y,
        originSrc.x,
        originSrc.y,
        size.width,
        size.height,
      );
      return destinationTexture;
    }
    copyDepthTexture(sourceRenderTarget, destinationTexture, r, size, originDest) {
      let renderTargetSystem = this._renderTargetSystem;
      let d = this._renderer.gl;
      this.finishRenderPass(sourceRenderTarget);
      let renderTarget = renderTargetSystem.getRenderTarget(destinationTexture);
      let gpuRenderTarget = renderTargetSystem.getGpuRenderTarget(sourceRenderTarget);
      let destinationGpuRenderTarget = renderTargetSystem.getGpuRenderTarget(renderTarget);
      let b = gpuRenderTarget.framebuffer;
      if (
        (gpuRenderTarget.msaa || (sourceRenderTarget.isRoot && this._canvasMultisampled)) &&
        (r.x !== originDest.x || r.y !== originDest.y)
      ) {
        gpuRenderTarget.resolveTargetFramebuffer ?? (gpuRenderTarget.resolveTargetFramebuffer = d.createFramebuffer());
        d.bindFramebuffer(d.FRAMEBUFFER, gpuRenderTarget.resolveTargetFramebuffer);
        this._attachDepthStencilTexture(sourceRenderTarget, 0, 0);
        d.bindFramebuffer(d.READ_FRAMEBUFFER, gpuRenderTarget.framebuffer);
        d.blitFramebuffer(
          r.x,
          r.y,
          r.x + size.width,
          r.y + size.height,
          r.x,
          r.y,
          r.x + size.width,
          r.y + size.height,
          d.DEPTH_BUFFER_BIT,
          d.NEAREST,
        );
        b = gpuRenderTarget.resolveTargetFramebuffer;
      }
      d.bindFramebuffer(d.READ_FRAMEBUFFER, b);
      d.bindFramebuffer(d.DRAW_FRAMEBUFFER, destinationGpuRenderTarget.framebuffer);
      this._boundFramebuffer = void 0;
      d.blitFramebuffer(
        r.x,
        r.y,
        r.x + size.width,
        r.y + size.height,
        originDest.x,
        originDest.y,
        originDest.x + size.width,
        originDest.y + size.height,
        d.DEPTH_BUFFER_BIT,
        d.NEAREST,
      );
    }
    startRenderPass(renderTarget, clear = true, clearColor, viewport, mipLevel = 0, layer = 0) {
      let gpuRenderTarget = this._renderTargetSystem.getGpuRenderTarget(renderTarget);
      if (layer !== 0 && this._renderer.context.webGLVersion < 2)
        throw new Error("[RenderTargetSystem] Rendering to array layers requires WebGL2.");
      if (mipLevel > 0) {
        if (gpuRenderTarget.msaa)
          throw new Error("[RenderTargetSystem] Rendering to mip levels is not supported with MSAA render targets.");
        if (this._renderer.context.webGLVersion < 2)
          throw new Error("[RenderTargetSystem] Rendering to mip levels requires WebGL2.");
      }
      renderTarget.colorAttachments.forEach((attachment) => {
        this._renderer.texture.unbind(attachment.texture);
      });
      let gl = this._renderer.gl;
      this.bindFramebuffer(gpuRenderTarget.framebuffer);
      if (
        !renderTarget.isRoot &&
        renderTarget.colorAttachments.length > 0 &&
        (gpuRenderTarget._attachedMipLevel !== mipLevel || gpuRenderTarget._attachedLayer !== layer)
      ) {
        renderTarget.colorAttachments.forEach((attachment, index) => {
          let texture = attachment.texture;
          let glSource = this._renderer.texture.getGlSource(texture);
          if (glSource.target === gl.TEXTURE_2D) {
            if (layer !== 0)
              throw new Error("[RenderTargetSystem] layer must be 0 when rendering to 2D textures in WebGL.");
            gl.framebufferTexture2D(
              gl.FRAMEBUFFER,
              gl.COLOR_ATTACHMENT0 + index,
              gl.TEXTURE_2D,
              glSource.texture,
              mipLevel,
            );
          } else if (glSource.target === gl.TEXTURE_2D_ARRAY || glSource.target === gl.TEXTURE_3D)
            gl.framebufferTextureLayer(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0 + index, glSource.texture, mipLevel, layer);
          else if (glSource.target === gl.TEXTURE_CUBE_MAP) {
            if (layer < 0 || layer > 5) throw new Error("[RenderTargetSystem] Cube map layer must be between 0 and 5.");
            gl.framebufferTexture2D(
              gl.FRAMEBUFFER,
              gl.COLOR_ATTACHMENT0 + index,
              gl.TEXTURE_CUBE_MAP_POSITIVE_X + layer,
              glSource.texture,
              mipLevel,
            );
          } else throw new Error("[RenderTargetSystem] Unsupported texture target for render-to-layer in WebGL.");
        });
        gpuRenderTarget._attachedMipLevel = mipLevel;
        gpuRenderTarget._attachedLayer = layer;
      }
      if (gpuRenderTarget.framebuffer) {
        if (renderTarget.depthStencilAttachment) {
          if (gpuRenderTarget.msaa) {
            this._attachMsaaDepthStencil(renderTarget, gpuRenderTarget);
          } else {
            this._attachDepthStencilTexture(renderTarget, mipLevel, layer);
          }
        } else {
          if (!gpuRenderTarget.depthStencilRenderBuffer && (renderTarget.stencil || renderTarget.depth)) {
            this._initStencil(gpuRenderTarget);
          }
        }
      }
      // patch 023-stencil-clear-firefox
      if (gpuRenderTarget._ocClearStencil && gpuRenderTarget.framebuffer) {
        gpuRenderTarget._ocClearStencil = false;
        let scissor = gl.isEnabled(gl.SCISSOR_TEST);
        if (scissor) gl.disable(gl.SCISSOR_TEST);
        gl.clear(gl.STENCIL_BUFFER_BIT);
        if (scissor) gl.enable(gl.SCISSOR_TEST);
      }
      // end patch 023-stencil-clear-firefox
      let length = renderTarget.colorAttachments.length;
      if (length > 1 && gpuRenderTarget._drawBuffersMask === -1) {
        this._setDrawBuffers(renderTarget, (1 << length) - 1);
      }
      let viewportY = viewport.y;
      if (renderTarget.isRoot) {
        viewportY = renderTarget.pixelHeight - viewport.height - viewport.y;
      }
      let viewPortCache = this._viewPortCache;
      if (
        viewPortCache.x !== viewport.x ||
        viewPortCache.y !== viewportY ||
        viewPortCache.width !== viewport.width ||
        viewPortCache.height !== viewport.height
      ) {
        viewPortCache.x = viewport.x;
        viewPortCache.y = viewportY;
        viewPortCache.width = viewport.width;
        viewPortCache.height = viewport.height;
        gl.viewport(viewport.x, viewportY, viewport.width, viewport.height);
      }
      this.clear(renderTarget, clear, clearColor);
      let activeProgram = this._renderer.shader._activeProgram;
      if (length > 1 && activeProgram) {
        this.setFragmentOutputs(activeProgram, renderTarget);
      }
    }
    setFragmentOutputs(e, t = this._renderTargetSystem.renderTarget) {
      let length = t?.colorAttachments.length ?? 0;
      if (length < 2 || this._renderer.context.webGLVersion === 1) return;
      let a = (1 << length) - 1;
      this._setDrawBuffers(t, (e.fragmentOutputMask ?? a) & a);
    }
    _setDrawBuffers(e, t) {
      if (e.colorAttachments.length < 2) return;
      let gpuRenderTarget = this._renderTargetSystem.getGpuRenderTarget(e);
      if (gpuRenderTarget.framebuffer !== this._boundFramebuffer || gpuRenderTarget._drawBuffersMask === t) return;
      gpuRenderTarget._drawBuffersMask = t;
      let a = this._getDrawBuffers(t);
      if (this._renderer.context.webGLVersion === 1) {
        let drawBuffers = this._renderer.context.extensions.drawBuffers;
        if (drawBuffers) {
          drawBuffers.drawBuffersWEBGL(a);
        } else {
          warn("[RenderTexture] This WebGL1 context does not support rendering to multiple targets");
        }
      } else this._renderer.gl.drawBuffers(a);
    }
    _getDrawBuffers(e) {
      let t = this._drawBuffersCache[e];
      if (!t) {
        let r = this._renderer.gl;
        t = this._drawBuffersCache[e] = [];
        for (let a = 0; e >> a > 0; a++) t[a] = e & (1 << a) ? r.COLOR_ATTACHMENT0 + a : r.NONE;
        if (t.length === 0) {
          t[0] = r.NONE;
        }
      }
      return t;
    }
    finishRenderPass(renderTarget) {
      let gpuRenderTarget = this._renderTargetSystem.getGpuRenderTarget(renderTarget);
      if (!gpuRenderTarget.msaa || renderTarget.colorAttachments.length === 0) return;
      let a = this._renderer.gl;
      a.bindFramebuffer(a.FRAMEBUFFER, gpuRenderTarget.resolveTargetFramebuffer);
      a.bindFramebuffer(a.READ_FRAMEBUFFER, gpuRenderTarget.framebuffer);
      let length = renderTarget.colorAttachments.length;
      if (length === 1)
        a.blitFramebuffer(
          0,
          0,
          gpuRenderTarget.width,
          gpuRenderTarget.height,
          0,
          0,
          gpuRenderTarget.width,
          gpuRenderTarget.height,
          a.COLOR_BUFFER_BIT,
          a.NEAREST,
        );
      else {
        for (let i = 0; i < length; i++) {
          a.readBuffer(a.COLOR_ATTACHMENT0 + i);
          a.drawBuffers(this._getDrawBuffers(1 << i));
          a.blitFramebuffer(
            0,
            0,
            gpuRenderTarget.width,
            gpuRenderTarget.height,
            0,
            0,
            gpuRenderTarget.width,
            gpuRenderTarget.height,
            a.COLOR_BUFFER_BIT,
            a.NEAREST,
          );
        }
        a.readBuffer(a.COLOR_ATTACHMENT0);
        a.drawBuffers(this._getDrawBuffers(1));
      }
      a.bindFramebuffer(a.FRAMEBUFFER, gpuRenderTarget.framebuffer);
      this._boundFramebuffer = gpuRenderTarget.framebuffer;
    }
    initGpuRenderTarget(renderTarget) {
      let gl = this._renderer.gl;
      let glRenderTarget = new GlRenderTarget();
      glRenderTarget._attachedMipLevel = 0;
      glRenderTarget._attachedLayer = 0;
      let colorTexture = renderTarget.colorTexture;
      return colorTexture instanceof CanvasSource
        ? (this._renderer.context.ensureCanvasSize(colorTexture.resource),
          (glRenderTarget.framebuffer = null),
          glRenderTarget)
        : ((glRenderTarget.width = renderTarget.pixelWidth),
          (glRenderTarget.height = renderTarget.pixelHeight),
          renderTarget.colorAttachments.length === 0
            ? this._initDepth(renderTarget, glRenderTarget)
            : this._initColor(renderTarget, glRenderTarget),
          renderTarget.depthStencilAttachment &&
            !glRenderTarget.msaa &&
            this._attachDepthStencilTexture(renderTarget, 0, 0),
          gl.bindFramebuffer(gl.FRAMEBUFFER, null),
          (this._boundFramebuffer = null),
          glRenderTarget);
    }
    destroyGpuRenderTarget(glRenderTarget) {
      let gl = this._renderer.gl;
      if (glRenderTarget.framebuffer) {
        gl.deleteFramebuffer(glRenderTarget.framebuffer);
        glRenderTarget.framebuffer = null;
      }
      if (glRenderTarget.resolveTargetFramebuffer) {
        gl.deleteFramebuffer(glRenderTarget.resolveTargetFramebuffer);
        glRenderTarget.resolveTargetFramebuffer = null;
      }
      if (glRenderTarget.depthStencilRenderBuffer) {
        gl.deleteRenderbuffer(glRenderTarget.depthStencilRenderBuffer);
        glRenderTarget.depthStencilRenderBuffer = null;
      }
    }
    clear(e, clear, r, viewport, mipLevel = 0, layer = 0) {
      if (layer !== 0)
        throw new Error("[RenderTargetSystem] Clearing array layers is not supported in WebGL renderer.");
      if (typeof clear == "boolean") {
        clear = clear ? Clear.ALL : Clear.NONE;
      }
      let colorAttachments = e.colorAttachments;
      let c = 0;
      if (clear & Clear.COLOR)
        for (let i = 0; i < colorAttachments.length; i++)
          if (colorAttachments[i].loadOp !== "load") {
            c |= 1 << i;
          }
      if (!c) {
        clear &= ~Clear.COLOR;
      }
      if (!clear) return;
      let gl = this._renderer.gl;
      let l = !!(clear & Clear.DEPTH) && !this._renderer.state.depthMaskEnabled;
      if (l) {
        gl.depthMask(true);
      }
      if (clear & Clear.COLOR) {
        let gpuRenderTarget = this._renderTargetSystem.getGpuRenderTarget(e);
        if (
          this._renderer.context.webGLVersion === 2 &&
          (colorAttachments.length > 1 || isIntegerFormat(colorAttachments[0].texture.format)) &&
          gpuRenderTarget.framebuffer === this._boundFramebuffer
        ) {
          let drawBuffersMask = gpuRenderTarget._drawBuffersMask;
          this._setDrawBuffers(e, (1 << colorAttachments.length) - 1);
          this._clearEachAttachment(e, c, r);
          if (drawBuffersMask !== -1) {
            this._setDrawBuffers(e, drawBuffersMask);
          }
          clear &= ~Clear.COLOR;
        } else {
          let color = colorAttachments[0].clearValue ?? r ?? this._renderTargetSystem.defaultClearColor;
          let clearColorCache = this._clearColorCache;
          if (
            clearColorCache[0] !== color[0] ||
            clearColorCache[1] !== color[1] ||
            clearColorCache[2] !== color[2] ||
            clearColorCache[3] !== color[3]
          ) {
            clearColorCache[0] = color[0];
            clearColorCache[1] = color[1];
            clearColorCache[2] = color[2];
            clearColorCache[3] = color[3];
            gl.clearColor(color[0], color[1], color[2], color[3]);
          }
        }
      }
      if (clear) {
        gl.clear(clear);
      }
      if (l) {
        gl.depthMask(false);
      }
    }
    _clearEachAttachment(e, t, r) {
      let a = this._renderer.gl;
      let colorAttachments = e.colorAttachments;
      let o = r ?? this._renderTargetSystem.defaultClearColor;
      for (let i = 0; i < colorAttachments.length; i++) {
        if (!(t & (1 << i))) continue;
        let format = colorAttachments[i].texture.format;
        let clearValue = colorAttachments[i].clearValue ?? o;
        if (format.endsWith("uint")) {
          this._clearUint.set(clearValue);
          a.clearBufferuiv(a.COLOR, i, this._clearUint);
        } else {
          if (format.endsWith("sint")) {
            this._clearInt.set(clearValue);
            a.clearBufferiv(a.COLOR, i, this._clearInt);
          } else {
            a.clearBufferfv(a.COLOR, i, clearValue);
          }
        }
      }
    }
    resizeGpuRenderTarget(renderTarget) {
      if (renderTarget.isRoot) return;
      let gpuRenderTarget = this._renderTargetSystem.getGpuRenderTarget(renderTarget);
      gpuRenderTarget.width = renderTarget.pixelWidth;
      gpuRenderTarget.height = renderTarget.pixelHeight;
      if (renderTarget.colorAttachments.length > 0) {
        this._resizeColor(renderTarget, gpuRenderTarget);
      }
      if (gpuRenderTarget.depthStencilRenderBuffer) {
        this._resizeStencil(gpuRenderTarget);
      }
      this._boundFramebuffer = void 0;
    }
    _initColor(renderTarget, glRenderTarget) {
      let renderer = this._renderer;
      let gl = renderer.gl;
      let framebuffer = gl.createFramebuffer();
      glRenderTarget.resolveTargetFramebuffer = framebuffer;
      gl.bindFramebuffer(gl.FRAMEBUFFER, framebuffer);
      renderTarget.colorAttachments.forEach((attachment, index) => {
        let texture = attachment.texture;
        if (texture.antialias) {
          if (renderer.context.supports.msaa) {
            glRenderTarget.msaa = true;
          } else {
            warn("[RenderTexture] Antialiasing on textures is not supported in WebGL1");
          }
        }
        renderer.texture.bindSource(texture, 0);
        let glSource = renderer.texture.getGlSource(texture);
        let glTexture = glSource.texture;
        if (glSource.target === gl.TEXTURE_2D)
          gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0 + index, gl.TEXTURE_2D, glTexture, 0);
        else if (glSource.target === gl.TEXTURE_2D_ARRAY || glSource.target === gl.TEXTURE_3D)
          gl.framebufferTextureLayer(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0 + index, glTexture, 0, 0);
        else if (glSource.target === gl.TEXTURE_CUBE_MAP)
          gl.framebufferTexture2D(
            gl.FRAMEBUFFER,
            gl.COLOR_ATTACHMENT0 + index,
            gl.TEXTURE_CUBE_MAP_POSITIVE_X,
            glTexture,
            0,
          );
        else throw new Error("[RenderTargetSystem] Unsupported texture target for framebuffer attachment.");
      });
      if (glRenderTarget.msaa) {
        glRenderTarget.framebuffer = gl.createFramebuffer();
      } else {
        glRenderTarget.framebuffer = framebuffer;
      }
      this._resizeColor(renderTarget, glRenderTarget);
    }
    _initDepth(renderTarget, glRenderTarget) {
      let renderer = this._renderer;
      if (renderer.context.webGLVersion < 2)
        throw new Error("[RenderTargetSystem] Depth-only render targets require WebGL2.");
      let gl = renderer.gl;
      let framebuffer = gl.createFramebuffer();
      glRenderTarget.resolveTargetFramebuffer = framebuffer;
      glRenderTarget.framebuffer = framebuffer;
      gl.bindFramebuffer(gl.FRAMEBUFFER, framebuffer);
      gl.drawBuffers([gl.NONE]);
      gl.readBuffer(gl.NONE);
    }
    _resizeColor(renderTarget, glRenderTarget) {
      let texture = renderTarget.colorAttachments[0].texture;
      glRenderTarget._attachedMipLevel = 0;
      glRenderTarget._attachedLayer = 0;
      renderTarget.colorAttachments.forEach((attachment, index) => {
        if (index !== 0) {
          attachment.texture.resize(texture.width, texture.height, texture._resolution);
        }
      });
      if (glRenderTarget.msaa) {
        let renderer = this._renderer;
        let n = renderer.gl;
        n.bindFramebuffer(n.FRAMEBUFFER, glRenderTarget.framebuffer);
        renderTarget.colorAttachments.forEach((attachment, index) => {
          n.framebufferRenderbuffer(
            n.FRAMEBUFFER,
            n.COLOR_ATTACHMENT0 + index,
            n.RENDERBUFFER,
            renderer.texture.getMsaaRenderBuffer(attachment.texture),
          );
        });
      }
    }
    _attachMsaaDepthStencil(e, t) {
      let gl = this._renderer.gl;
      let texture = this._renderer.texture;
      let texture2 = e.depthStencilAttachment.texture;
      let depthStencilRenderBuffer = t.depthStencilRenderBuffer;
      if (depthStencilRenderBuffer) {
        let glSource = texture.getGlSource(texture2);
        if (!glSource.msaaRenderBuffer && glSource.internalFormat === gl.DEPTH24_STENCIL8) {
          glSource.msaaRenderBuffer = depthStencilRenderBuffer;
          glSource.msaaWidth = t.width;
          glSource.msaaHeight = t.height;
          t._attachedDepthStencilRenderBuffer = depthStencilRenderBuffer;
        } else {
          gl.deleteRenderbuffer(depthStencilRenderBuffer);
        }
        t.depthStencilRenderBuffer = null;
      }
      let msaaRenderBuffer = texture.getMsaaRenderBuffer(texture2);
      if (t._attachedDepthStencilRenderBuffer !== msaaRenderBuffer) {
        t._attachedDepthStencilRenderBuffer = msaaRenderBuffer;
        gl.framebufferRenderbuffer(
          gl.FRAMEBUFFER,
          this._getDepthStencilAttachmentPoint(e),
          gl.RENDERBUFFER,
          msaaRenderBuffer,
        );
      }
    }
    _attachDepthStencilTexture(renderTarget, mipLevel, layer) {
      let renderer = this._renderer;
      let gl = renderer.gl;
      let texture = renderTarget.depthStencilAttachment.texture;
      let glSource = renderer.texture.getGlSource(texture);
      let glTexture = glSource.texture;
      let attachmentPoint = this._getDepthStencilAttachmentPoint(renderTarget);
      if (glSource.target === gl.TEXTURE_2D) {
        gl.framebufferTexture2D(gl.FRAMEBUFFER, attachmentPoint, gl.TEXTURE_2D, glTexture, mipLevel);
      } else {
        if (glSource.target === gl.TEXTURE_2D_ARRAY || glSource.target === gl.TEXTURE_3D) {
          gl.framebufferTextureLayer(gl.FRAMEBUFFER, attachmentPoint, glTexture, mipLevel, layer);
        } else {
          if (glSource.target === gl.TEXTURE_CUBE_MAP) {
            gl.framebufferTexture2D(
              gl.FRAMEBUFFER,
              attachmentPoint,
              gl.TEXTURE_CUBE_MAP_POSITIVE_X + layer,
              glTexture,
              mipLevel,
            );
          }
        }
      }
    }
    _getDepthStencilAttachmentPoint(e) {
      let t = this._renderer.gl;
      let format = e.depthStencilAttachment.texture.format;
      return format === "depth24plus-stencil8" || format === "depth32float-stencil8"
        ? t.DEPTH_STENCIL_ATTACHMENT
        : format === "stencil8"
          ? t.STENCIL_ATTACHMENT
          : t.DEPTH_ATTACHMENT;
    }
    _initStencil(glRenderTarget) {
      if (glRenderTarget.framebuffer === null) return;
      let gl = this._renderer.gl;
      let renderbuffer = gl.createRenderbuffer();
      glRenderTarget.depthStencilRenderBuffer = renderbuffer;
      gl.bindRenderbuffer(gl.RENDERBUFFER, renderbuffer);
      gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_STENCIL_ATTACHMENT, gl.RENDERBUFFER, renderbuffer);
      this._resizeStencil(glRenderTarget);
    }
    _resizeStencil(glRenderTarget) {
      let gl = this._renderer.gl;
      gl.bindRenderbuffer(gl.RENDERBUFFER, glRenderTarget.depthStencilRenderBuffer);
      if (glRenderTarget.msaa) {
        gl.renderbufferStorageMultisample(
          gl.RENDERBUFFER,
          4,
          gl.DEPTH24_STENCIL8,
          glRenderTarget.width,
          glRenderTarget.height,
        );
      } else {
        gl.renderbufferStorage(
          gl.RENDERBUFFER,
          this._renderer.context.webGLVersion === 2 ? gl.DEPTH24_STENCIL8 : gl.DEPTH_STENCIL,
          glRenderTarget.width,
          glRenderTarget.height,
        );
      }
      // patch 023-stencil-clear-firefox
      glRenderTarget._ocClearStencil = true;
      // end patch 023-stencil-clear-firefox
    }
    prerender(renderTarget) {
      if (renderTarget.colorAttachments.length === 0) return;
      let resource = renderTarget.colorAttachments[0].texture.resource;
      if (this._renderer.context.multiView && CanvasSource.test(resource)) {
        this._renderer.context.ensureCanvasSize(resource);
      }
    }
    postrender(renderTarget) {
      if (!this._renderer.context.multiView || renderTarget.colorAttachments.length === 0) return;
      let texture = renderTarget.colorAttachments[0].texture;
      if (CanvasSource.test(texture.resource)) {
        let canvas = this._renderer.context.canvas;
        let canvasSource = texture;
        canvasSource.context2D.drawImage(canvas, 0, canvasSource.pixelHeight - canvas.height);
      }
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
