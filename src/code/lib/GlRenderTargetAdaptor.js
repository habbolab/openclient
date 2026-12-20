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
      let gl = this._renderer.gl;
      this._drawBuffersCache = [];
      for (let i = 1; i <= 16; i++)
        this._drawBuffersCache[i] = Array.from(
          { length: i },
          (element, attachmentIndex) => gl.COLOR_ATTACHMENT0 + attachmentIndex,
        );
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
    copyDepthTexture(sourceRenderTarget, destinationTexture, originSrc, size, originDest) {
      let renderTargetSystem = this._renderTargetSystem;
      let gl = this._renderer.gl;
      this.finishRenderPass(sourceRenderTarget);
      let renderTarget = renderTargetSystem.getRenderTarget(destinationTexture);
      let gpuRenderTarget = renderTargetSystem.getGpuRenderTarget(sourceRenderTarget);
      let destinationGpuRenderTarget = renderTargetSystem.getGpuRenderTarget(renderTarget);
      gl.bindFramebuffer(gl.READ_FRAMEBUFFER, gpuRenderTarget.framebuffer);
      gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, destinationGpuRenderTarget.framebuffer);
      this._boundFramebuffer = void 0;
      gl.blitFramebuffer(
        originSrc.x,
        originSrc.y,
        originSrc.x + size.width,
        originSrc.y + size.height,
        originDest.x,
        originDest.y,
        originDest.x + size.width,
        originDest.y + size.height,
        gl.DEPTH_BUFFER_BIT,
        gl.NEAREST,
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
          this._attachDepthStencilTexture(renderTarget, mipLevel, layer);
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
      if (renderTarget.colorAttachments.length > 1) {
        this._setDrawBuffers(renderTarget, gl);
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
    }
    finishRenderPass(renderTarget) {
      let gpuRenderTarget = this._renderTargetSystem.getGpuRenderTarget(renderTarget);
      if (!gpuRenderTarget.msaa || renderTarget.colorAttachments.length === 0) return;
      let gl = this._renderer.gl;
      gl.bindFramebuffer(gl.FRAMEBUFFER, gpuRenderTarget.resolveTargetFramebuffer);
      gl.bindFramebuffer(gl.READ_FRAMEBUFFER, gpuRenderTarget.framebuffer);
      gl.blitFramebuffer(
        0,
        0,
        gpuRenderTarget.width,
        gpuRenderTarget.height,
        0,
        0,
        gpuRenderTarget.width,
        gpuRenderTarget.height,
        gl.COLOR_BUFFER_BIT,
        gl.NEAREST,
      );
      gl.bindFramebuffer(gl.FRAMEBUFFER, gpuRenderTarget.framebuffer);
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
          renderTarget.depthStencilAttachment && this._attachDepthStencilTexture(renderTarget, 0, 0),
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
      glRenderTarget.msaaRenderBuffer.forEach((renderbuffer) => {
        gl.deleteRenderbuffer(renderbuffer);
      });
      glRenderTarget.msaaRenderBuffer.length = 0;
    }
    clear(renderTarget, clear, clearColor, viewport, mipLevel = 0, layer = 0) {
      if (!clear) return;
      if (layer !== 0)
        throw new Error("[RenderTargetSystem] Clearing array layers is not supported in WebGL renderer.");
      let renderTargetSystem = this._renderTargetSystem;
      if (typeof clear == "boolean") {
        clear = clear ? Clear.ALL : Clear.NONE;
      }
      if (renderTarget.colorAttachments.length === 0 && ((clear &= ~Clear.COLOR), !clear)) return;
      let gl = this._renderer.gl;
      let restoreDepthMask = !!(clear & Clear.DEPTH) && !this._renderer.state.depthMaskEnabled;
      if (clear & Clear.COLOR) {
        clearColor ?? (clearColor = renderTargetSystem.defaultClearColor);
        let clearColorCache = this._clearColorCache;
        let color = clearColor;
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
      if (restoreDepthMask) {
        gl.depthMask(true);
      }
      gl.clear(clear);
      if (restoreDepthMask) {
        gl.depthMask(false);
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
        let framebuffer = gl.createFramebuffer();
        glRenderTarget.framebuffer = framebuffer;
        gl.bindFramebuffer(gl.FRAMEBUFFER, framebuffer);
        renderTarget.colorAttachments.forEach((attachment, index) => {
          let renderbuffer = gl.createRenderbuffer();
          glRenderTarget.msaaRenderBuffer[index] = renderbuffer;
        });
      } else glRenderTarget.framebuffer = framebuffer;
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
        let gl = renderer.gl;
        let framebuffer = glRenderTarget.framebuffer;
        gl.bindFramebuffer(gl.FRAMEBUFFER, framebuffer);
        renderTarget.colorAttachments.forEach((attachment, index) => {
          let texture = attachment.texture;
          renderer.texture.bindSource(texture, 0);
          let internalFormat = renderer.texture.getGlSource(texture).internalFormat;
          let renderbuffer = glRenderTarget.msaaRenderBuffer[index];
          gl.bindRenderbuffer(gl.RENDERBUFFER, renderbuffer);
          gl.renderbufferStorageMultisample(
            gl.RENDERBUFFER,
            4,
            internalFormat,
            texture.pixelWidth,
            texture.pixelHeight,
          );
          gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0 + index, gl.RENDERBUFFER, renderbuffer);
        });
      }
    }
    _attachDepthStencilTexture(renderTarget, mipLevel, layer) {
      let renderer = this._renderer;
      let gl = renderer.gl;
      let texture = renderTarget.depthStencilAttachment.texture;
      let glSource = renderer.texture.getGlSource(texture);
      let glTexture = glSource.texture;
      let format = texture.format;
      let attachmentPoint;
      if (format === "depth24plus-stencil8" || format === "depth32float-stencil8") {
        attachmentPoint = gl.DEPTH_STENCIL_ATTACHMENT;
      } else {
        if (format === "stencil8") {
          attachmentPoint = gl.STENCIL_ATTACHMENT;
        } else {
          attachmentPoint = gl.DEPTH_ATTACHMENT;
        }
      }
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
    _setDrawBuffers(renderTarget, gl) {
      let length = renderTarget.colorAttachments.length;
      let attachmentBuffers = this._drawBuffersCache[length];
      if (this._renderer.context.webGLVersion === 1) {
        let drawBuffers = this._renderer.context.extensions.drawBuffers;
        if (drawBuffers) {
          drawBuffers.drawBuffersWEBGL(attachmentBuffers);
        } else {
          warn("[RenderTexture] This WebGL1 context does not support rendering to multiple targets");
        }
      } else gl.drawBuffers(attachmentBuffers);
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
