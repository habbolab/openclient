var GraphicAsset = class GraphicAsset {
  static {
    __name(this, "GraphicAsset");
  }
  static _pool = [];
  _assetName = "";
  _libraryAssetName = "";
  _asset = null;
  _flipH = false;
  _flipV = false;
  _usesPalette = false;
  _offsetX = 0;
  _offsetY = 0;
  _width = 0;
  _height = 0;
  _initialized = true;
  static allocate(assetName, libraryAssetName, soundAsset, flipH, flipV, offsetX, offsetY, usesPalette = false) {
    let graphicAsset = this._pool.pop() ?? new GraphicAsset();
    graphicAsset._assetName = assetName;
    graphicAsset._libraryAssetName = libraryAssetName;
    graphicAsset._asset = soundAsset instanceof BitmapDataAsset ? soundAsset : null;
    graphicAsset._flipH = flipH;
    graphicAsset._flipV = flipV;
    graphicAsset._offsetX = offsetX | 0;
    graphicAsset._offsetY = offsetY | 0;
    graphicAsset._usesPalette = usesPalette;
    graphicAsset._width = 0;
    graphicAsset._height = 0;
    graphicAsset._initialized = graphicAsset._asset == null;
    return graphicAsset;
  }
  recycle() {
    this._assetName = "";
    this._libraryAssetName = "";
    this._asset = null;
    this._flipH = false;
    this._flipV = false;
    this._usesPalette = false;
    this._offsetX = 0;
    this._offsetY = 0;
    this._width = 0;
    this._height = 0;
    this._initialized = true;
    GraphicAsset._pool.push(this);
  }
  get flipV() {
    return this._flipV;
  }
  get flipH() {
    return this._flipH;
  }
  get width() {
    this.initialize();
    return this._width;
  }
  get height() {
    this.initialize();
    return this._height;
  }
  get assetName() {
    return this._assetName;
  }
  get libraryAssetName() {
    return this._libraryAssetName;
  }
  get asset() {
    return this._asset;
  }
  get nativeTexture() {
    return this._asset?.nativeTexture ?? null;
  }
  get usesPalette() {
    return this._usesPalette;
  }
  get offsetX() {
    return this._flipH ? -(this.width + this._offsetX) : this._offsetX;
  }
  get offsetY() {
    return this._flipV ? -(this.height + this._offsetY) : this._offsetY;
  }
  get originalOffsetX() {
    return this._offsetX;
  }
  get originalOffsetY() {
    return this._offsetY;
  }
  initialize() {
    if (this._initialized || this._asset == null) return;
    let nativeTexture = this.nativeTexture;
    if (nativeTexture != null) {
      this._width = Math.round(nativeTexture.width);
      this._height = Math.round(nativeTexture.height);
      this._initialized = true;
      return;
    }
    let content = this._asset.content;
    if (content != null) {
      this._width = content.width;
      this._height = content.height;
    }
    this._initialized = true;
  }
};
