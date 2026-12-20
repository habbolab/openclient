var __n_r;
var GlTextureSystem;
var GlTextureSystemExport;
var initGlTextureSystem = __esm(() => {
  "use strict";

  initDOMAdapter();
  initExtensions();
  initGCManagedHash();
  initTexture();
  initIsIntegerFormat();
  initGlTexture();
  initGlUploadBufferImageResource();
  initGlUploadCompressedTextureResource();
  initGlUploadCubeTextureResource();
  initGlUploadImageResource();
  initGlUploadVideoResource();
  initApplyStyleParams();
  initMapFormatToGlFormat();
  initMapFormatToGlInternalFormat();
  initMapFormatToGlType();
  initMapViewDimensionToGlTarget();
  __n_r = 4;
  GlTextureSystem = class GlTextureSystem {
    static {
      __name(this, "_GlTextureSystem");
    }
    constructor(renderer) {
      this._glSamplers = Object.create(null);
      this._boundTextures = [];
      this._integerUnits = 0;
      this._activeTextureLocation = -1;
      this._boundSamplers = Object.create(null);
      this._premultiplyAlpha = false;
      this._useSeparateSamplers = false;
      this._renderer = renderer;
      this._managedTextures = new GCManagedHash({
        renderer,
        type: "resource",
        onUnload: this.onSourceUnload.bind(this),
        name: "glTexture",
      });
      let t = {
        image: ___ne,
        buffer: glUploadBufferImageResource,
        video: glUploadVideoResource,
        compressed: glUploadCompressedTextureResource,
        ...GlTextureSystem.uploadExtensions,
      };
      this._uploads = { ...t, cube: createGlUploadCubeTextureResource(t) };
    }
    get managedTextures() {
      return Object.values(this._managedTextures.items);
    }
    contextChange(e) {
      this._gl = e;
      if (!this._mapFormatToInternalFormat) {
        this._mapFormatToInternalFormat = mapFormatToGlInternalFormat(e, this._renderer.context.extensions);
        this._mapFormatToType = mapFormatToGlType(e);
        this._mapFormatToFormat = mapFormatToGlFormat(e);
        this._mapViewDimensionToGlTarget = mapViewDimensionToGlTarget(e);
      }
      this._managedTextures.removeAll(true);
      this._glSamplers = Object.create(null);
      this._boundSamplers = Object.create(null);
      this._premultiplyAlpha = false;
      for (let i = 0; i < 16; i++) this.bind(Texture.EMPTY, i);
    }
    initSource(e) {
      this.bind(e);
    }
    bind(e, t = 0) {
      let source = e.source;
      if (e) {
        this.bindSource(source, t);
        if (this._useSeparateSamplers) {
          this._bindSampler(source.style, t);
        }
      } else {
        this.bindSource(null, t);
        if (this._useSeparateSamplers) {
          this._bindSampler(null, t);
        }
      }
    }
    bindSource(e, t = 0) {
      let r = this._gl;
      e._gcLastUsed = this._renderer.gc.now;
      if (this._boundTextures[t] !== e) {
        this._setBoundTexture(t, e);
        this._activateLocation(t);
        if (!e) {
          e = Texture.EMPTY.source;
        }
        let glSource = this.getGlSource(e);
        r.bindTexture(glSource.target, glSource.texture);
      }
    }
    unbindIntegerTextures(e) {
      if (e >= 32) return;
      let t = (this._integerUnits >>> e) << e;
      for (; t;) {
        let r = 31 - Math.clz32(t);
        t &= ~(1 << r);
        this.bind(Texture.EMPTY, r);
      }
    }
    _setBoundTexture(e, t) {
      this._boundTextures[e] = t;
      !(e < 0 || e > 31) &&
        (!t ||
          t.viewDimension !== "2d" ||
          (isIntegerFormat(t.format) ? (this._integerUnits |= 1 << e) : (this._integerUnits &= ~(1 << e))));
    }
    _bindSampler(e, t = 0) {
      let r = this._gl;
      if (!e) {
        this._boundSamplers[t] = null;
        r.bindSampler(t, null);
        return;
      }
      let a = this._getGlSampler(e);
      if (this._boundSamplers[t] !== a) {
        this._boundSamplers[t] = a;
        r.bindSampler(t, a);
      }
    }
    unbind(e) {
      let source = e.source;
      let boundTextures = this._boundTextures;
      let a = this._gl;
      for (let i = 0; i < boundTextures.length; i++)
        if (boundTextures[i] === source) {
          this._activateLocation(i);
          let glSource = this.getGlSource(source);
          a.bindTexture(glSource.target, null);
          this._setBoundTexture(i, null);
        }
    }
    _activateLocation(activeTextureLocation) {
      if (this._activeTextureLocation !== activeTextureLocation) {
        this._activeTextureLocation = activeTextureLocation;
        this._gl.activeTexture(this._gl.TEXTURE0 + activeTextureLocation);
      }
    }
    _initSource(e) {
      let t = this._gl;
      let glTexture = new GlTexture(t.createTexture());
      glTexture.type = this._mapFormatToType[e.format];
      glTexture.internalFormat = this._mapFormatToInternalFormat[e.format];
      glTexture.format = this._mapFormatToFormat[e.format];
      glTexture.target = this._mapViewDimensionToGlTarget[e.viewDimension];
      if (glTexture.target === null)
        throw new Error(
          `Unsupported view dimension: ${e.viewDimension} with this webgl version: ${this._renderer.context.webGLVersion}`,
        );
      if (e.autoGenerateMipmaps && (this._renderer.context.supports.nonPowOf2mipmaps || e.isPowerOfTwo)) {
        let s = Math.max(e.width, e.height, e.depth);
        e.mipLevelCount = Math.floor(Math.log2(s)) + 1;
      }
      e._gpuData[this._renderer.uid] = glTexture;
      if (this._managedTextures.add(e)) {
        e.on("update", this.onSourceUpdate, this);
        e.on("resize", this.onSourceUpdate, this);
        e.on("styleChange", this.onStyleChange, this);
        e.on("updateMipmaps", this.onUpdateMipmaps, this);
      }
      this.onSourceUpdate(e);
      this.updateStyle(e, false);
      return glTexture;
    }
    onStyleChange(event) {
      this.updateStyle(event, false);
    }
    updateStyle(e, t) {
      let r = this._gl;
      let glSource = this.getGlSource(e);
      r.bindTexture(glSource.target, glSource.texture);
      this._setBoundTexture(this._activeTextureLocation, e);
      applyStyleParams(
        e.style,
        r,
        e.mipLevelCount > 1,
        this._renderer.context.extensions.anisotropicFiltering,
        "texParameteri",
        glSource.target,
        !this._renderer.context.supports.nonPowOf2wrapping && !e.isPowerOfTwo,
        t,
      );
    }
    onSourceUnload(e, t = false) {
      let r = e._gpuData[this._renderer.uid];
      if (r) {
        if (!t) {
          this.unbind(e);
          this._gl.deleteTexture(r.texture);
        }
        e.off("update", this.onSourceUpdate, this);
        e.off("resize", this.onSourceUpdate, this);
        e.off("styleChange", this.onStyleChange, this);
        e.off("updateMipmaps", this.onUpdateMipmaps, this);
      }
    }
    onSourceUpdate(event) {
      let t = this._gl;
      let glSource = this.getGlSource(event);
      t.bindTexture(glSource.target, glSource.texture);
      this._setBoundTexture(this._activeTextureLocation, event);
      let a =
        event.alphaMode === "premultiply-alpha-on-upload" &&
        !isIntegerFormat(event.format) &&
        glSource.target !== t.TEXTURE_3D &&
        glSource.target !== t.TEXTURE_2D_ARRAY;
      if (this._premultiplyAlpha !== a) {
        this._premultiplyAlpha = a;
        t.pixelStorei(t.UNPACK_PREMULTIPLY_ALPHA_WEBGL, a);
      }
      if (this._uploads[event.uploadMethodId])
        this._uploads[event.uploadMethodId].upload(event, glSource, t, this._renderer.context.webGLVersion);
      else if (glSource.target === t.TEXTURE_2D) this._initEmptyTexture2D(glSource, event);
      else if (glSource.target === t.TEXTURE_2D_ARRAY || glSource.target === t.TEXTURE_3D)
        this._initEmptyTexture3D(glSource, event);
      else if (glSource.target === t.TEXTURE_CUBE_MAP) this._initEmptyTextureCube(glSource, event);
      else throw new Error("[GlTextureSystem] Unsupported texture target for empty allocation.");
      this._applyMipRange(glSource, event);
      if (event.autoGenerateMipmaps && event.mipLevelCount > 1) {
        this.onUpdateMipmaps(event, false);
      }
    }
    onUpdateMipmaps(e, t = true) {
      if (t) {
        this.bindSource(e, 0);
      }
      let glSource = this.getGlSource(e);
      this._gl.generateMipmap(glSource.target);
    }
    _initEmptyTexture2D(e, t) {
      let r = this._gl;
      r.texImage2D(r.TEXTURE_2D, 0, e.internalFormat, t.pixelWidth, t.pixelHeight, 0, e.format, e.type, null);
      let a = Math.max(t.pixelWidth >> 1, 1);
      let s = Math.max(t.pixelHeight >> 1, 1);
      for (let i = 1; i < t.mipLevelCount; i++) {
        r.texImage2D(r.TEXTURE_2D, i, e.internalFormat, a, s, 0, e.format, e.type, null);
        a = Math.max(a >> 1, 1);
        s = Math.max(s >> 1, 1);
      }
    }
    _initEmptyTexture3D(e, t) {
      let r = this._gl;
      let a = e.target === r.TEXTURE_3D;
      let s = t.pixelWidth;
      let o = t.pixelHeight;
      let d = t.depthOrArrayLayers;
      for (let i = 0; i < t.mipLevelCount; i++) {
        r.texImage3D(e.target, i, e.internalFormat, s, o, d, 0, e.format, e.type, null);
        s = Math.max(s >> 1, 1);
        o = Math.max(o >> 1, 1);
        if (a) {
          d = Math.max(d >> 1, 1);
        }
      }
    }
    _initEmptyTextureCube(e, t) {
      let r = this._gl;
      let a = 6;
      for (let i = 0; i < a; i++)
        r.texImage2D(
          r.TEXTURE_CUBE_MAP_POSITIVE_X + i,
          0,
          e.internalFormat,
          t.pixelWidth,
          t.pixelHeight,
          0,
          e.format,
          e.type,
          null,
        );
      let s = Math.max(t.pixelWidth >> 1, 1);
      let o = Math.max(t.pixelHeight >> 1, 1);
      for (let i = 1; i < t.mipLevelCount; i++) {
        for (let j = 0; j < a; j++)
          r.texImage2D(r.TEXTURE_CUBE_MAP_POSITIVE_X + j, i, e.internalFormat, s, o, 0, e.format, e.type, null);
        s = Math.max(s >> 1, 1);
        o = Math.max(o >> 1, 1);
      }
    }
    _applyMipRange(e, t) {
      if (this._renderer.context.webGLVersion !== 2 || t.mipLevelCount <= 1) return;
      let r = this._gl;
      let a = Math.max((t.mipLevelCount | 0) - 1, 0);
      r.texParameteri(e.target, r.TEXTURE_BASE_LEVEL, 0);
      r.texParameteri(e.target, r.TEXTURE_MAX_LEVEL, a);
    }
    _initSampler(e) {
      let t = this._gl;
      let sampler = this._gl.createSampler();
      this._glSamplers[e._resourceId] = sampler;
      applyStyleParams(
        e,
        t,
        this._boundTextures[this._activeTextureLocation].mipLevelCount > 1,
        this._renderer.context.extensions.anisotropicFiltering,
        "samplerParameteri",
        sampler,
        false,
        true,
      );
      return this._glSamplers[e._resourceId];
    }
    _getGlSampler(e) {
      return this._glSamplers[e._resourceId] || this._initSampler(e);
    }
    getGlSource(e) {
      e._gcLastUsed = this._renderer.gc.now;
      return e._gpuData[this._renderer.uid] || this._initSource(e);
    }
    generateCanvas(e) {
      let { pixels, width: pixels2, height: pixels3 } = this.getPixels(e);
      let canvas = DOMAdapter.get().createCanvas();
      canvas.width = pixels2;
      canvas.height = pixels3;
      let context = canvas.getContext("2d");
      if (context) {
        let imageData = context.createImageData(pixels2, pixels3);
        imageData.data.set(pixels);
        context.putImageData(imageData, 0, 0);
      }
      return canvas;
    }
    getPixels(e) {
      let resolution = e.source.resolution;
      let frame = e.frame;
      let a = Math.max(Math.round(frame.width * resolution), 1);
      let s = Math.max(Math.round(frame.height * resolution), 1);
      let uint8Array = new Uint8Array(__n_r * a * s);
      let renderer = this._renderer;
      let renderTarget = renderer.renderTarget.getRenderTarget(e);
      let gpuRenderTarget = renderer.renderTarget.getGpuRenderTarget(renderTarget);
      let l = renderer.gl;
      renderer.renderTarget.adaptor.bindFramebuffer(gpuRenderTarget.resolveTargetFramebuffer);
      l.readPixels(
        Math.round(frame.x * resolution),
        Math.round(frame.y * resolution),
        a,
        s,
        l.RGBA,
        l.UNSIGNED_BYTE,
        uint8Array,
      );
      return { pixels: new Uint8ClampedArray(uint8Array.buffer), width: a, height: s };
    }
    destroy() {
      this._managedTextures.destroy();
      this._glSamplers = null;
      this._boundTextures = null;
      this._boundSamplers = null;
      this._mapFormatToInternalFormat = null;
      this._mapFormatToType = null;
      this._mapFormatToFormat = null;
      this._uploads = null;
      this._renderer = null;
    }
    resetState() {
      let maxTextures = this._renderer.limits.maxTextures;
      this._activeTextureLocation = -1;
      this._boundTextures.fill(null);
      this._integerUnits = maxTextures >= 32 ? -1 : (1 << maxTextures) - 1;
      this._boundSamplers = Object.create(null);
      let t = this._gl;
      this._premultiplyAlpha = false;
      t.pixelStorei(t.UNPACK_PREMULTIPLY_ALPHA_WEBGL, this._premultiplyAlpha);
    }
  };
  GlTextureSystem.extension = { type: [ExtensionType.WebGLSystem], name: "texture" };
  GlTextureSystem.uploadExtensions = Object.create(null);
  GlTextureSystemExport = GlTextureSystem;
  extensions.handleByMap(ExtensionType.TextureUploaderWebGL, GlTextureSystemExport.uploadExtensions);
});
