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
    constructor(e) {
      this.textureView = null;
      this.textureViews = Object.create(null);
      this.gpuTexture = e;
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
    constructor(e) {
      this._gpuSamplers = Object.create(null);
      this._bindGroupHash = Object.create(null);
      this._renderer = e;
      e.gc.addCollection(this, "_bindGroupHash", "hash");
      this._managedTextures = new GCManagedHash({
        renderer: e,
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
    contextChange(e) {
      this._gpu = e;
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
      let c = this._gpu.device.createTexture(d);
      e._gpuData[this._renderer.uid] = new GPUTextureGpuData(c);
      if (this._managedTextures.add(e)) {
        e.on("update", this.onSourceUpdate, this);
        e.on("resize", this.onSourceResize, this);
        e.on("updateMipmaps", this.onUpdateMipmaps, this);
      }
      this.onSourceUpdate(e);
      return c;
    }
    onSourceUpdate(e) {
      let t = this.getGpuSource(e);
      if (t) {
        if (this._uploads[e.uploadMethodId]) {
          this._uploads[e.uploadMethodId].upload(e, t, this._gpu);
        }
        if (e.autoGenerateMipmaps && e.mipLevelCount > 1) {
          this.onUpdateMipmaps(e);
        }
      }
    }
    onUpdateMipmaps(e) {
      let t = this.getGpuSource(e);
      if (e.dimension === "3d") {
        this._mipmap3dGenerator ?? (this._mipmap3dGenerator = new Gpu3dMipmapGenerator(this._gpu.device));
        this._mipmap3dGenerator.generateMipmap(t);
        return;
      }
      this._mipmapGenerator ?? (this._mipmapGenerator = new GpuMipmapGenerator(this._gpu.device));
      this._mipmapGenerator.generateMipmap(t);
    }
    onSourceUnload(e) {
      e.off("update", this.onSourceUpdate, this);
      e.off("resize", this.onSourceResize, this);
      e.off("updateMipmaps", this.onUpdateMipmaps, this);
    }
    onSourceResize(e) {
      e._gcLastUsed = this._renderer.gc.now;
      let t = e._gpuData[this._renderer.uid];
      let r = t?.gpuTexture;
      if (r) {
        if (r.width !== e.pixelWidth || r.height !== e.pixelHeight) {
          t.destroy();
          this._bindGroupHash[e.uid] = null;
          e._gpuData[this._renderer.uid] = null;
          this.initSource(e);
        }
      } else {
        this.initSource(e);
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
      let t = e.source;
      this._bindGroupHash[e.uid] = new BindGroup({
        0: t,
        1: t.style,
        2: new UniformGroupExport({ uTextureMatrix: { type: "mat3x3<f32>", value: e.textureMatrix.mapCoord } }),
      });
      return this._bindGroupHash[e.uid];
    }
    getTextureView(e, t) {
      var r;
      let a = e.source;
      a._gcLastUsed = this._renderer.gc.now;
      let s = a._gpuData[this._renderer.uid];
      if (!s) {
        this.initSource(a);
        s = a._gpuData[this._renderer.uid];
      }
      let o = t ? getViewDescriptorKey(t) : 0;
      if (!(r = s.textureViews)[o]) {
        r[o] = s.gpuTexture.createView({ dimension: a.viewDimension, ...t });
      }
      return s.textureViews[o];
    }
    getTextureRenderTargetView(e, t = 0, r = 0, a) {
      var s;
      let o = e.source;
      o._gcLastUsed = this._renderer.gc.now;
      let d = o._gpuData[this._renderer.uid];
      if (!d) {
        this.initSource(o);
        d = o._gpuData[this._renderer.uid];
      }
      let c = o.dimension === "3d";
      if (c) {
        r = 0;
      }
      let f = r * (o.mipLevelCount || 1) + t + 1;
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
      let t = this._renderer;
      let r = t.gpu.device.createCommandEncoder();
      let a = DOMAdapter.get().createCanvas();
      a.width = e.source.pixelWidth;
      a.height = e.source.pixelHeight;
      let s = a.getContext("webgpu");
      let o = e.source.format;
      s.configure({
        device: t.gpu.device,
        usage: GPUTextureUsage.COPY_DST | GPUTextureUsage.COPY_SRC,
        format:
          o === "bgra8unorm" || o === "rgba8unorm" ? o : DOMAdapter.get().getNavigator().gpu.getPreferredCanvasFormat(),
        alphaMode: "premultiplied",
      });
      r.copyTextureToTexture(
        { texture: t.texture.getGpuSource(e.source), origin: { x: 0, y: 0 } },
        { texture: s.getCurrentTexture() },
        { width: a.width, height: a.height },
      );
      t.gpu.device.queue.submit([r.finish()]);
      return a;
    }
    getPixels(e) {
      let t = this.generateCanvas(e);
      let r = CanvasPool.getOptimalCanvasAndContext(t.width, t.height);
      let a = r.context;
      a.drawImage(t, 0, 0);
      let { width: s, height: o } = t;
      let d = a.getImageData(0, 0, s, o);
      let c = new Uint8ClampedArray(d.data.buffer);
      CanvasPool.returnCanvasAndContext(r);
      return { pixels: c, width: s, height: o };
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
