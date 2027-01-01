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
  initIsIntegerFormat();
  initIsRenderingToScreen();
  initRenderTarget();
  RenderTargetSystem = class {
    static {
      __name(this, "RenderTargetSystem");
    }
    constructor(renderer) {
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
      this._renderer = renderer;
      renderer.gc.addCollection(this, "_gpuRenderTargetHash", "hash");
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
    renderStart(options) {
      this._renderTargetStack.length = 0;
      this.push(options);
      this.rootViewPort.copyFrom(this.viewport);
      this.rootRenderTarget = this.renderTarget;
      this.renderingToScreen = isRenderingToScreen(this.rootRenderTarget);
      this.adaptor.prerender?.(this.rootRenderTarget);
    }
    postrender() {
      this.adaptor.postrender?.(this.rootRenderTarget);
    }
    bind(targetOrOptions, clear = true, clearColor, frame, mipLevel = 0, layer = 0, flipY) {
      let options;
      if ("target" in targetOrOptions) {
        options = targetOrOptions;
      } else {
        deprecation(
          "8.20.0",
          "RenderTargetSystem.bind: positional arguments are deprecated, please use an options object instead: bind({ target, clear, clearColor, frame, mipLevel, layer, flipY })",
        );
        options = { target: targetOrOptions, clear, clearColor, frame, mipLevel, layer, flipY };
      }
      let target = options.target;
      clear = options.clear ?? true;
      clearColor = options.clearColor;
      mipLevel = (options.mipLevel ?? 0) | 0;
      layer = (options.layer ?? 0) | 0;
      flipY = options.flipY;
      frame = options.frame;
      let renderTarget = this.getRenderTarget(target);
      let targetChanged = this.renderTarget !== renderTarget || !!this._bindState.flipY != !!flipY;
      let gpuRenderTarget = this.getGpuRenderTarget(renderTarget);
      if (renderTarget.pixelWidth !== gpuRenderTarget.width || renderTarget.pixelHeight !== gpuRenderTarget.height) {
        this.adaptor.resizeGpuRenderTarget(renderTarget);
        gpuRenderTarget.width = renderTarget.pixelWidth;
        gpuRenderTarget.height = renderTarget.pixelHeight;
      }
      let texture = renderTarget.colorAttachments[0]?.texture || renderTarget.depthStencilAttachment?.texture;
      let viewport = this.viewport;
      let layerCount = texture.dimension === "3d" ? Math.max(texture.depth >> mipLevel, 1) : texture.depthOrArrayLayers;
      if (layer < 0 || layer >= layerCount)
        throw new Error(`[RenderTargetSystem] layer ${layer} is out of bounds (layer count=${layerCount}).`);
      let mipWidth = Math.max(texture.pixelWidth >> mipLevel, 1);
      let mipHeight = Math.max(texture.pixelHeight >> mipLevel, 1);
      if (!frame && target instanceof Texture) {
        frame = target.frame;
      }
      if (frame) {
        let resolution = texture._resolution;
        let mipScale = 1 << Math.max(mipLevel, 0);
        let frameX = (frame.x * resolution + 0.5) | 0;
        let frameY = (frame.y * resolution + 0.5) | 0;
        let frameWidth = (frame.width * resolution + 0.5) | 0;
        let frameHeight = (frame.height * resolution + 0.5) | 0;
        let viewportX = Math.floor(frameX / mipScale);
        let viewportY = Math.floor(frameY / mipScale);
        let viewportWidth = Math.ceil(frameWidth / mipScale);
        let viewportHeight = Math.ceil(frameHeight / mipScale);
        if (viewportX < 0) {
          viewportWidth += viewportX;
          viewportX = 0;
        }
        if (viewportY < 0) {
          viewportHeight += viewportY;
          viewportY = 0;
        }
        viewportX = Math.min(viewportX, mipWidth - 1);
        viewportY = Math.min(viewportY, mipHeight - 1);
        viewportWidth = Math.min(viewportWidth, mipWidth - viewportX);
        viewportHeight = Math.min(viewportHeight, mipHeight - viewportY);
        viewportWidth = Math.max(viewportWidth, 1);
        viewportHeight = Math.max(viewportHeight, 1);
        viewport.x = viewportX;
        viewport.y = viewportY;
        viewport.width = viewportWidth;
        viewport.height = viewportHeight;
      } else {
        viewport.x = 0;
        viewport.y = 0;
        viewport.width = mipWidth;
        viewport.height = mipHeight;
      }
      renderTarget.flipY = flipY;
      calculateProjection(
        this.projectionMatrix,
        0,
        0,
        viewport.width / texture.resolution,
        viewport.height / texture.resolution,
        !renderTarget.isRoot != !!renderTarget.flipY,
      );
      this.adaptor.startRenderPass(renderTarget, clear, clearColor, viewport, mipLevel, layer);
      this.renderTarget = renderTarget;
      let bindState = this._bindState;
      bindState.target = target;
      bindState.frame = options.frame ? this._bindFrame.copyFrom(options.frame) : void 0;
      bindState.mipLevel = mipLevel;
      bindState.layer = layer;
      bindState.flipY = flipY;
      if (targetChanged) {
        this.onRenderTargetChange.emit(renderTarget);
      }
      return renderTarget;
    }
    getBindState(state) {
      if (!this.renderTarget)
        throw new Error("[RenderTargetSystem] getBindState is only valid while a render surface is bound");
      let bindState = this._bindState;
      state ?? (state = {});
      state.target = bindState.target;
      state.clear = Clear.NONE;
      state.clearColor = void 0;
      if (bindState.frame) {
        if (state.frame) {
          state.frame.copyFrom(bindState.frame);
        } else {
          state.frame = bindState.frame.clone();
        }
      } else {
        state.frame = void 0;
      }
      state.mipLevel = bindState.mipLevel;
      state.layer = bindState.layer;
      state.flipY = !!bindState.flipY;
      return state;
    }
    isFrontFaceInverted(renderTarget, flipY) {
      if (!renderTarget) {
        renderTarget = this.renderTarget;
        if (!renderTarget) return false;
        flipY = renderTarget.flipY;
      }
      return !!flipY != (this._renderer.type === RendererType.WEBGL && !renderTarget.isRoot);
    }
    get frontFaceInverted() {
      deprecation(v8_21_0, "RenderTargetSystem.frontFaceInverted is deprecated, use isFrontFaceInverted() instead");
      return this.isFrontFaceInverted();
    }
    clear(target, clear = Clear.ALL, clearColor, mipLevel = this.mipLevel, layer = this.layer) {
      if (clear) {
        if (target) {
          target = this.getRenderTarget(target);
        }
        this.adaptor.clear(target || this.renderTarget, clear, clearColor, this.viewport, mipLevel, layer);
      }
    }
    contextChange() {
      this._gpuRenderTargetHash = Object.create(null);
    }
    push(targetOrOptions, clear = Clear.ALL, clearColor, frame, mipLevel = 0, layer = 0, flipY) {
      let options;
      if ("target" in targetOrOptions) {
        options = targetOrOptions;
      } else {
        deprecation(
          "8.20.0",
          "RenderTargetSystem.push: positional arguments are deprecated, please use an options object instead: push({ target, clear, clearColor, frame, mipLevel, layer, flipY })",
        );
        options = { target: targetOrOptions, clear, clearColor, frame, mipLevel, layer, flipY };
      }
      let renderTarget = this.bind(options);
      this._renderTargetStack.push({
        target: options.target,
        clear: false,
        clearColor: void 0,
        frame: options.frame ? options.frame.clone() : void 0,
        mipLevel: options.mipLevel,
        layer: options.layer,
        flipY: options.flipY,
      });
      return renderTarget;
    }
    pop() {
      this._renderTargetStack.pop();
      let binding = this._renderTargetStack[this._renderTargetStack.length - 1];
      if (!binding) throw new Error("[RenderTargetSystem] pop: no previous binding to restore (unbalanced pop)");
      return this.bind(binding);
    }
    getRenderTarget(surface) {
      if (surface.isTexture) {
        surface = surface.source;
      }
      return this._renderSurfaceToRenderTargetHash.get(surface) ?? this._initRenderTarget(surface);
    }
    copyToTexture(source, destination, originSrc, size, originDest) {
      let renderTarget = this.getRenderTarget(source);
      if (originSrc.x < 0) {
        size.width += originSrc.x;
        originDest.x -= originSrc.x;
        originSrc.x = 0;
      }
      if (originSrc.y < 0) {
        size.height += originSrc.y;
        originDest.y -= originSrc.y;
        originSrc.y = 0;
      }
      let { pixelWidth, pixelHeight } = renderTarget;
      size.width = Math.min(size.width, pixelWidth - originSrc.x);
      size.height = Math.min(size.height, pixelHeight - originSrc.y);
      return this.adaptor.copyToTexture(renderTarget, destination, originSrc, size, originDest);
    }
    copyDepthTexture(source, destination, originSrc, size, originDest = { x: 0, y: 0 }) {
      let renderTarget = this.getRenderTarget(source);
      if (!renderTarget.depthStencilAttachment) {
        warn("[RenderTargetSystem] copyDepthTexture: the source render target has no depth attachment to copy from");
        return;
      }
      let destinationSource = destination.source;
      if (!destinationSource.format.includes("depth") && !destinationSource.format.includes("stencil")) {
        warn(
          `[RenderTargetSystem] copyDepthTexture: the destination texture must have a depth/stencil format (got '${destinationSource.format}')`,
        );
        return;
      }
      let srcX = originSrc.x;
      let srcY = originSrc.y;
      let destX = originDest.x;
      let destY = originDest.y;
      let width = size.width;
      let height = size.height;
      if (srcX < 0) {
        width += srcX;
        destX -= srcX;
        srcX = 0;
      }
      if (srcY < 0) {
        height += srcY;
        destY -= srcY;
        srcY = 0;
      }
      width = Math.min(width, renderTarget.pixelWidth - srcX);
      height = Math.min(height, renderTarget.pixelHeight - srcY);
      width = Math.min(width, destinationSource.pixelWidth - destX);
      height = Math.min(height, destinationSource.pixelHeight - destY);
      !(width <= 0 || height <= 0) &&
        this.adaptor.copyDepthTexture(
          renderTarget,
          destination,
          { x: srcX, y: srcY },
          { width, height },
          { x: destX, y: destY },
        );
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
      this._renderSurfaceToRenderTargetHash.forEach((renderTarget, surface) => {
        if (renderTarget !== surface) {
          this._releaseRenderTarget(surface, renderTarget);
        } else {
          renderTarget.off("destroy", this._onRenderTargetDestroy, this);
        }
      });
      this._renderSurfaceToRenderTargetHash.clear();
      for (let gpuRenderTarget of Object.values(this._gpuRenderTargetHash))
        if (gpuRenderTarget) {
          this.adaptor.destroyGpuRenderTarget(gpuRenderTarget);
        }
      this._gpuRenderTargetHash = Object.create(null);
    }
    _initRenderTarget(surface) {
      let renderTarget = null;
      if (CanvasSource.test(surface)) {
        surface = getCanvasTexture(surface).source;
      }
      if (surface instanceof RenderTargetExport) {
        renderTarget = surface;
        surface.once("destroy", this._onRenderTargetDestroy, this);
      } else if (surface instanceof TextureSourceRef) {
        let format = surface.format;
        renderTarget =
          format.includes("depth") || format.includes("stencil")
            ? new RenderTargetExport({ colorTextures: 0, depthStencilTexture: surface })
            : new RenderTargetExport({ colorTextures: [surface] });
        if (surface.source instanceof CanvasSource) {
          renderTarget.isRoot = true;
        }
        surface.once("destroy", this._onRenderSurfaceDestroy, this);
      }
      this._renderSurfaceToRenderTargetHash.set(surface, renderTarget);
      return renderTarget;
    }
    _onRenderSurfaceDestroy(surface) {
      let renderTarget = this._renderSurfaceToRenderTargetHash.get(surface);
      if (renderTarget) {
        this._releaseRenderTarget(surface, renderTarget);
      }
    }
    _onRenderTargetDestroy(renderTarget) {
      this._renderSurfaceToRenderTargetHash.delete(renderTarget);
      this._releaseGpuRenderTarget(renderTarget);
    }
    _releaseRenderTarget(surface, renderTarget) {
      renderTarget.destroy();
      this._renderSurfaceToRenderTargetHash.delete(surface);
      surface.off("destroy", this._onRenderSurfaceDestroy, this);
      this._releaseGpuRenderTarget(renderTarget);
    }
    _releaseGpuRenderTarget(renderTarget) {
      let gpuRenderTarget = this._gpuRenderTargetHash[renderTarget.uid];
      if (gpuRenderTarget) {
        this._gpuRenderTargetHash[renderTarget.uid] = null;
        this.adaptor.destroyGpuRenderTarget(gpuRenderTarget);
      }
    }
    getGpuRenderTarget(renderTarget) {
      return (
        this._gpuRenderTargetHash[renderTarget.uid] ||
        (this._gpuRenderTargetHash[renderTarget.uid] = this._initGpuRenderTarget(renderTarget))
      );
    }
    _initGpuRenderTarget(renderTarget) {
      let colorAttachments = renderTarget.colorAttachments;
      if (colorAttachments.some((attachment) => attachment.texture.antialias)) {
        let index = colorAttachments.findIndex((attachment) => isIntegerFormat(attachment.texture.format));
        if (index !== -1)
          throw new Error(
            `[RenderTargetSystem] color attachment ${index} is ${colorAttachments[index].texture.format}, an integer format, and integer formats can't be antialiased. Create the render target's textures without antialias.`,
          );
      }
      return this.adaptor.initGpuRenderTarget(renderTarget);
    }
    resetState() {
      this.renderTarget = null;
      this._bindState.target = null;
    }
  };
});
