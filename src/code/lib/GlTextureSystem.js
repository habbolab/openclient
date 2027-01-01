var GL_TEXTURE_BYTES_PER_PIXEL;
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
  GL_TEXTURE_BYTES_PER_PIXEL = 4;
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
      let uploads = {
        image: glUploadImageResource,
        buffer: glUploadBufferImageResource,
        video: isSafariBrowser,
        compressed: glUploadCompressedTextureResource,
        ...GlTextureSystem.uploadExtensions,
      };
      this._uploads = { ...uploads, cube: createGlUploadCubeTextureResource(uploads) };
    }
    get managedTextures() {
      return Object.values(this._managedTextures.items);
    }
    contextChange(gl) {
      this._gl = gl;
      if (!this._mapFormatToInternalFormat) {
        this._mapFormatToInternalFormat = mapFormatToGlInternalFormat(gl, this._renderer.context.extensions);
        this._mapFormatToType = mapFormatToGlType(gl);
        this._mapFormatToFormat = mapFormatToGlFormat(gl);
        this._mapViewDimensionToGlTarget = mapViewDimensionToGlTarget(gl);
      }
      this._managedTextures.removeAll(true);
      this._glSamplers = Object.create(null);
      this._boundSamplers = Object.create(null);
      this._premultiplyAlpha = false;
      for (let i = 0; i < 16; i++) this.bind(Texture.EMPTY, i);
    }
    initSource(source) {
      this.bind(source);
    }
    bind(texture, location = 0) {
      let source = texture.source;
      if (texture) {
        this.bindSource(source, location);
        if (this._useSeparateSamplers) {
          this._bindSampler(source.style, location);
        }
      } else {
        this.bindSource(null, location);
        if (this._useSeparateSamplers) {
          this._bindSampler(null, location);
        }
      }
    }
    bindSource(source, location = 0) {
      let gl = this._gl;
      source._gcLastUsed = this._renderer.gc.now;
      if (this._boundTextures[location] !== source) {
        this._setBoundTexture(location, source);
        this._activateLocation(location);
        if (!source) {
          source = Texture.EMPTY.source;
        }
        let glSource = this.getGlSource(source);
        gl.bindTexture(glSource.target, glSource.texture);
      }
    }
    unbindIntegerTextures(fromLocation) {
      if (fromLocation >= 32) return;
      let units = (this._integerUnits >>> fromLocation) << fromLocation;
      for (; units;) {
        let location = 31 - Math.clz32(units);
        units &= ~(1 << location);
        this.bind(Texture.EMPTY, location);
      }
    }
    _setBoundTexture(location, source) {
      this._boundTextures[location] = source;
      !(location < 0 || location > 31) &&
        (!source ||
          source.viewDimension !== "2d" ||
          (isIntegerFormat(source.format)
            ? (this._integerUnits |= 1 << location)
            : (this._integerUnits &= ~(1 << location))));
    }
    _bindSampler(style, location = 0) {
      let gl = this._gl;
      if (!style) {
        this._boundSamplers[location] = null;
        gl.bindSampler(location, null);
        return;
      }
      let glSampler = this._getGlSampler(style);
      if (this._boundSamplers[location] !== glSampler) {
        this._boundSamplers[location] = glSampler;
        gl.bindSampler(location, glSampler);
      }
    }
    unbind(texture) {
      let source = texture.source;
      let boundTextures = this._boundTextures;
      let gl = this._gl;
      for (let i = 0; i < boundTextures.length; i++)
        if (boundTextures[i] === source) {
          this._activateLocation(i);
          let glSource = this.getGlSource(source);
          gl.bindTexture(glSource.target, null);
          this._setBoundTexture(i, null);
        }
    }
    _activateLocation(activeTextureLocation) {
      if (this._activeTextureLocation !== activeTextureLocation) {
        this._activeTextureLocation = activeTextureLocation;
        this._gl.activeTexture(this._gl.TEXTURE0 + activeTextureLocation);
      }
    }
    _initSource(source) {
      let gl = this._gl;
      let glTexture = new GlTexture(gl.createTexture());
      glTexture.type = this._mapFormatToType[source.format];
      glTexture.internalFormat = this._mapFormatToInternalFormat[source.format];
      glTexture.format = this._mapFormatToFormat[source.format];
      glTexture.target = this._mapViewDimensionToGlTarget[source.viewDimension];
      if (glTexture.target === null)
        throw new Error(
          `Unsupported view dimension: ${source.viewDimension} with this webgl version: ${this._renderer.context.webGLVersion}`,
        );
      if (source.autoGenerateMipmaps && (this._renderer.context.supports.nonPowOf2mipmaps || source.isPowerOfTwo)) {
        let maxSize = Math.max(source.width, source.height, source.depth);
        source.mipLevelCount = Math.floor(Math.log2(maxSize)) + 1;
      }
      source._gpuData[this._renderer.uid] = glTexture;
      if (this._managedTextures.add(source)) {
        source.on("update", this.onSourceUpdate, this);
        source.on("resize", this.onSourceUpdate, this);
        source.on("styleChange", this.onStyleChange, this);
        source.on("updateMipmaps", this.onUpdateMipmaps, this);
      }
      this.onSourceUpdate(source);
      this.updateStyle(source, false);
      return glTexture;
    }
    onStyleChange(event) {
      this.updateStyle(event, false);
    }
    updateStyle(source, forceClamp) {
      let gl = this._gl;
      let glSource = this.getGlSource(source);
      gl.bindTexture(glSource.target, glSource.texture);
      this._setBoundTexture(this._activeTextureLocation, source);
      applyStyleParams(
        source.style,
        gl,
        source.mipLevelCount > 1,
        this._renderer.context.extensions.anisotropicFiltering,
        "texParameteri",
        glSource.target,
        !this._renderer.context.supports.nonPowOf2wrapping && !source.isPowerOfTwo,
        forceClamp,
      );
    }
    onSourceUnload(source, skipDelete = false) {
      let glTexture = source._gpuData[this._renderer.uid];
      if (glTexture) {
        if (!skipDelete) {
          this.unbind(source);
          this._gl.deleteTexture(glTexture.texture);
          if (glTexture.msaaRenderBuffer) {
            this._gl.deleteRenderbuffer(glTexture.msaaRenderBuffer);
          }
        }
        source.off("update", this.onSourceUpdate, this);
        source.off("resize", this.onSourceUpdate, this);
        source.off("styleChange", this.onStyleChange, this);
        source.off("updateMipmaps", this.onUpdateMipmaps, this);
      }
    }
    onSourceUpdate(event) {
      let gl = this._gl;
      let glSource = this.getGlSource(event);
      gl.bindTexture(glSource.target, glSource.texture);
      this._setBoundTexture(this._activeTextureLocation, event);
      let premultiplyAlpha =
        event.alphaMode === "premultiply-alpha-on-upload" &&
        !isIntegerFormat(event.format) &&
        glSource.target !== gl.TEXTURE_3D &&
        glSource.target !== gl.TEXTURE_2D_ARRAY;
      if (this._premultiplyAlpha !== premultiplyAlpha) {
        this._premultiplyAlpha = premultiplyAlpha;
        gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, premultiplyAlpha);
      }
      if (this._uploads[event.uploadMethodId])
        this._uploads[event.uploadMethodId].upload(event, glSource, gl, this._renderer.context.webGLVersion);
      else if (glSource.target === gl.TEXTURE_2D) this._initEmptyTexture2D(glSource, event);
      else if (glSource.target === gl.TEXTURE_2D_ARRAY || glSource.target === gl.TEXTURE_3D)
        this._initEmptyTexture3D(glSource, event);
      else if (glSource.target === gl.TEXTURE_CUBE_MAP) this._initEmptyTextureCube(glSource, event);
      else throw new Error("[GlTextureSystem] Unsupported texture target for empty allocation.");
      this._applyMipRange(glSource, event);
      if (event.autoGenerateMipmaps && event.mipLevelCount > 1) {
        this.onUpdateMipmaps(event, false);
      }
    }
    onUpdateMipmaps(source, bind = true) {
      if (bind) {
        this.bindSource(source, 0);
      }
      let glSource = this.getGlSource(source);
      this._gl.generateMipmap(glSource.target);
    }
    _initEmptyTexture2D(glSource, source) {
      let gl = this._gl;
      gl.texImage2D(
        gl.TEXTURE_2D,
        0,
        glSource.internalFormat,
        source.pixelWidth,
        source.pixelHeight,
        0,
        glSource.format,
        glSource.type,
        null,
      );
      let mipWidth = Math.max(source.pixelWidth >> 1, 1);
      let mipHeight = Math.max(source.pixelHeight >> 1, 1);
      for (let i = 1; i < source.mipLevelCount; i++) {
        gl.texImage2D(
          gl.TEXTURE_2D,
          i,
          glSource.internalFormat,
          mipWidth,
          mipHeight,
          0,
          glSource.format,
          glSource.type,
          null,
        );
        mipWidth = Math.max(mipWidth >> 1, 1);
        mipHeight = Math.max(mipHeight >> 1, 1);
      }
    }
    _initEmptyTexture3D(glSource, source) {
      let gl = this._gl;
      let is3d = glSource.target === gl.TEXTURE_3D;
      let width = source.pixelWidth;
      let height = source.pixelHeight;
      let depth = source.depthOrArrayLayers;
      for (let i = 0; i < source.mipLevelCount; i++) {
        gl.texImage3D(
          glSource.target,
          i,
          glSource.internalFormat,
          width,
          height,
          depth,
          0,
          glSource.format,
          glSource.type,
          null,
        );
        width = Math.max(width >> 1, 1);
        height = Math.max(height >> 1, 1);
        if (is3d) {
          depth = Math.max(depth >> 1, 1);
        }
      }
    }
    _initEmptyTextureCube(glSource, source) {
      let gl = this._gl;
      let faceCount = 6;
      for (let i = 0; i < faceCount; i++)
        gl.texImage2D(
          gl.TEXTURE_CUBE_MAP_POSITIVE_X + i,
          0,
          glSource.internalFormat,
          source.pixelWidth,
          source.pixelHeight,
          0,
          glSource.format,
          glSource.type,
          null,
        );
      let mipWidth = Math.max(source.pixelWidth >> 1, 1);
      let mipHeight = Math.max(source.pixelHeight >> 1, 1);
      for (let i = 1; i < source.mipLevelCount; i++) {
        for (let j = 0; j < faceCount; j++)
          gl.texImage2D(
            gl.TEXTURE_CUBE_MAP_POSITIVE_X + j,
            i,
            glSource.internalFormat,
            mipWidth,
            mipHeight,
            0,
            glSource.format,
            glSource.type,
            null,
          );
        mipWidth = Math.max(mipWidth >> 1, 1);
        mipHeight = Math.max(mipHeight >> 1, 1);
      }
    }
    _applyMipRange(glSource, source) {
      if (this._renderer.context.webGLVersion !== 2 || source.mipLevelCount <= 1) return;
      let gl = this._gl;
      let maxLevel = Math.max((source.mipLevelCount | 0) - 1, 0);
      gl.texParameteri(glSource.target, gl.TEXTURE_BASE_LEVEL, 0);
      gl.texParameteri(glSource.target, gl.TEXTURE_MAX_LEVEL, maxLevel);
    }
    _initSampler(style) {
      let gl = this._gl;
      let sampler = this._gl.createSampler();
      this._glSamplers[style._resourceId] = sampler;
      applyStyleParams(
        style,
        gl,
        this._boundTextures[this._activeTextureLocation].mipLevelCount > 1,
        this._renderer.context.extensions.anisotropicFiltering,
        "samplerParameteri",
        sampler,
        false,
        true,
      );
      return this._glSamplers[style._resourceId];
    }
    _getGlSampler(style) {
      return this._glSamplers[style._resourceId] || this._initSampler(style);
    }
    getGlSource(source) {
      source._gcLastUsed = this._renderer.gc.now;
      return source._gpuData[this._renderer.uid] || this._initSource(source);
    }
    getMsaaRenderBuffer(source) {
      let gl = this._gl;
      let glSource = this.getGlSource(source);
      glSource.msaaRenderBuffer ?? (glSource.msaaRenderBuffer = gl.createRenderbuffer());
      if (glSource.msaaWidth !== source.pixelWidth || glSource.msaaHeight !== source.pixelHeight) {
        glSource.msaaWidth = source.pixelWidth;
        glSource.msaaHeight = source.pixelHeight;
        gl.bindRenderbuffer(gl.RENDERBUFFER, glSource.msaaRenderBuffer);
        gl.renderbufferStorageMultisample(
          gl.RENDERBUFFER,
          4,
          glSource.internalFormat,
          source.pixelWidth,
          source.pixelHeight,
        );
      }
      return glSource.msaaRenderBuffer;
    }
    generateCanvas(texture) {
      let { pixels, width: pixelWidth, height: pixelHeight } = this.getPixels(texture);
      let canvas = DOMAdapter.get().createCanvas();
      canvas.width = pixelWidth;
      canvas.height = pixelHeight;
      let context = canvas.getContext("2d");
      if (context) {
        let imageData = context.createImageData(pixelWidth, pixelHeight);
        imageData.data.set(pixels);
        context.putImageData(imageData, 0, 0);
      }
      return canvas;
    }
    getPixels(texture) {
      let resolution = texture.source.resolution;
      let frame = texture.frame;
      let width = Math.max(Math.round(frame.width * resolution), 1);
      let height = Math.max(Math.round(frame.height * resolution), 1);
      let uint8Array = new Uint8Array(GL_TEXTURE_BYTES_PER_PIXEL * width * height);
      let renderer = this._renderer;
      let renderTarget = renderer.renderTarget.getRenderTarget(texture);
      let gpuRenderTarget = renderer.renderTarget.getGpuRenderTarget(renderTarget);
      let gl = renderer.gl;
      renderer.renderTarget.adaptor.bindFramebuffer(gpuRenderTarget.resolveTargetFramebuffer);
      gl.readPixels(
        Math.round(frame.x * resolution),
        Math.round(frame.y * resolution),
        width,
        height,
        gl.RGBA,
        gl.UNSIGNED_BYTE,
        uint8Array,
      );
      return { pixels: new Uint8ClampedArray(uint8Array.buffer), width, height };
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
      let gl = this._gl;
      this._premultiplyAlpha = false;
      gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, this._premultiplyAlpha);
    }
  };
  GlTextureSystem.extension = { type: [ExtensionType.WebGLSystem], name: "texture" };
  GlTextureSystem.uploadExtensions = Object.create(null);
  GlTextureSystemExport = GlTextureSystem;
  extensions.handleByMap(ExtensionType.TextureUploaderWebGL, GlTextureSystemExport.uploadExtensions);
});
