function srgbViewFormat(i) {
  return srgbViewFormatRegex.test(i) ? [`${i}-srgb`] : void 0;
}
function getViewDescriptorKey(i) {
  return `${i.format || ""}.${i.dimension || ""}.${i.aspect || ""}.${i.baseMipLevel || 0}.${i.mipLevelCount || ""}.${i.baseArrayLayer || 0}.${i.arrayLayerCount || ""}`;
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
  initBindGroup();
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
      this.gpuTexture = gpuTexture;
    }
    destroy() {
      this.gpuTexture.destroy();
      this.textureView = null;
      this.textureViews = null;
      this.gpuTexture = null;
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
      let t = {
        image: gpuUploadImageResource,
        buffer: ___$e,
        video: gpuUploadVideoResource,
        compressed: gpuUploadCompressedTextureResource,
        ...GpuTextureSystem.uploadExtensions,
      };
      this._uploads = { ...t, cube: createGpuUploadCubeTextureResource(t) };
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
    initSource(e) {
      return e._gpuData[this._renderer.uid]?.gpuTexture || this._initSource(e);
    }
    _initSource(e) {
      if (e.autoGenerateMipmaps) {
        if (e.dimension === "3d") {
          assertMipmap3dTexture(e.format, e.storage);
        }
        let l = Math.max(e.pixelWidth, e.pixelHeight, e.depth);
        e.mipLevelCount = Math.floor(Math.log2(l)) + 1;
      }
      let t;
      let r;
      if (e.sampleCount > 1) {
        t = GPUTextureUsage.RENDER_ATTACHMENT;
        if (e.transient && this._renderer.device.extensions.transientAttachment) {
          t |= GPUTextureUsage.TRANSIENT_ATTACHMENT;
        }
      } else {
        t = GPUTextureUsage.TEXTURE_BINDING | GPUTextureUsage.COPY_DST;
        if (e.uploadMethodId !== "compressed") {
          t |= GPUTextureUsage.RENDER_ATTACHMENT;
          t |= GPUTextureUsage.COPY_SRC;
        }
        if (e.storage) {
          t |= GPUTextureUsage.STORAGE_BINDING;
        }
        r = srgbViewFormat(e.format);
      }
      let a = compressedBlockData[e.format] || { blockBytes: 4, blockWidth: 1, blockHeight: 1 };
      let s = Math.ceil(e.pixelWidth / a.blockWidth) * a.blockWidth;
      let o = Math.ceil(e.pixelHeight / a.blockHeight) * a.blockHeight;
      let d = {
        label: e.label,
        size: { width: s, height: o, depthOrArrayLayers: e.depthOrArrayLayers },
        format: e.format,
        viewFormats: r,
        sampleCount: e.sampleCount,
        mipLevelCount: e.mipLevelCount,
        dimension: e.dimension,
        usage: t,
      };
      let texture = this._gpu.device.createTexture(d);
      e._gpuData[this._renderer.uid] = new GPUTextureGpuData(texture);
      if (this._managedTextures.add(e)) {
        e.on("update", this.onSourceUpdate, this);
        e.on("resize", this.onSourceResize, this);
        e.on("updateMipmaps", this.onUpdateMipmaps, this);
      }
      this.onSourceUpdate(e);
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
      let t = event._gpuData[this._renderer.uid];
      let gpuTexture = t?.gpuTexture;
      if (gpuTexture) {
        if (gpuTexture.width !== event.pixelWidth || gpuTexture.height !== event.pixelHeight) {
          t.destroy();
          this._bindGroupHash[event.uid] = null;
          event._gpuData[this._renderer.uid] = null;
          this.initSource(event);
        }
      } else {
        this.initSource(event);
      }
    }
    _initSampler(e) {
      this._gpuSamplers[e._resourceId] = this._gpu.device.createSampler(e);
      return this._gpuSamplers[e._resourceId];
    }
    getGpuSampler(e) {
      return this._gpuSamplers[e._resourceId] || this._initSampler(e);
    }
    getGpuSource(e) {
      e._gcLastUsed = this._renderer.gc.now;
      return e._gpuData[this._renderer.uid]?.gpuTexture || this.initSource(e);
    }
    getTextureBindGroup(e) {
      return this._bindGroupHash[e.uid] || this._createTextureBindGroup(e);
    }
    _createTextureBindGroup(e) {
      let source = e.source;
      this._bindGroupHash[e.uid] = new BindGroup({
        0: source,
        1: source.style,
        2: new UniformGroupExport({ uTextureMatrix: { type: "mat3x3<f32>", value: e.textureMatrix.mapCoord } }),
      });
      return this._bindGroupHash[e.uid];
    }
    getTextureView(e, t) {
      var r;
      let source = e.source;
      source._gcLastUsed = this._renderer.gc.now;
      let s = source._gpuData[this._renderer.uid];
      if (!s) {
        this.initSource(source);
        s = source._gpuData[this._renderer.uid];
      }
      let o = t ? getViewDescriptorKey(t) : 0;
      if (!(r = s.textureViews)[o]) {
        r[o] = s.gpuTexture.createView({ dimension: source.viewDimension, ...t });
      }
      return s.textureViews[o];
    }
    getTextureRenderTargetView(e, t = 0, r = 0, a) {
      var s;
      let source = e.source;
      source._gcLastUsed = this._renderer.gc.now;
      let d = source._gpuData[this._renderer.uid];
      if (!d) {
        this.initSource(source);
        d = source._gpuData[this._renderer.uid];
      }
      let c = source.dimension === "3d";
      if (c) {
        r = 0;
      }
      let f = r * (source.mipLevelCount || 1) + t + 1;
      if (a) {
        f = `${f}.${getViewDescriptorKey(a)}`;
      }
      if (!(s = d.textureViews)[f]) {
        s[f] = d.gpuTexture.createView({
          dimension: c ? "3d" : "2d",
          baseMipLevel: t,
          mipLevelCount: 1,
          baseArrayLayer: r,
          arrayLayerCount: 1,
          ...a,
        });
      }
      return d.textureViews[f];
    }
    generateCanvas(e) {
      let renderer = this._renderer;
      let commandEncoder = renderer.gpu.device.createCommandEncoder();
      let canvas = DOMAdapter.get().createCanvas();
      canvas.width = e.source.pixelWidth;
      canvas.height = e.source.pixelHeight;
      let context = canvas.getContext("webgpu");
      let format = e.source.format;
      context.configure({
        device: renderer.gpu.device,
        usage: GPUTextureUsage.COPY_DST | GPUTextureUsage.COPY_SRC,
        format:
          format === "bgra8unorm" || format === "rgba8unorm"
            ? format
            : DOMAdapter.get().getNavigator().gpu.getPreferredCanvasFormat(),
        alphaMode: "premultiplied",
      });
      commandEncoder.copyTextureToTexture(
        { texture: renderer.texture.getGpuSource(e.source), origin: { x: 0, y: 0 } },
        { texture: context.getCurrentTexture() },
        { width: canvas.width, height: canvas.height },
      );
      renderer.gpu.device.queue.submit([commandEncoder.finish()]);
      return canvas;
    }
    getPixels(e) {
      let t = this.generateCanvas(e);
      let optimalCanvasAndContext = CanvasPool.getOptimalCanvasAndContext(t.width, t.height);
      let context = optimalCanvasAndContext.context;
      context.drawImage(t, 0, 0);
      let { width: s, height: o } = t;
      let imageData = context.getImageData(0, 0, s, o);
      let uint8ClampedArray = new Uint8ClampedArray(imageData.data.buffer);
      CanvasPool.returnCanvasAndContext(optimalCanvasAndContext);
      return { pixels: uint8ClampedArray, width: s, height: o };
    }
    destroy() {
      this._managedTextures.destroy();
      for (let e of Object.keys(this._bindGroupHash)) {
        let t = Number(e);
        this._bindGroupHash[t]?.destroy();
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
