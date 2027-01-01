var VideoSource;
var VideoSourceExport;
var initVideoSource = __esm(() => {
  "use strict";

  initExtensions();
  initTicker();
  initDetectVideoAlphaMode();
  initTextureSource();
  VideoSource = class VideoSource extends TextureSourceRef {
    static {
      __name(this, "_VideoSource");
    }
    constructor(options) {
      super(options);
      this.isReady = false;
      this.uploadMethodId = "video";
      options = { ...VideoSource.defaultOptions, ...options };
      this._autoUpdate = options.autoUpdate !== false;
      this._isConnectedToTicker = false;
      this._updateFPS = options.updateFPS || 0;
      this._msToNextUpdate = 0;
      this.autoPlay = options.autoPlay !== false;
      this.alphaMode = options.alphaMode ?? "premultiply-alpha-on-upload";
      this._videoFrameRequestCallback = this._videoFrameRequestCallback.bind(this);
      this._videoFrameRequestCallbackHandle = null;
      this._load = null;
      this._resolve = null;
      this._reject = null;
      this._onCanPlay = this._onCanPlay.bind(this);
      this._onCanPlayThrough = this._onCanPlayThrough.bind(this);
      this._onError = this._onError.bind(this);
      this._onPlayStart = this._onPlayStart.bind(this);
      this._onPlayStop = this._onPlayStop.bind(this);
      this._onSeeked = this._onSeeked.bind(this);
      this._onLoadedMetadata = this._onLoadedMetadata.bind(this);
      if (options.autoLoad !== false) {
        this.load();
      }
    }
    updateFrame() {
      if (!this.destroyed) {
        if (this._updateFPS) {
          let scaledElapsedMs = TickerExport.shared.elapsedMS * this.resource.playbackRate;
          this._msToNextUpdate = Math.floor(this._msToNextUpdate - scaledElapsedMs);
        }
        if (!this._updateFPS || this._msToNextUpdate <= 0) {
          this._msToNextUpdate = this._updateFPS ? Math.floor(1e3 / this._updateFPS) : 0;
        }
        if (this.isValid) {
          this.update();
        }
      }
    }
    _videoFrameRequestCallback() {
      this.updateFrame();
      if (this.destroyed) {
        this._videoFrameRequestCallbackHandle = null;
      } else {
        this._videoFrameRequestCallbackHandle = this.resource.requestVideoFrameCallback(
          this._videoFrameRequestCallback,
        );
      }
    }
    get isValid() {
      return !!this.resource.videoWidth && !!this.resource.videoHeight;
    }
    async load() {
      if (this._load) return this._load;
      let resource = this.resource;
      let options = this.options;
      if (
        (resource.readyState === resource.HAVE_ENOUGH_DATA || resource.readyState === resource.HAVE_FUTURE_DATA) &&
        resource.width &&
        resource.height
      ) {
        resource.complete = true;
      }
      resource.addEventListener("play", this._onPlayStart);
      resource.addEventListener("pause", this._onPlayStop);
      resource.addEventListener("seeked", this._onSeeked);
      if (this._isSourceReady()) {
        this._mediaReady();
      } else {
        if (!options.preload) {
          resource.addEventListener("canplay", this._onCanPlay);
        }
        resource.addEventListener("canplaythrough", this._onCanPlayThrough);
        resource.addEventListener("error", this._onError, true);
      }
      if (!this.isValid) {
        resource.addEventListener("loadedmetadata", this._onLoadedMetadata);
      }
      this.alphaMode = await detectVideoAlphaMode();
      this._load = new Promise((resolve, reject) => {
        if (this.isValid) {
          resolve(this);
        } else {
          this._resolve = resolve;
          this._reject = reject;
          if (options.preloadTimeoutMs !== void 0) {
            this._preloadTimeout = setTimeout(() => {
              this._onError(new ErrorEvent(`Preload exceeded timeout of ${options.preloadTimeoutMs}ms`));
            });
          }
          resource.load();
        }
      });
      return this._load;
    }
    _onError(event) {
      this.resource.removeEventListener("error", this._onError, true);
      this.emit("error", event);
      if (this._reject) {
        this._reject(event);
        this._reject = null;
        this._resolve = null;
      }
    }
    _isSourcePlaying() {
      let resource = this.resource;
      return !resource.paused && !resource.ended;
    }
    _isSourceReady() {
      return this.resource.readyState > 2;
    }
    _onPlayStart() {
      this._configureAutoUpdate();
    }
    _onPlayStop() {
      this._configureAutoUpdate();
    }
    _onSeeked() {
      if (this._autoUpdate && !this._isSourcePlaying()) {
        this._msToNextUpdate = 0;
        this.updateFrame();
        this._msToNextUpdate = 0;
      }
    }
    _onLoadedMetadata() {
      if (this.isValid) {
        this._mediaReady();
      }
    }
    _onCanPlay() {
      this.resource.removeEventListener("canplay", this._onCanPlay);
      this._mediaReady();
    }
    _onCanPlayThrough() {
      this.resource.removeEventListener("canplaythrough", this._onCanPlayThrough);
      if (this._preloadTimeout) {
        clearTimeout(this._preloadTimeout);
        this._preloadTimeout = void 0;
      }
      this._mediaReady();
    }
    _mediaReady() {
      let resource = this.resource;
      if (this.isValid) {
        this.isReady = true;
        this.resize(resource.videoWidth, resource.videoHeight);
      }
      this._msToNextUpdate = 0;
      this.updateFrame();
      this._msToNextUpdate = 0;
      if (this._resolve && this.isValid) {
        this._resolve(this);
        this._resolve = null;
        this._reject = null;
      }
      if (this._isSourcePlaying()) {
        this._onPlayStart();
      } else {
        if (this.autoPlay) {
          this.resource.play();
        }
      }
    }
    destroy() {
      this._configureAutoUpdate();
      let resource = this.resource;
      if (resource) {
        resource.removeEventListener("play", this._onPlayStart);
        resource.removeEventListener("pause", this._onPlayStop);
        resource.removeEventListener("seeked", this._onSeeked);
        resource.removeEventListener("canplay", this._onCanPlay);
        resource.removeEventListener("canplaythrough", this._onCanPlayThrough);
        resource.removeEventListener("loadedmetadata", this._onLoadedMetadata);
        resource.removeEventListener("error", this._onError, true);
        resource.pause();
        resource.src = "";
        resource.load();
      }
      super.destroy();
    }
    get autoUpdate() {
      return this._autoUpdate;
    }
    set autoUpdate(autoUpdate) {
      if (autoUpdate !== this._autoUpdate) {
        this._autoUpdate = autoUpdate;
        this._configureAutoUpdate();
      }
    }
    get updateFPS() {
      return this._updateFPS;
    }
    set updateFPS(updateFPS) {
      if (updateFPS !== this._updateFPS) {
        this._updateFPS = updateFPS;
        this._configureAutoUpdate();
      }
    }
    _configureAutoUpdate() {
      if (this._autoUpdate && this._isSourcePlaying()) {
        if (!this._updateFPS && this.resource.requestVideoFrameCallback) {
          if (this._isConnectedToTicker) {
            TickerExport.shared.remove(this.updateFrame, this);
            this._isConnectedToTicker = false;
            this._msToNextUpdate = 0;
          }
          if (this._videoFrameRequestCallbackHandle === null) {
            this._videoFrameRequestCallbackHandle = this.resource.requestVideoFrameCallback(
              this._videoFrameRequestCallback,
            );
          }
        } else {
          if (this._videoFrameRequestCallbackHandle !== null) {
            this.resource.cancelVideoFrameCallback(this._videoFrameRequestCallbackHandle);
            this._videoFrameRequestCallbackHandle = null;
          }
          if (!this._isConnectedToTicker) {
            TickerExport.shared.add(this.updateFrame, this);
            this._isConnectedToTicker = true;
            this._msToNextUpdate = 0;
          }
        }
      } else {
        if (this._videoFrameRequestCallbackHandle !== null) {
          this.resource.cancelVideoFrameCallback(this._videoFrameRequestCallbackHandle);
          this._videoFrameRequestCallbackHandle = null;
        }
        if (this._isConnectedToTicker) {
          TickerExport.shared.remove(this.updateFrame, this);
          this._isConnectedToTicker = false;
          this._msToNextUpdate = 0;
        }
      }
    }
    static test(resource) {
      return globalThis.HTMLVideoElement && resource instanceof HTMLVideoElement;
    }
  };
  VideoSource.extension = ExtensionType.TextureSource;
  VideoSource.defaultOptions = {
    ...TextureSourceRef.defaultOptions,
    autoLoad: true,
    autoPlay: true,
    autoUpdate: true,
    updateFPS: 0,
    crossorigin: true,
    loop: false,
    muted: true,
    playsinline: true,
    preload: false,
  };
  VideoSource.MIME_TYPES = { ogv: "video/ogg", mov: "video/quicktime", m4v: "video/mp4" };
  VideoSourceExport = VideoSource;
});
