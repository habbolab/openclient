function srgbViewFormat(format) {
  return srgbViewFormatRegex.test(format) ? [`${format}-srgb`] : void 0;
}
function getViewDescriptorKey(descriptor) {
  return `${descriptor.format || ""}.${descriptor.dimension || ""}.${descriptor.aspect || ""}.${descriptor.baseMipLevel || 0}.${descriptor.mipLevelCount || ""}.${descriptor.baseArrayLayer || 0}.${descriptor.arrayLayerCount || ""}`;
}
var GPUTextureGpuData;
var srgbViewFormatRegex;
var GpuTextureSystem;
var GpuTextureSystemRef;
var initGpuTextureSystem = __esm(() => {
  "use strict";

  initDOMAdapter();
  initExtensions();
  initGCManagedHash();
  initUniformGroup();
  initCanvasPool();
  initGpuRenderTargetAdaptor();
  initBindGroup();
  InitGpuMsaaTexture();
  initGpuUploadBufferImageResource();
  initGpuUploadCompressedTextureResource();
  initGpuUploadCubeTextureResource();
  initGpuUploadImageResource();
  initGpuUploadVideoResource();
  initGpu3dMipmapGenerator();
  initGpuMipmapGenerator();
  GPUTextureGpuData = class {
    static {
      __name(this, "GPUTextureGpuData");
    }
    constructor(gpuTexture) {
      this.textureView = null;
      this.textureViews = Object.create(null);
      this.msaa = null;
      this.gpuTexture = gpuTexture;
    }
    destroy() {
      this.gpuTexture.destroy();
      this.msaa?.destroy();
      this.textureView = null;
      this.textureViews = null;
      this.gpuTexture = null;
      this.msaa = null;
    }
  };
  srgbViewFormatRegex = /^(rgba8|bgra8|bc[1237]-rgba-|etc2-rgb8|etc2-rgb8a1|etc2-rgba8|astc-\d+x\d+-)unorm$/;
  __name(srgbViewFormat, "srgbViewFormat");
  __name(getViewDescriptorKey, "getViewDescriptorKey");
  GpuTextureSystem = class GpuTextureSystem {
    static {
      __name(this, "_GpuTextureSystem");
    }
    constructor(renderer) {
      this._gpuSamplers = Object.create(null);
      this._bindGroupHash = Object.create(null);
      this._renderer = renderer;
      renderer.gc.addCollection(this, "_bindGroupHash", "hash");
      this._managedTextures = new GCManagedHash({
        renderer,
        type: "resource",
        onUnload: this.onSourceUnload.bind(this),
        name: "gpuTextureSource",
      });
      let uploads = {
        image: gpuUploadImageResource,
        buffer: gpuUploadBufferImageResource,
        video: gpuUploadVideoResource,
        compressed: gpuUploadCompressedTextureResource,
        ...GpuTextureSystem.uploadExtensions,
      };
      this._uploads = { ...uploads, cube: createGpuUploadCubeTextureResource(uploads) };
    }
    get managedTextures() {
      return Object.values(this._managedTextures.items);
    }
    contextChange(gpu) {
      this._gpu = gpu;
      this._managedTextures.removeAll();
      this._gpuSamplers = Object.create(null);
      this._mipmapGenerator = null;
      this._mipmap3dGenerator = null;
    }
    initSource(source) {
      return source._gpuData[this._renderer.uid]?.gpuTexture || this._initSource(source);
    }
    _initSource(source) {
      if (source.autoGenerateMipmaps) {
        if (source.dimension === "3d") {
          assertMipmap3dTexture(source.format, source.storage);
        }
        let maxDimension = Math.max(source.pixelWidth, source.pixelHeight, source.depth);
        source.mipLevelCount = Math.floor(Math.log2(maxDimension)) + 1;
      }
      let usage;
      let viewFormats;
      if (source.sampleCount > 1) {
        usage = GPUTextureUsage.RENDER_ATTACHMENT;
        if (source.transient) {
          if (this._renderer.device.extensions.transientAttachment) {
            usage |= GPUTextureUsage.TRANSIENT_ATTACHMENT;
          }
        } else {
          if (source.format.includes("depth")) {
            usage |= GPUTextureUsage.TEXTURE_BINDING;
          }
        }
      } else {
        usage = GPUTextureUsage.TEXTURE_BINDING | GPUTextureUsage.COPY_DST;
        if (source.uploadMethodId !== "compressed") {
          usage |= GPUTextureUsage.RENDER_ATTACHMENT;
          usage |= GPUTextureUsage.COPY_SRC;
        }
        if (source.storage) {
          usage |= GPUTextureUsage.STORAGE_BINDING;
        }
        viewFormats = srgbViewFormat(source.format);
      }
      let blockData = compressedBlockData[source.format] || { blockBytes: 4, blockWidth: 1, blockHeight: 1 };
      let alignedWidth = Math.ceil(source.pixelWidth / blockData.blockWidth) * blockData.blockWidth;
      let alignedHeight = Math.ceil(source.pixelHeight / blockData.blockHeight) * blockData.blockHeight;
      let descriptor = {
        label: source.label,
        size: { width: alignedWidth, height: alignedHeight, depthOrArrayLayers: source.depthOrArrayLayers },
        format: source.format,
        viewFormats,
        sampleCount: source.sampleCount,
        mipLevelCount: source.mipLevelCount,
        dimension: source.dimension,
        usage,
      };
      let texture = this._gpu.device.createTexture(descriptor);
      source._gpuData[this._renderer.uid] = new GPUTextureGpuData(texture);
      if (this._managedTextures.add(source)) {
        source.on("update", this.onSourceUpdate, this);
        source.on("resize", this.onSourceResize, this);
        source.on("updateMipmaps", this.onUpdateMipmaps, this);
      }
      this.onSourceUpdate(source);
      return texture;
    }
    onSourceUpdate(event) {
      let gpuSource = this.getGpuSource(event);
      if (gpuSource) {
        if (this._uploads[event.uploadMethodId]) {
          this._uploads[event.uploadMethodId].upload(event, gpuSource, this._gpu);
        }
        if (event.autoGenerateMipmaps && event.mipLevelCount > 1) {
          this.onUpdateMipmaps(event);
        }
      }
    }
    onUpdateMipmaps(event) {
      let gpuSource = this.getGpuSource(event);
      if (event.dimension === "3d") {
        this._mipmap3dGenerator ?? (this._mipmap3dGenerator = new Gpu3dMipmapGenerator(this._gpu.device));
        this._mipmap3dGenerator.generateMipmap(gpuSource);
        return;
      }
      this._mipmapGenerator ?? (this._mipmapGenerator = new GpuMipmapGenerator(this._gpu.device));
      this._mipmapGenerator.generateMipmap(gpuSource);
    }
    onSourceUnload(event) {
      event.off("update", this.onSourceUpdate, this);
      event.off("resize", this.onSourceResize, this);
      event.off("updateMipmaps", this.onUpdateMipmaps, this);
    }
    onSourceResize(event) {
      event._gcLastUsed = this._renderer.gc.now;
      let gpuData = event._gpuData[this._renderer.uid];
      let gpuTexture = gpuData?.gpuTexture;
      if (gpuTexture) {
        if (gpuTexture.width !== event.pixelWidth || gpuTexture.height !== event.pixelHeight) {
          gpuData.destroy();
          this._bindGroupHash[event.uid] = null;
          event._gpuData[this._renderer.uid] = null;
          this.initSource(event);
        }
      } else {
        this.initSource(event);
      }
    }
    _initSampler(style) {
      this._gpuSamplers[style._resourceId] = this._gpu.device.createSampler(style);
      return this._gpuSamplers[style._resourceId];
    }
    getGpuSampler(style) {
      return this._gpuSamplers[style._resourceId] || this._initSampler(style);
    }
    getGpuSource(source) {
      source._gcLastUsed = this._renderer.gc.now;
      return source._gpuData[this._renderer.uid]?.gpuTexture || this.initSource(source);
    }
    getMsaaTexture(source) {
      this.getGpuSource(source);
      let gpuData = source._gpuData[this._renderer.uid];
      gpuData.msaa ?? (gpuData.msaa = new GpuMsaaTexture(this._renderer, source));
      return gpuData.msaa;
    }
    getTextureBindGroup(texture) {
      return this._bindGroupHash[texture.uid] || this._createTextureBindGroup(texture);
    }
    _createTextureBindGroup(texture) {
      let source = texture.source;
      this._bindGroupHash[texture.uid] = new BindGroup({
        0: source,
        1: source.style,
        2: new UniformGroupExport({ uTextureMatrix: { type: "mat3x3<f32>", value: texture.textureMatrix.mapCoord } }),
      });
      return this._bindGroupHash[texture.uid];
    }
    getTextureView(texture, viewDescriptor) {
      var textureViews;
      let source = texture.source;
      source._gcLastUsed = this._renderer.gc.now;
      let gpuData = source._gpuData[this._renderer.uid];
      if (!gpuData) {
        this.initSource(source);
        gpuData = source._gpuData[this._renderer.uid];
      }
      let viewKey = viewDescriptor ? getViewDescriptorKey(viewDescriptor) : 0;
      if (!(textureViews = gpuData.textureViews)[viewKey]) {
        textureViews[viewKey] = gpuData.gpuTexture.createView({ dimension: source.viewDimension, ...viewDescriptor });
      }
      return gpuData.textureViews[viewKey];
    }
    getTextureRenderTargetView(texture, mipLevel = 0, layer = 0, viewDescriptor) {
      var textureViews;
      let source = texture.source;
      source._gcLastUsed = this._renderer.gc.now;
      let gpuData = source._gpuData[this._renderer.uid];
      if (!gpuData) {
        this.initSource(source);
        gpuData = source._gpuData[this._renderer.uid];
      }
      let is3d = source.dimension === "3d";
      if (is3d) {
        layer = 0;
      }
      let viewKey = layer * (source.mipLevelCount || 1) + mipLevel + 1;
      if (viewDescriptor) {
        viewKey = `${viewKey}.${getViewDescriptorKey(viewDescriptor)}`;
      }
      if (!(textureViews = gpuData.textureViews)[viewKey]) {
        textureViews[viewKey] = gpuData.gpuTexture.createView({
          dimension: is3d ? "3d" : "2d",
          baseMipLevel: mipLevel,
          mipLevelCount: 1,
          baseArrayLayer: layer,
          arrayLayerCount: 1,
          ...viewDescriptor,
        });
      }
      return gpuData.textureViews[viewKey];
    }
    generateCanvas(texture) {
      let renderer = this._renderer;
      let commandEncoder = renderer.gpu.device.createCommandEncoder();
      let canvas = DOMAdapter.get().createCanvas();
      canvas.width = texture.source.pixelWidth;
      canvas.height = texture.source.pixelHeight;
      let context = canvas.getContext("webgpu");
      let formatName = texture.source.format.replace("-srgb", "");
      let format = validCanvasContextFormats[formatName]
        ? formatName
        : DOMAdapter.get().getNavigator().gpu.getPreferredCanvasFormat();
      context.configure({
        device: renderer.gpu.device,
        usage: GPUTextureUsage.COPY_DST | GPUTextureUsage.COPY_SRC,
        format,
        alphaMode: "premultiplied",
      });
      commandEncoder.copyTextureToTexture(
        { texture: renderer.texture.getGpuSource(texture.source), origin: { x: 0, y: 0 } },
        { texture: context.getCurrentTexture() },
        { width: canvas.width, height: canvas.height },
      );
      renderer.gpu.device.queue.submit([commandEncoder.finish()]);
      return canvas;
    }
    getPixels(texture) {
      let canvas = this.generateCanvas(texture);
      let optimalCanvasAndContext = CanvasPool.getOptimalCanvasAndContext(canvas.width, canvas.height);
      let context = optimalCanvasAndContext.context;
      context.drawImage(canvas, 0, 0);
      let { width, height } = canvas;
      let imageData = context.getImageData(0, 0, width, height);
      let uint8ClampedArray = new Uint8ClampedArray(imageData.data.buffer);
      CanvasPool.returnCanvasAndContext(optimalCanvasAndContext);
      return { pixels: uint8ClampedArray, width, height };
    }
    destroy() {
      this._managedTextures.destroy();
      for (let key of Object.keys(this._bindGroupHash)) {
        let index = Number(key);
        this._bindGroupHash[index]?.destroy();
      }
      this._renderer = null;
      this._gpu = null;
      this._mipmapGenerator = null;
      this._mipmap3dGenerator = null;
      this._gpuSamplers = null;
      this._bindGroupHash = null;
    }
  };
  GpuTextureSystem.extension = { type: [ExtensionType.WebGPUSystem], name: "texture" };
  GpuTextureSystem.uploadExtensions = Object.create(null);
  GpuTextureSystemRef = GpuTextureSystem;
  extensions.handleByMap(ExtensionType.TextureUploaderWebGPU, GpuTextureSystemRef.uploadExtensions);
});
