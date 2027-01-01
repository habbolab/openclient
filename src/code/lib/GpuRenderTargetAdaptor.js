function getCanvasContextFormat(format) {
  if (validCanvasContextFormats[format]) return format;
  let preferredCanvasFormat = DOMAdapter.get().getNavigator().gpu.getPreferredCanvasFormat();
  warn(
    `[WebGPU] CanvasSource format '${format}' is not a valid GPUCanvasContext format. Falling back to '${preferredCanvasFormat}'. Allowed formats are: bgra8unorm, rgba8unorm, rgba16float.`,
  );
  return preferredCanvasFormat;
}
var validCanvasContextFormats;
var GpuRenderTargetAdaptor;
var initGpuRenderTargetAdaptor = __esm(() => {
  "use strict";

  initDOMAdapter();
  initWarn();
  initClear();
  initCanvasSource();
  InitGpuMsaaTexture();
  GpuDepthCopyModule();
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
      this._depthCopy = null;
    }
    destroy() {
      this._msaaRestore = null;
      this._depthCopy = null;
    }
    copyToTexture(renderTarget, texture, origin, size, destinationOrigin) {
      let renderer = this._renderer;
      this.finishRenderPass();
      let gpuTexture = this._getGpuColorTexture(renderTarget);
      let gpuSource = renderer.texture.getGpuSource(texture.source);
      renderer.encoder.commandEncoder.copyTextureToTexture(
        { texture: gpuTexture, origin },
        { texture: gpuSource, origin: destinationOrigin },
        size,
      );
      return texture;
    }
    copyDepthTexture(renderTarget, targetTexture, originSrc, size, originDest) {
      let renderer = this._renderer;
      this.finishRenderPass();
      let texture = renderTarget.depthStencilAttachment.texture;
      let source = targetTexture.source;
      let gpuSource = renderer.texture.getGpuSource(texture);
      let gpuSource2 = renderer.texture.getGpuSource(source);
      let needsDepthCopy =
        gpuSource.sampleCount > 1 ||
        originSrc.x !== 0 ||
        originSrc.y !== 0 ||
        originDest.x !== 0 ||
        originDest.y !== 0 ||
        size.width !== gpuSource.width ||
        size.height !== gpuSource.height ||
        size.width !== gpuSource2.width ||
        size.height !== gpuSource2.height;
      if (needsDepthCopy) {
        if (texture.transient) {
          warn(
            "[RenderTargetSystem] copyDepthTexture: the source target is transient, so its multisampled depth is discarded at the end of each pass and there is nothing to copy",
          );
          return;
        }
        if (!texture.format.includes("depth") || !source.format.includes("depth")) {
          warn(
            `[RenderTargetSystem] copyDepthTexture: copying from an antialiased target or a region copies depth only, so both textures need a depth aspect (got '${texture.format}' to '${source.format}')`,
          );
          return;
        }
      }
      let ownsEncoder = renderer.encoder.commandEncoder === null;
      let commandEncoder = ownsEncoder ? renderer.gpu.device.createCommandEncoder() : renderer.encoder.commandEncoder;
      if (needsDepthCopy) {
        this._depthCopy ?? (this._depthCopy = new GpuDepthCopy(renderer));
        this._depthCopy.copy(commandEncoder, texture, source, originSrc, size, originDest);
      } else {
        commandEncoder.copyTextureToTexture({ texture: gpuSource }, { texture: gpuSource2 }, size);
      }
      if (ownsEncoder) {
        renderer.gpu.device.queue.submit([commandEncoder.finish()]);
      }
    }
    startRenderPass(renderTarget, clear = true, clearColor, viewport, mipLevel = 0, layer = 0) {
      let gpuRenderTarget = this._renderTargetSystem.getGpuRenderTarget(renderTarget);
      if (layer !== 0 && gpuRenderTarget.msaa)
        throw new Error("[RenderTargetSystem] Rendering to array layers is not supported with MSAA render targets.");
      if (mipLevel > 0 && gpuRenderTarget.msaa)
        throw new Error("[RenderTargetSystem] Rendering to mip levels is not supported with MSAA render targets.");
      let clearMode = clear;
      if (typeof clear == "boolean") {
        clearMode = clear ? Clear.ALL : Clear.NONE;
      }
      if ((renderTarget.stencil || renderTarget.depth) && !renderTarget.depthStencilAttachment) {
        renderTarget.ensureDepthStencilTexture();
      }
      let hasDepthStencil = !!renderTarget.depthStencilAttachment;
      let activePass = this._activePass;
      let isSamePass =
        activePass !== null &&
        activePass.renderTarget === renderTarget &&
        activePass.mipLevel === mipLevel &&
        activePass.layer === layer &&
        activePass.depthStencil === hasDepthStencil &&
        this._renderer.encoder.renderPassEncoder !== null &&
        clearMode === Clear.NONE;
      this._renderer.pipeline.setRenderTarget(renderTarget);
      if (isSamePass) {
        this._renderer.encoder.setViewport(viewport);
        return;
      }
      let { descriptor, restore: restoreIndices } = this._buildDescriptor(
        renderTarget,
        clearMode,
        clearColor,
        mipLevel,
        layer,
      );
      gpuRenderTarget.descriptor = descriptor;
      let encoder = this._renderer.encoder;
      if (restoreIndices) {
        encoder.endRenderPass();
        this._beginRestoredPass(renderTarget, restoreIndices, encoder.commandEncoder, () =>
          encoder.beginRenderPass(gpuRenderTarget),
        );
      } else {
        encoder.beginRenderPass(gpuRenderTarget);
      }
      encoder.setViewport(viewport);
      this._activePass = { renderTarget, mipLevel, layer, depthStencil: hasDepthStencil };
    }
    finishRenderPass() {
      this._renderer.encoder.endRenderPass();
      this._activePass = null;
    }
    _beginRestoredPass(renderTarget, restoreIndices, commandEncoder, beginPass) {
      let msaaRestore = this._msaaRestore ?? (this._msaaRestore = new GpuMsaaRestore(this._renderer));
      for (let colorIndex of restoreIndices)
        msaaRestore.copy(commandEncoder, renderTarget, colorIndex, this._getGpuColorTexture(renderTarget, colorIndex));
      let renderPass = beginPass();
      for (let colorIndex of restoreIndices) msaaRestore.draw(renderPass, renderTarget, colorIndex);
      return renderPass;
    }
    _getGpuColorTexture(renderTarget, colorIndex = 0) {
      if (renderTarget.colorAttachments.length === 0)
        throw new Error("[GpuRenderTargetAdaptor] cannot get gpu color texture from a depth-only render target");
      let texture = renderTarget.colorAttachments[colorIndex].texture;
      return texture instanceof CanvasSource && texture._gpuContext
        ? texture._gpuContext.getCurrentTexture()
        : this._renderer.texture.getGpuSource(texture);
    }
    getDescriptor(renderTarget, clear, clearColor, mipLevel = 0, layer = 0) {
      return this._buildDescriptor(renderTarget, clear, clearColor, mipLevel, layer).descriptor;
    }
    _buildDescriptor(renderTarget, clear, clearColor, mipLevel = 0, layer = 0) {
      let restoreIndices = null;
      if (typeof clear == "boolean") {
        clear = clear ? Clear.ALL : Clear.NONE;
      }
      let renderTargetSystem = this._renderTargetSystem;
      let gpuRenderTarget = renderTargetSystem.getGpuRenderTarget(renderTarget);
      let colorAttachments = renderTarget.colorAttachments.map((colorAttachment, index) => {
        var msaaTextures;
        let texture = colorAttachment.texture;
        let gpuContext = texture instanceof CanvasSource ? texture._gpuContext : null;
        let view;
        let resolveTarget;
        let canvasChanged = false;
        if (gpuContext) {
          if (layer !== 0)
            throw new Error("[RenderTargetSystem] Rendering to array layers is not supported for canvas targets.");
          let currentTexture = gpuContext.getCurrentTexture();
          canvasChanged = gpuRenderTarget.canvasTextures[index] !== currentTexture;
          gpuRenderTarget.canvasTextures[index] = currentTexture;
          view = currentTexture.createView(colorAttachment.viewDescriptor);
        } else
          view = this._renderer.texture.getTextureRenderTargetView(
            colorAttachment.texture,
            mipLevel,
            layer,
            colorAttachment.viewDescriptor,
          );
        let msaaTexture = null;
        if (texture.antialias) {
          msaaTexture = gpuContext
            ? ((msaaTextures = gpuRenderTarget.canvasMsaaTextures)[index] ??
              (msaaTextures[index] = new GpuMsaaTexture(this._renderer, texture)))
            : this._renderer.texture.getMsaaTexture(texture);
          resolveTarget = view;
          view = msaaTexture.view;
        }
        let loadOp = (clear & Clear.COLOR) !== 0 && colorAttachment.loadOp !== "load" ? "clear" : "load";
        let isTransient = !!msaaTexture?.transient;
        let mustClear = isTransient && loadOp !== "clear";
        let mustRestore = mustClear && !canvasChanged;
        if (mustClear) {
          loadOp = "clear";
          if (mustRestore) {
            (restoreIndices ?? (restoreIndices = [])).push(index);
          }
        }
        let attachment = {
          view,
          resolveTarget,
          storeOp: isTransient ? "discard" : (colorAttachment.storeOp ?? "store"),
          loadOp,
        };
        if (texture.dimension === "3d") {
          attachment.depthSlice = layer;
        }
        if (mustClear) {
          attachment.clearValue = [0, 0, 0, 0];
        } else {
          if (loadOp === "clear") {
            attachment.clearValue = colorAttachment.clearValue ?? clearColor ?? renderTargetSystem.defaultClearColor;
          }
        }
        for (let key in colorAttachment)
          if (
            key !== "texture" &&
            key !== "viewDescriptor" &&
            key !== "clearValue" &&
            key !== "loadOp" &&
            key !== "storeOp"
          ) {
            attachment[key] = colorAttachment[key];
          }
        return attachment;
      });
      let depthStencilDescriptor;
      if (renderTarget.depthStencilAttachment) {
        this._prepareDepthStencil(renderTarget, gpuRenderTarget);
        let depthStencilAttachment = renderTarget.depthStencilAttachment;
        let hasStencil = depthStencilAttachment.texture.format.includes("stencil");
        let hasDepth = depthStencilAttachment.texture.format.includes("depth");
        let defaultStoreOp = gpuRenderTarget.transient ? "discard" : "store";
        let defaultLoadOp = gpuRenderTarget.transient ? "clear" : "load";
        depthStencilDescriptor = {
          view: this._renderer.texture.getTextureRenderTargetView(
            depthStencilAttachment.texture,
            mipLevel,
            depthStencilAttachment.texture.depthOrArrayLayers > 1 ? layer : 0,
            depthStencilAttachment.viewDescriptor,
          ),
        };
        let depthReadOnly = depthStencilAttachment.depthReadOnly ?? false;
        let stencilReadOnly = depthStencilAttachment.stencilReadOnly ?? depthReadOnly;
        if (hasStencil && !stencilReadOnly) {
          depthStencilDescriptor.stencilLoadOp =
            clear & Clear.STENCIL ? "clear" : (depthStencilAttachment.stencilLoadOp ?? defaultLoadOp);
          depthStencilDescriptor.stencilStoreOp = depthStencilAttachment.stencilStoreOp ?? defaultStoreOp;
          if (depthStencilDescriptor.stencilLoadOp === "clear") {
            depthStencilDescriptor.stencilClearValue = depthStencilAttachment.stencilClearValue ?? 0;
          }
        } else {
          if (hasStencil && stencilReadOnly) {
            depthStencilDescriptor.stencilReadOnly = true;
          }
        }
        if (hasDepth && !depthReadOnly) {
          depthStencilDescriptor.depthLoadOp =
            clear & Clear.DEPTH ? "clear" : (depthStencilAttachment.depthLoadOp ?? defaultLoadOp);
          depthStencilDescriptor.depthStoreOp = depthStencilAttachment.depthStoreOp ?? defaultStoreOp;
          if (depthStencilDescriptor.depthLoadOp === "clear") {
            depthStencilDescriptor.depthClearValue = depthStencilAttachment.depthClearValue ?? 1;
          }
        } else {
          if (hasDepth && depthReadOnly) {
            depthStencilDescriptor.depthReadOnly = true;
          }
        }
        for (let key in depthStencilAttachment)
          if (
            key !== "texture" &&
            key !== "viewDescriptor" &&
            key !== "stencilLoadOp" &&
            key !== "stencilStoreOp" &&
            key !== "stencilClearValue" &&
            key !== "stencilReadOnly" &&
            key !== "depthLoadOp" &&
            key !== "depthStoreOp" &&
            key !== "depthClearValue" &&
            key !== "depthReadOnly"
          ) {
            depthStencilDescriptor[key] = depthStencilAttachment[key];
          }
      }
      return {
        descriptor: { colorAttachments, depthStencilAttachment: depthStencilDescriptor, label: renderTarget.label },
        restore: restoreIndices,
      };
    }
    clear(renderTarget, clear = true, clearColor, viewport, mipLevel = 0, layer = 0) {
      if (!clear) return;
      let { gpu: renderer, encoder } = this._renderer;
      let device = renderer.device;
      if (encoder.commandEncoder === null) {
        let commandEncoder = device.createCommandEncoder();
        let { descriptor, restore: restoreIndices } = this._buildDescriptor(
          renderTarget,
          clear,
          clearColor,
          mipLevel,
          layer,
        );
        let beginPass = __name(() => commandEncoder.beginRenderPass(descriptor), "beginPass");
        let renderPass = restoreIndices
          ? this._beginRestoredPass(renderTarget, restoreIndices, commandEncoder, beginPass)
          : beginPass();
        renderPass.setViewport(viewport.x, viewport.y, viewport.width, viewport.height, 0, 1);
        renderPass.end();
        let commandBuffer = commandEncoder.finish();
        device.queue.submit([commandBuffer]);
      } else this.startRenderPass(renderTarget, clear, clearColor, viewport, mipLevel, layer);
    }
    initGpuRenderTarget(renderTarget) {
      renderTarget.isRoot = true;
      let gpuRenderTarget = new GpuRenderTarget();
      gpuRenderTarget.transient = !!renderTarget.colorTexture?.antialias && !!renderTarget.colorTexture.transient;
      renderTarget.colorAttachments.forEach((colorAttachment, index) => {
        let texture = colorAttachment.texture;
        if (texture instanceof CanvasSource) {
          let gpuContext = texture._gpuContext ?? (texture._gpuContext = texture.resource.getContext("webgpu"));
          let alphaMode = texture.transparent ? "premultiplied" : "opaque";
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
              alphaMode,
              ...(canvasContextFormat === "rgba16float" ? { toneMapping: { mode: "extended" } } : {}),
            });
          } catch (error) {
            console.error(error);
          }
          gpuRenderTarget.contexts[index] = gpuContext;
        }
        if (!gpuRenderTarget.msaa) {
          gpuRenderTarget.msaa = texture.source.antialias;
        }
      });
      if (gpuRenderTarget.msaa) {
        gpuRenderTarget.msaaSamples = 4;
      }
      return gpuRenderTarget;
    }
    _prepareDepthStencil(renderTarget, gpuRenderTarget) {
      let texture = renderTarget.depthStencilAttachment?.texture;
      if (!(!texture || !gpuRenderTarget.msaa)) {
        texture.sampleCount = 4;
        texture.transient = gpuRenderTarget.transient;
      }
    }
    destroyGpuRenderTarget(gpuRenderTarget) {
      gpuRenderTarget.contexts.forEach((context) => {
        context.unconfigure();
      });
      gpuRenderTarget.canvasMsaaTextures.forEach((msaaTexture) => {
        msaaTexture.destroy();
      });
      gpuRenderTarget.msaaBackTextures.forEach((msaaBackTexture) => {
        msaaBackTexture?.destroy();
      });
      gpuRenderTarget.canvasMsaaTextures.length = 0;
      gpuRenderTarget.msaaBackTextures.length = 0;
      gpuRenderTarget.contexts.length = 0;
    }
    ensureDepthStencilTexture(renderTarget) {
      this._prepareDepthStencil(renderTarget, this._renderTargetSystem.getGpuRenderTarget(renderTarget));
    }
    resizeGpuRenderTarget(renderTarget) {
      let gpuRenderTarget = this._renderTargetSystem.getGpuRenderTarget(renderTarget);
      gpuRenderTarget.width = renderTarget.width;
      gpuRenderTarget.height = renderTarget.height;
      if (gpuRenderTarget.msaa) {
        renderTarget.colorAttachments.forEach((colorAttachment, index) => {
          let texture = colorAttachment.texture;
          if (texture instanceof CanvasSource && texture.antialias) {
            gpuRenderTarget.canvasMsaaTextures[index]?.destroy();
            gpuRenderTarget.canvasMsaaTextures[index] = null;
          }
          gpuRenderTarget.msaaBackTextures[index]?.resize(texture.width, texture.height, texture._resolution);
        });
      }
    }
  };
});
