var sharedTextDecoder = new TextDecoder();
var FetchAssetLoader = class extends EventDispatcherWrapper {
  constructor(t, r = -1) {
    super();
    this._mimeType = t;
    this._id = r;
  }
  static {
    __name(this, "FetchAssetLoader");
  }
  _request = null;
  _content = null;
  _bytes = new ByteArray();
  _bytesLoaded = 0;
  _bytesTotal = 0;
  _errorCode = 0;
  _abortController = null;
  _image = null;
  get url() {
    return this._request?.url ?? null;
  }
  get content() {
    return this._content;
  }
  get bytes() {
    return this._bytes;
  }
  get mimeType() {
    return this._mimeType;
  }
  get bytesLoaded() {
    return this._bytesLoaded;
  }
  get bytesTotal() {
    return this._bytesTotal;
  }
  get errorCode() {
    return this._errorCode;
  }
  get id() {
    return this._id;
  }
  load(t) {
    this._request = t;
    this._abortController = new AbortController();
    this.dispatchEvent(new AssetLoaderEvent(AssetLoaderEvent.ASSET_LOADER_EVENT_OPEN, this._errorCode));
    if (
      (this._mimeType === "image/png" || this._mimeType === "image/jpeg" || this._mimeType === "image/gif") &&
      typeof Image < "u"
    ) {
      this.loadImageElement(t.url);
      return;
    }
    this.fetchContent(this._abortController.signal);
  }
  dispose() {
    if (!this.disposed) {
      this._abortController?.abort();
      this._abortController = null;
      this.clearImage();
      this._request = null;
      this._content = null;
      this._bytes.clear();
      super.dispose();
    }
  }
  loadImageElement(t) {
    this.clearImage();
    let r = new Image();
    this._image = r;
    r.crossOrigin = "anonymous";
    r.onload = () => {
      try {
        let a = document.createElement("canvas");
        a.width = r.naturalWidth;
        a.height = r.naturalHeight;
        let s = a.getContext("2d");
        if (s == null) throw new Error("Bitmap loading requires a 2D canvas.");
        s.drawImage(r, 0, 0);
        let o = s.getImageData(0, 0, a.width, a.height);
        this._bytes = ByteArray.fromBytesCopy(encodePng({ width: a.width, height: a.height, data: o.data }));
        this._content = new Bitmap(BitmapData.fromRgbaBytes(a.width, a.height, o.data));
        this._bytesLoaded = this._bytes.length;
        this._bytesTotal = this._bytes.length;
        this._errorCode = 0;
      } catch {
        this.clearImage();
        this._errorCode = 500;
        this.dispatchEvent(new AssetLoaderEvent(AssetLoaderEvent.ASSET_LOADER_EVENT_ERROR, this._errorCode));
        return;
      }
      this.clearImage();
      this.dispatchEvent(new AssetLoaderEvent(AssetLoaderEvent.ASSET_LOADER_EVENT_PROGRESS, 0));
      this.dispatchEvent(new AssetLoaderEvent(AssetLoaderEvent.ASSET_LOADER_EVENT_COMPLETE, 0));
    };
    r.onerror = () => {
      this.clearImage();
      this._errorCode = 500;
      this.dispatchEvent(new AssetLoaderEvent(AssetLoaderEvent.ASSET_LOADER_EVENT_ERROR, this._errorCode));
    };
    // patch 072-https-images
    let address = resolveHttpRequestUrl(t);
    if (location.protocol === "https:") address = address.replace(/^http:\/\//, "https://");
    // end patch 072-https-images
    // patch 070-group-badges
    ocBadges.source(address)
      // patch 075-asset-cache
      .then(async (a) => {
        if (a !== address) return a;
        const link = await ocAssetCache.url(a, r);
        if (this._image !== r && link !== a) URL.revokeObjectURL(link);
        return link;
      })
      // end patch 075-asset-cache
      .then((a) => {
        if (this._image === r) r.src = a;
      });
    // end patch 070-group-badges
  }
  clearImage() {
    if (this._image != null) {
      this._image.onload = null;
      this._image.onerror = null;
      this._image.removeAttribute("src");
      this._image = null;
    }
  }
  async fetchContent(t) {
    if (this._request?.url == null) {
      this._errorCode = 400;
      this.dispatchEvent(new AssetLoaderEvent(AssetLoaderEvent.ASSET_LOADER_EVENT_ERROR, this._errorCode));
      return;
    }
    try {
      let r = await fetch(resolveHttpRequestUrl(this._request.url), { signal: t });
      let a = new Uint8Array(await r.arrayBuffer());
      this._errorCode = r.ok ? 0 : r.status;
      this._mimeType = normalizeMimeType(this._mimeType || r.headers.get("content-type") || "application/octet-stream");
      this._bytes = ByteArray.wrapBytes(a);
      this._bytesLoaded = a.length;
      this._bytesTotal = a.length;
      this._content = decodeFetchedContent(this._mimeType, a, this._bytes);
      this.dispatchEvent(new AssetLoaderEvent(AssetLoaderEvent.ASSET_LOADER_EVENT_STATUS, r.status));
      this.dispatchEvent(new AssetLoaderEvent(AssetLoaderEvent.ASSET_LOADER_EVENT_PROGRESS, r.status));
      if (!r.ok) {
        this.dispatchEvent(new AssetLoaderEvent(AssetLoaderEvent.ASSET_LOADER_EVENT_ERROR, r.status));
        return;
      }
      this.dispatchEvent(new AssetLoaderEvent(AssetLoaderEvent.ASSET_LOADER_EVENT_COMPLETE, r.status));
    } catch (r) {
      this._errorCode = r instanceof DOMException && r.name === "AbortError" ? 499 : 500;
      this.dispatchEvent(new AssetLoaderEvent(AssetLoaderEvent.ASSET_LOADER_EVENT_ERROR, this._errorCode));
    }
  }
};
