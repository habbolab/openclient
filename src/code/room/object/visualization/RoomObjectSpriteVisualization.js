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
  set assetCollection(e) {
    if (this._assetCollection != null) {
      this._assetCollection.removeReference();
    }
    this._assetCollection = e;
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
    let t = new RoomObjectSprite();
    if (e >= this._sprites.length) {
      this._sprites.push(t);
    } else {
      this._sprites.splice(Math.max(0, e), 0, t);
    }
    return t;
  }
  removeSprite(e) {
    let t = this._sprites.indexOf(e);
    if (t === -1) throw new Error("Trying to remove non-existing sprite!");
    this._sprites.splice(t, 1)[0]?.dispose();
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
  set object(e) {
    this._object = e;
  }
  update(e, t, r, a) {}
  increaseUpdateId() {
    this._updateId++;
  }
  reset() {
    this._objectUpdateId = 4294967295;
    this._modelUpdateId = 4294967295;
    this._visualizationScale = -1;
  }
  initialize(e) {
    return false;
  }
  get image() {
    return this.getImage(0, -1);
  }
  getImage(e, t) {
    let r = new FlashRectangle();
    let a = [];
    let s = false;
    for (let f = 0; f < this.spriteCount; f++) {
      let l = this.getSprite(f);
      if (l == null || !l.visible) continue;
      let b = this.getSpriteImageData(l);
      if (b == null) continue;
      let _ = b.bitmapData;
      let u = l.offsetX - b.filterPaddingX;
      let p = l.offsetY - b.filterPaddingY;
      let m = u + _.width;
      let v = p + _.height;
      a.push(b);
      if (!s) {
        r.left = u;
        r.top = p;
        r.right = m;
        r.bottom = v;
        s = true;
        continue;
      }
      if (u < r.left) {
        r.left = u;
      }
      if (p < r.top) {
        r.top = p;
      }
      if (m > r.right) {
        r.right = m;
      }
      if (v > r.bottom) {
        r.bottom = v;
      }
    }
    if (!s || r.width * r.height === 0) return null;
    if (a.length > 1) {
      a.sort((f, l) => f.sourceSprite.relativeDepth - l.sourceSprite.relativeDepth);
      a.reverse();
    }
    let o;
    try {
      o = new BitmapData(r.width, r.height, true, e);
    } catch {
      return new BitmapData(1, 1, true, 0);
    }
    let d = new FlashMatrix();
    let c = new ColorTransform();
    for (let f of a)
      try {
        let l = f.sourceSprite;
        let b = f.bitmapData;
        if (b == null) continue;
        let _ = l.color;
        let u = _ >> 16;
        let p = (_ >> 8) & 255;
        let m = _ & 255;
        let v = null;
        if (u < 255 || p < 255 || m < 255) {
          c.redMultiplier = this.normalizeColourComponent(u);
          c.greenMultiplier = this.normalizeColourComponent(p);
          c.blueMultiplier = this.normalizeColourComponent(m);
          c.alphaMultiplier = f.alphaApplied ? 1 : this.normalizeColourComponent(l.alpha);
          v = c;
        } else {
          if (l.alpha < 255 && !f.alphaApplied) {
            c.redMultiplier = 1;
            c.greenMultiplier = 1;
            c.blueMultiplier = 1;
            c.alphaMultiplier = this.normalizeColourComponent(l.alpha);
            v = c;
          }
        }
        if (e === 0 && l.blendMode === BlendMode.ADD) {
          b = this.convertAdditiveBitmap(b);
        }
        d.identity();
        if (l.flipH) {
          d.scale(-1, 1);
          d.translate(l.width, 0);
        }
        if (l.flipV) {
          d.scale(1, -1);
          d.translate(0, l.height);
        }
        d.translate(l.offsetX - f.filterPaddingX - r.left, l.offsetY - f.filterPaddingY - r.top);
        o.draw(b, d, v, l.blendMode, null, false);
      } catch {
        continue;
      }
    return o;
  }
  get boundingRectangle() {
    let e = new FlashRectangle();
    let t = false;
    for (let r = 0; r < this.spriteCount; r++) {
      let a = this.getSprite(r);
      if (a == null || !a.visible || (a.asset == null && a.nativeTexture == null)) continue;
      let s = a.offsetX;
      let o = a.offsetY;
      if (!t) {
        e.left = s;
        e.top = o;
        e.right = s + a.width;
        e.bottom = o + a.height;
        t = true;
        continue;
      }
      if (s < e.left) {
        e.left = s;
      }
      if (o < e.top) {
        e.top = o;
      }
      if (s + a.width > e.right) {
        e.right = s + a.width;
      }
      if (o + a.height > e.bottom) {
        e.bottom = o + a.height;
      }
    }
    return e;
  }
  normalizeColourComponent(e) {
    return Math.max(0, Math.min(255, e)) / 255;
  }
  getSpriteImageData(e) {
    let t = this.resolveSpriteAsset(e);
    if (t == null) return null;
    let r = this.getSupportedFilters(e.filters);
    if (r.length === 0)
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
    let { filterPaddingX: s, filterPaddingY: o } = this.getFilterPadding(r);
    let d;
    try {
      d = new BitmapData(t.width + s * 2, t.height + o * 2, true, 0);
    } catch {
      return { sourceSprite: e, bitmapData: t, filterPaddingX: 0, filterPaddingY: 0, alphaApplied: false };
    }
    let c = new FlashMatrix();
    c.translate(s, o);
    d.draw(t, c);
    for (let f of r) d.applyFilter(d, d.rect, RoomObjectSpriteVisualization.FILTER_ORIGIN, f);
    return { sourceSprite: e, bitmapData: d, filterPaddingX: s, filterPaddingY: o, alphaApplied: false };
  }
  resolveSpriteAsset(e) {
    let t = e.asset;
    if (t != null) return t;
    let r = e.assetName;
    if (r !== "") {
      let d = (this._assetCollection?.getAsset(r) ?? null)?.asset?.content;
      if (d != null) {
        e.asset = d;
        return d;
      }
    }
    let a = e.libraryAssetName;
    if (a !== "") {
      let d = this._assetCollection?.assetLibrary?.getAssetByName(a)?.content;
      if (d != null) {
        e.asset = d;
        return d;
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
    let a = r.getContext("2d");
    if (a == null || !("getImageData" in a)) return null;
    let s = Math.max(1, Math.round(r.width || e.width));
    let o = Math.max(1, Math.round(r.height || e.height));
    let d = a.getImageData(0, 0, s, o);
    let c = BitmapData.fromRgbaBytes(s, o, d.data);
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
    let t = getApplicationRenderer();
    let r = t
      ? extractRendererCanvas(t, { target: e, resolution: 1, antialias: false, clearColor: "#00000000" })
      : null;
    if (r != null) {
      let s = r.getContext("2d");
      if (s != null && "getImageData" in s) {
        let o = Math.max(1, Math.round(e.width));
        let d = Math.max(1, Math.round(e.height));
        let c = s.getImageData(0, 0, o, d);
        return BitmapData.fromRgbaBytes(o, d, c.data);
      }
    }
    let a = extractTexturePixels(e)?.pixels ?? null;
    return a == null
      ? null
      : BitmapData.fromRgbaBytes(Math.max(1, Math.round(e.width)), Math.max(1, Math.round(e.height)), a);
  }
  convertAdditiveBitmap(e) {
    try {
      let t = new BitmapData(e.width, e.height, true);
      let r = e.getVector(e.rect);
      for (let a = 0; a < r.length; a++) {
        let s = r[a] ?? 0;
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
        r[a] = s >>> 0;
      }
      t.setVector(t.rect, r);
      return t;
    } catch {
      return new BitmapData(1, 1, true);
    }
  }
};
