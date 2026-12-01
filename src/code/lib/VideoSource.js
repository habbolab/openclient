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
    constructor(e) {
      super(e);
      this.isReady = false;
      this.uploadMethodId = "video";
      e = { ...VideoSource.defaultOptions, ...e };
      this._autoUpdate = true;
      this._isConnectedToTicker = false;
      this._updateFPS = e.updateFPS || 0;
      this._msToNextUpdate = 0;
      this.autoPlay = e.autoPlay !== false;
      this.alphaMode = e.alphaMode ?? "premultiply-alpha-on-upload";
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
      if (e.autoLoad !== false) {
        this.load();
      }
    }
    updateFrame() {
      if (!this.destroyed) {
        if (this._updateFPS) {
          let e = TickerExport.shared.elapsedMS * this.resource.playbackRate;
          this._msToNextUpdate = Math.floor(this._msToNextUpdate - e);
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
      let e = this.resource;
      let t = this.options;
      if ((e.readyState === e.HAVE_ENOUGH_DATA || e.readyState === e.HAVE_FUTURE_DATA) && e.width && e.height) {
        e.complete = true;
      }
      e.addEventListener("play", this._onPlayStart);
      e.addEventListener("pause", this._onPlayStop);
      e.addEventListener("seeked", this._onSeeked);
      if (this._isSourceReady()) {
        this._mediaReady();
      } else {
        if (!t.preload) {
          e.addEventListener("canplay", this._onCanPlay);
        }
        e.addEventListener("canplaythrough", this._onCanPlayThrough);
        e.addEventListener("error", this._onError, true);
      }
      if (!this.isValid) {
        e.addEventListener("loadedmetadata", this._onLoadedMetadata);
      }
      this.alphaMode = await detectVideoAlphaMode();
      this._load = new Promise((r, a) => {
        if (this.isValid) {
          r(this);
        } else {
          this._resolve = r;
          this._reject = a;
          if (t.preloadTimeoutMs !== void 0) {
            this._preloadTimeout = setTimeout(() => {
              this._onError(new ErrorEvent(`Preload exceeded timeout of ${t.preloadTimeoutMs}ms`));
            });
          }
          e.load();
        }
      });
      return this._load;
    }
    _onError(e) {
      this.resource.removeEventListener("error", this._onError, true);
      this.emit("error", e);
      if (this._reject) {
        this._reject(e);
        this._reject = null;
        this._resolve = null;
      }
    }
    _isSourcePlaying() {
      let e = this.resource;
      return !e.paused && !e.ended;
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
      let e = this.resource;
      if (this.isValid) {
        this.isReady = true;
        this.resize(e.videoWidth, e.videoHeight);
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
      let e = this.resource;
      if (e) {
        e.removeEventListener("play", this._onPlayStart);
        e.removeEventListener("pause", this._onPlayStop);
        e.removeEventListener("seeked", this._onSeeked);
        e.removeEventListener("canplay", this._onCanPlay);
        e.removeEventListener("canplaythrough", this._onCanPlayThrough);
        e.removeEventListener("loadedmetadata", this._onLoadedMetadata);
        e.removeEventListener("error", this._onError, true);
        e.pause();
        e.src = "";
        e.load();
      }
      super.destroy();
    }
    get autoUpdate() {
      return this._autoUpdate;
    }
    set autoUpdate(e) {
      if (e !== this._autoUpdate) {
        this._autoUpdate = e;
        this._configureAutoUpdate();
      }
    }
    get updateFPS() {
      return this._updateFPS;
    }
    set updateFPS(e) {
      if (e !== this._updateFPS) {
        this._updateFPS = e;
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
    static test(e) {
      return globalThis.HTMLVideoElement && e instanceof HTMLVideoElement;
    }
  };
  VideoSource.extension = ExtensionType.TextureSource;
  VideoSource.defaultOptions = {
    ...TextureSourceRef.defaultOptions,
    autoLoad: true,
    autoPlay: true,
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
