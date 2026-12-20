var RoomObjectSpriteVisualization = class RoomObjectSpriteVisualization {
  static {
    __name(this, "RoomObjectSpriteVisualization");
  }
  static NAME_SEPARATOR = "_";
  static ICON_LAYER_ID = "_icon_";
  static FILTER_ORIGIN = new FlashPoint(0, 0);
  static _nextInstanceId = 0;
  _objectUpdateId = -1;
  _modelUpdateId = -1;
  _visualizationScale = -1;
  _sprites = [];
  _object = null;
  _assetCollection = null;
  instanceId = RoomObjectSpriteVisualization._nextInstanceId++;
  _updateId = 0;
  dispose() {
    this.clearSprites();
    this._object = null;
    this.assetCollection = null;
  }
  get assetCollection() {
    return this._assetCollection;
  }
  set assetCollection(assetCollection) {
    if (this._assetCollection != null) {
      this._assetCollection.removeReference();
    }
    this._assetCollection = assetCollection;
    if (this._assetCollection != null) {
      this._assetCollection.addReference();
    }
  }
  setExternalBaseUrls(e, t, r) {}
  get updateId() {
    return this._updateId;
  }
  createSprites(e) {
    for (; this._sprites.length > e;) this._sprites.pop()?.dispose();
    for (; this._sprites.length < e;) this._sprites.push(new RoomObjectSprite());
  }
  clearSprites() {
    for (; this._sprites.length > 0;) this._sprites.pop()?.dispose();
  }
  addSprite() {
    return this.addSpriteAt(this._sprites.length);
  }
  addSpriteAt(e) {
    let roomObjectSprite = new RoomObjectSprite();
    if (e >= this._sprites.length) {
      this._sprites.push(roomObjectSprite);
    } else {
      this._sprites.splice(Math.max(0, e), 0, roomObjectSprite);
    }
    return roomObjectSprite;
  }
  removeSprite(roomObjectSprite) {
    let index = this._sprites.indexOf(roomObjectSprite);
    if (index === -1) throw new Error("Trying to remove non-existing sprite!");
    this._sprites.splice(index, 1)[0]?.dispose();
  }
  get spriteCount() {
    return this._sprites.length;
  }
  getSprite(e) {
    return e >= 0 && e < this._sprites.length ? (this._sprites[e] ?? null) : null;
  }
  getSpriteList() {
    return null;
  }
  get object() {
    return this._object;
  }
  set object(object) {
    this._object = object;
  }
  update(roomGeometry, t, r, a) {}
  increaseUpdateId() {
    this._updateId++;
  }
  reset() {
    this._objectUpdateId = 4294967295;
    this._modelUpdateId = 4294967295;
    this._visualizationScale = -1;
  }
  initialize(roomObjectVisualizationData) {
    return false;
  }
  get image() {
    return this.getImage(0, -1);
  }
  getImage(e, t) {
    let flashRectangle = new FlashRectangle();
    let a = [];
    let s = false;
    for (let i = 0; i < this.spriteCount; i++) {
      let sprite = this.getSprite(i);
      if (sprite == null || !sprite.visible) continue;
      let spriteImageData = this.getSpriteImageData(sprite);
      if (spriteImageData == null) continue;
      let bitmapData = spriteImageData.bitmapData;
      let u = sprite.offsetX - spriteImageData.filterPaddingX;
      let p = sprite.offsetY - spriteImageData.filterPaddingY;
      let m = u + bitmapData.width;
      let v = p + bitmapData.height;
      a.push(spriteImageData);
      if (!s) {
        flashRectangle.left = u;
        flashRectangle.top = p;
        flashRectangle.right = m;
        flashRectangle.bottom = v;
        s = true;
        continue;
      }
      if (u < flashRectangle.left) {
        flashRectangle.left = u;
      }
      if (p < flashRectangle.top) {
        flashRectangle.top = p;
      }
      if (m > flashRectangle.right) {
        flashRectangle.right = m;
      }
      if (v > flashRectangle.bottom) {
        flashRectangle.bottom = v;
      }
    }
    if (!s || flashRectangle.width * flashRectangle.height === 0) return null;
    if (a.length > 1) {
      a.sort((f, l) => f.sourceSprite.relativeDepth - l.sourceSprite.relativeDepth);
      a.reverse();
    }
    let o;
    try {
      o = new BitmapData(flashRectangle.width, flashRectangle.height, true, e);
    } catch {
      return new BitmapData(1, 1, true, 0);
    }
    let flashMatrix = new FlashMatrix();
    let colorTransform = new ColorTransform();
    for (let f of a)
      try {
        let sourceSprite = f.sourceSprite;
        let b = f.bitmapData;
        if (b == null) continue;
        let color = sourceSprite.color;
        let u = color >> 16;
        let p = (color >> 8) & 255;
        let m = color & 255;
        let v = null;
        if (u < 255 || p < 255 || m < 255) {
          colorTransform.redMultiplier = this.normalizeColourComponent(u);
          colorTransform.greenMultiplier = this.normalizeColourComponent(p);
          colorTransform.blueMultiplier = this.normalizeColourComponent(m);
          colorTransform.alphaMultiplier = f.alphaApplied ? 1 : this.normalizeColourComponent(sourceSprite.alpha);
          v = colorTransform;
        } else {
          if (sourceSprite.alpha < 255 && !f.alphaApplied) {
            colorTransform.redMultiplier = 1;
            colorTransform.greenMultiplier = 1;
            colorTransform.blueMultiplier = 1;
            colorTransform.alphaMultiplier = this.normalizeColourComponent(sourceSprite.alpha);
            v = colorTransform;
          }
        }
        if (e === 0 && sourceSprite.blendMode === BlendMode.ADD) {
          b = this.convertAdditiveBitmap(b);
        }
        flashMatrix.identity();
        if (sourceSprite.flipH) {
          flashMatrix.scale(-1, 1);
          flashMatrix.translate(sourceSprite.width, 0);
        }
        if (sourceSprite.flipV) {
          flashMatrix.scale(1, -1);
          flashMatrix.translate(0, sourceSprite.height);
        }
        flashMatrix.translate(
          sourceSprite.offsetX - f.filterPaddingX - flashRectangle.left,
          sourceSprite.offsetY - f.filterPaddingY - flashRectangle.top,
        );
        o.draw(b, flashMatrix, v, sourceSprite.blendMode, null, false);
      } catch {
        continue;
      }
    return o;
  }
  get boundingRectangle() {
    let flashRectangle = new FlashRectangle();
    let t = false;
    for (let i = 0; i < this.spriteCount; i++) {
      let sprite = this.getSprite(i);
      if (sprite == null || !sprite.visible || (sprite.asset == null && sprite.nativeTexture == null)) continue;
      let offsetX = sprite.offsetX;
      let offsetY = sprite.offsetY;
      if (!t) {
        flashRectangle.left = offsetX;
        flashRectangle.top = offsetY;
        flashRectangle.right = offsetX + sprite.width;
        flashRectangle.bottom = offsetY + sprite.height;
        t = true;
        continue;
      }
      if (offsetX < flashRectangle.left) {
        flashRectangle.left = offsetX;
      }
      if (offsetY < flashRectangle.top) {
        flashRectangle.top = offsetY;
      }
      if (offsetX + sprite.width > flashRectangle.right) {
        flashRectangle.right = offsetX + sprite.width;
      }
      if (offsetY + sprite.height > flashRectangle.bottom) {
        flashRectangle.bottom = offsetY + sprite.height;
      }
    }
    return flashRectangle;
  }
  normalizeColourComponent(e) {
    return Math.max(0, Math.min(255, e)) / 255;
  }
  getSpriteImageData(e) {
    let t = this.resolveSpriteAsset(e);
    if (t == null) return null;
    let supportedFilters = this.getSupportedFilters(e.filters);
    if (supportedFilters.length === 0)
      return { sourceSprite: e, bitmapData: t, filterPaddingX: 0, filterPaddingY: 0, alphaApplied: false };
    let a = this.renderFilteredBitmap(t, e.filters);
    if (a != null)
      return {
        sourceSprite: e,
        bitmapData: a.bitmapData,
        filterPaddingX: a.filterPaddingX,
        filterPaddingY: a.filterPaddingY,
        alphaApplied: false,
      };
    let { filterPaddingX: filterPadding, filterPaddingY: filterPadding2 } = this.getFilterPadding(supportedFilters);
    let d;
    try {
      d = new BitmapData(t.width + filterPadding * 2, t.height + filterPadding2 * 2, true, 0);
    } catch {
      return { sourceSprite: e, bitmapData: t, filterPaddingX: 0, filterPaddingY: 0, alphaApplied: false };
    }
    let flashMatrix = new FlashMatrix();
    flashMatrix.translate(filterPadding, filterPadding2);
    d.draw(t, flashMatrix);
    for (let f of supportedFilters) d.applyFilter(d, d.rect, RoomObjectSpriteVisualization.FILTER_ORIGIN, f);
    return {
      sourceSprite: e,
      bitmapData: d,
      filterPaddingX: filterPadding,
      filterPaddingY: filterPadding2,
      alphaApplied: false,
    };
  }
  resolveSpriteAsset(e) {
    let asset = e.asset;
    if (asset != null) return asset;
    let assetName = e.assetName;
    if (assetName !== "") {
      let content = (this._assetCollection?.getAsset(assetName) ?? null)?.asset?.content;
      if (content != null) {
        e.asset = content;
        return content;
      }
    }
    let libraryAssetName = e.libraryAssetName;
    if (libraryAssetName !== "") {
      let content = this._assetCollection?.assetLibrary?.getAssetByName(libraryAssetName)?.content;
      if (content != null) {
        e.asset = content;
        return content;
      }
    }
    let s = this.extractTextureBitmap(e.nativeTexture);
    if (s != null) {
      e.asset = s;
    }
    return s;
  }
  getSupportedFilters(e) {
    if (e == null || e.length === 0) return [];
    let t = [];
    for (let r of e)
      if (r instanceof FlashColorMatrixFilter || r instanceof GlowFilter) {
        t.push(r);
      }
    return t;
  }
  renderFilteredBitmap(e, t) {
    if (t == null || t.length === 0) return null;
    let r = renderFilteredCanvas(e.texture, t, 1);
    if (r == null) return null;
    let context = r.getContext("2d");
    if (context == null || !("getImageData" in context)) return null;
    let s = Math.max(1, Math.round(r.width || e.width));
    let o = Math.max(1, Math.round(r.height || e.height));
    let imageData = context.getImageData(0, 0, s, o);
    let c = BitmapData.fromRgbaBytes(s, o, imageData.data);
    let f = Math.max(0, Math.round((s - e.width) / 2));
    let l = Math.max(0, Math.round((o - e.height) / 2));
    return { bitmapData: c, filterPaddingX: f, filterPaddingY: l };
  }
  getFilterPadding(e) {
    let t = 0;
    let r = 0;
    for (let a of e) {
      if (!(a instanceof GlowFilter)) continue;
      let s = Math.max(1, a.quality);
      let o = Math.max(1, a.strength);
      t = Math.max(t, Math.ceil(a.blurX + s + o));
      r = Math.max(r, Math.ceil(a.blurY + s + o));
    }
    return { filterPaddingX: t, filterPaddingY: r };
  }
  extractTextureBitmap(e) {
    if (e == null) return null;
    let applicationRenderer = getApplicationRenderer();
    let r = applicationRenderer
      ? extractRendererCanvas(applicationRenderer, {
          target: e,
          resolution: 1,
          antialias: false,
          clearColor: "#00000000",
        })
      : null;
    if (r != null) {
      let context = r.getContext("2d");
      if (context != null && "getImageData" in context) {
        let o = Math.max(1, Math.round(e.width));
        let d = Math.max(1, Math.round(e.height));
        let imageData = context.getImageData(0, 0, o, d);
        return BitmapData.fromRgbaBytes(o, d, imageData.data);
      }
    }
    let pixels = extractTexturePixels(e)?.pixels ?? null;
    return pixels == null
      ? null
      : BitmapData.fromRgbaBytes(Math.max(1, Math.round(e.width)), Math.max(1, Math.round(e.height)), pixels);
  }
  convertAdditiveBitmap(e) {
    try {
      let bitmapData = new BitmapData(e.width, e.height, true);
      let vector = e.getVector(e.rect);
      for (let i = 0; i < vector.length; i++) {
        let s = vector[i] ?? 0;
        let o = (s >>> 24) & 255;
        let d = (s >>> 16) & 255;
        let c = (s >>> 8) & 255;
        let f = s & 255;
        let l = (d << 16) | (c << 8) | f;
        let b = ColorConverter.rgbToHSL(l);
        let _ = b & 255;
        if (_ <= 128) {
          let u = (b >> 16) & 255;
          let p = (b >> 8) & 255;
          o *= _ / 128;
          _ = 128;
          b = (u << 16) + (p << 8) + _;
          l = ColorConverter.hslToRGB(b);
          d = (l >>> 16) & 255;
          c = (l >>> 8) & 255;
          f = l & 255;
          s = (((o & 255) << 24) | (d << 16) | (c << 8) | f) >>> 0;
        }
        vector[i] = s >>> 0;
      }
      bitmapData.setVector(bitmapData.rect, vector);
      return bitmapData;
    } catch {
      return new BitmapData(1, 1, true);
    }
  }
};
