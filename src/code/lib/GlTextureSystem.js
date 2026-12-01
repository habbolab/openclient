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
    constructor(e) {
      this._glSamplers = Object.create(null);
      this._boundTextures = [];
      this._integerUnits = 0;
      this._activeTextureLocation = -1;
      this._boundSamplers = Object.create(null);
      this._premultiplyAlpha = false;
      this._useSeparateSamplers = false;
      this._renderer = e;
      this._managedTextures = new GCManagedHash({
        renderer: e,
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
      for (let t = 0; t < 16; t++) this.bind(Texture.EMPTY, t);
    }
    initSource(e) {
      this.bind(e);
    }
    bind(e, t = 0) {
      let r = e.source;
      if (e) {
        this.bindSource(r, t);
        if (this._useSeparateSamplers) {
          this._bindSampler(r.style, t);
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
        let a = this.getGlSource(e);
        r.bindTexture(a.target, a.texture);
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
      let t = e.source;
      let r = this._boundTextures;
      let a = this._gl;
      for (let s = 0; s < r.length; s++)
        if (r[s] === t) {
          this._activateLocation(s);
          let o = this.getGlSource(t);
          a.bindTexture(o.target, null);
          this._setBoundTexture(s, null);
        }
    }
    _activateLocation(e) {
      if (this._activeTextureLocation !== e) {
        this._activeTextureLocation = e;
        this._gl.activeTexture(this._gl.TEXTURE0 + e);
      }
    }
    _initSource(e) {
      let t = this._gl;
      let r = new GlTexture(t.createTexture());
      r.type = this._mapFormatToType[e.format];
      r.internalFormat = this._mapFormatToInternalFormat[e.format];
      r.format = this._mapFormatToFormat[e.format];
      r.target = this._mapViewDimensionToGlTarget[e.viewDimension];
      if (r.target === null)
        throw new Error(
          `Unsupported view dimension: ${e.viewDimension} with this webgl version: ${this._renderer.context.webGLVersion}`,
        );
      if (e.autoGenerateMipmaps && (this._renderer.context.supports.nonPowOf2mipmaps || e.isPowerOfTwo)) {
        let s = Math.max(e.width, e.height, e.depth);
        e.mipLevelCount = Math.floor(Math.log2(s)) + 1;
      }
      e._gpuData[this._renderer.uid] = r;
      if (this._managedTextures.add(e)) {
        e.on("update", this.onSourceUpdate, this);
        e.on("resize", this.onSourceUpdate, this);
        e.on("styleChange", this.onStyleChange, this);
        e.on("updateMipmaps", this.onUpdateMipmaps, this);
      }
      this.onSourceUpdate(e);
      this.updateStyle(e, false);
      return r;
    }
    onStyleChange(e) {
      this.updateStyle(e, false);
    }
    updateStyle(e, t) {
      let r = this._gl;
      let a = this.getGlSource(e);
      r.bindTexture(a.target, a.texture);
      this._setBoundTexture(this._activeTextureLocation, e);
      applyStyleParams(
        e.style,
        r,
        e.mipLevelCount > 1,
        this._renderer.context.extensions.anisotropicFiltering,
        "texParameteri",
        a.target,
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
    onSourceUpdate(e) {
      let t = this._gl;
      let r = this.getGlSource(e);
      t.bindTexture(r.target, r.texture);
      this._setBoundTexture(this._activeTextureLocation, e);
      let a =
        e.alphaMode === "premultiply-alpha-on-upload" &&
        !isIntegerFormat(e.format) &&
        r.target !== t.TEXTURE_3D &&
        r.target !== t.TEXTURE_2D_ARRAY;
      if (this._premultiplyAlpha !== a) {
        this._premultiplyAlpha = a;
        t.pixelStorei(t.UNPACK_PREMULTIPLY_ALPHA_WEBGL, a);
      }
      if (this._uploads[e.uploadMethodId])
        this._uploads[e.uploadMethodId].upload(e, r, t, this._renderer.context.webGLVersion);
      else if (r.target === t.TEXTURE_2D) this._initEmptyTexture2D(r, e);
      else if (r.target === t.TEXTURE_2D_ARRAY || r.target === t.TEXTURE_3D) this._initEmptyTexture3D(r, e);
      else if (r.target === t.TEXTURE_CUBE_MAP) this._initEmptyTextureCube(r, e);
      else throw new Error("[GlTextureSystem] Unsupported texture target for empty allocation.");
      this._applyMipRange(r, e);
      if (e.autoGenerateMipmaps && e.mipLevelCount > 1) {
        this.onUpdateMipmaps(e, false);
      }
    }
    onUpdateMipmaps(e, t = true) {
      if (t) {
        this.bindSource(e, 0);
      }
      let r = this.getGlSource(e);
      this._gl.generateMipmap(r.target);
    }
    _initEmptyTexture2D(e, t) {
      let r = this._gl;
      r.texImage2D(r.TEXTURE_2D, 0, e.internalFormat, t.pixelWidth, t.pixelHeight, 0, e.format, e.type, null);
      let a = Math.max(t.pixelWidth >> 1, 1);
      let s = Math.max(t.pixelHeight >> 1, 1);
      for (let o = 1; o < t.mipLevelCount; o++) {
        r.texImage2D(r.TEXTURE_2D, o, e.internalFormat, a, s, 0, e.format, e.type, null);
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
      for (let c = 0; c < t.mipLevelCount; c++) {
        r.texImage3D(e.target, c, e.internalFormat, s, o, d, 0, e.format, e.type, null);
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
      for (let d = 0; d < a; d++)
        r.texImage2D(
          r.TEXTURE_CUBE_MAP_POSITIVE_X + d,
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
      for (let d = 1; d < t.mipLevelCount; d++) {
        for (let c = 0; c < a; c++)
          r.texImage2D(r.TEXTURE_CUBE_MAP_POSITIVE_X + c, d, e.internalFormat, s, o, 0, e.format, e.type, null);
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
      let r = this._gl.createSampler();
      this._glSamplers[e._resourceId] = r;
      applyStyleParams(
        e,
        t,
        this._boundTextures[this._activeTextureLocation].mipLevelCount > 1,
        this._renderer.context.extensions.anisotropicFiltering,
        "samplerParameteri",
        r,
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
      let { pixels: t, width: r, height: a } = this.getPixels(e);
      let s = DOMAdapter.get().createCanvas();
      s.width = r;
      s.height = a;
      let o = s.getContext("2d");
      if (o) {
        let d = o.createImageData(r, a);
        d.data.set(t);
        o.putImageData(d, 0, 0);
      }
      return s;
    }
    getPixels(e) {
      let t = e.source.resolution;
      let r = e.frame;
      let a = Math.max(Math.round(r.width * t), 1);
      let s = Math.max(Math.round(r.height * t), 1);
      let o = new Uint8Array(__n_r * a * s);
      let d = this._renderer;
      let c = d.renderTarget.getRenderTarget(e);
      let f = d.renderTarget.getGpuRenderTarget(c);
      let l = d.gl;
      d.renderTarget.adaptor.bindFramebuffer(f.resolveTargetFramebuffer);
      l.readPixels(Math.round(r.x * t), Math.round(r.y * t), a, s, l.RGBA, l.UNSIGNED_BYTE, o);
      return { pixels: new Uint8ClampedArray(o.buffer), width: a, height: s };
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
      let e = this._renderer.limits.maxTextures;
      this._activeTextureLocation = -1;
      this._boundTextures.fill(null);
      this._integerUnits = e >= 32 ? -1 : (1 << e) - 1;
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
