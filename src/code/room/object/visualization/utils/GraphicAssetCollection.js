var GraphicAssetCollection = class GraphicAssetCollection {
  static {
    __name(this, "GraphicAssetCollection");
  }
  static PALETTE_ASSET_DISPOSE_THRESHOLD = 10;
  static PALETTE_ATTRIBUTES = ["id", "source"];
  static USE_LAZY_ASSETS = false;
  _assets = new HabboMap();
  _assetLibrary = null;
  _palettes = new HabboMap();
  _paletteAssetNames = [];
  _paletteXMLs = new HabboMap();
  _referenceCount = 0;
  _lastReferenceTimeStamp = 0;
  _lazyAssetDefinitions = new globalThis.Map();
  dispose() {
    for (let e of this._palettes.getKeys()) this._palettes.getValue(e)?.dispose();
    this._palettes.reset();
    this._paletteXMLs.reset();
    this.disposePaletteAssets();
    this._paletteAssetNames = [];
    for (let e of this._assets.getKeys()) this._assets.getValue(e)?.recycle();
    this._assets.reset();
    this._lazyAssetDefinitions.clear();
    this._assetLibrary = null;
  }
  get assetLibrary() {
    return this._assetLibrary;
  }
  set assetLibrary(e) {
    this._assetLibrary = e;
  }
  addReference() {
    this._referenceCount++;
    this._lastReferenceTimeStamp = getTimer();
  }
  removeReference() {
    this._referenceCount--;
    if (this._referenceCount <= 0) {
      this._referenceCount = 0;
      this._lastReferenceTimeStamp = getTimer();
      this.disposePaletteAssets(false);
    }
  }
  getReferenceCount() {
    return this._referenceCount;
  }
  getLastReferenceTimeStamp() {
    return this._lastReferenceTimeStamp;
  }
  define(e) {
    if (e == null) return false;
    let t = this.getChildElements(e, "asset");
    let r = this.getChildElements(e, "palette");
    if (r.length > 0) {
      this.definePalettes(r);
    }
    if (GraphicAssetCollection.USE_LAZY_ASSETS) {
      this.defineAssetsLazy(t);
    } else {
      this.defineAssets(t);
    }
    return true;
  }
  getAsset(e) {
    let t = this._assets.getValue(e) ?? null;
    if (t != null) return t;
    let r = this._lazyAssetDefinitions.get(e) ?? null;
    if (r == null) return null;
    this._lazyAssetDefinitions.delete(e);
    let a = this.parseAssetDefinition(r);
    let s = a.source.length > 0 ? (this._assetLibrary?.getAssetByName(a.source) ?? null) : null;
    if (s == null) return null;
    if (this.createAsset(e, a.source, s, a.flipH, a.flipV, a.offsetX, a.offsetY, a.usesPalette))
      return this._assets.getValue(e) ?? null;
    let o = this.getAsset(e);
    return o != null &&
      o.assetName !== o.libraryAssetName &&
      this.replaceAsset(e, a.source, s, a.flipH, a.flipV, a.offsetX, a.offsetY, a.usesPalette)
      ? (this._assets.getValue(e) ?? null)
      : null;
  }
  getAssetWithPalette(e, t) {
    let r = `${e}@${t}`;
    let a = this.getAsset(r);
    if (a != null) return a;
    let s = this.getAsset(e);
    if (s == null || !s.usesPalette) return s;
    let o = `${s.libraryAssetName}@${t}`;
    let d = this.getLibraryAsset(o);
    if (d == null) {
      let c = this.getPalette(t);
      if (c == null) return s;
      let f = s.asset?.content;
      if (f == null) return null;
      let l = f.clone();
      c.colorizeBitmap(l);
      d = this.addLibraryAsset(o, l);
      if (d == null) {
        l.dispose();
        return null;
      }
    }
    this._paletteAssetNames.push(r);
    this.createAsset(r, o, d, s.flipH, s.flipV, s.originalOffsetX, s.originalOffsetY, false);
    a = this.getAsset(r);
    return a;
  }
  getPaletteNames() {
    return this._palettes.getKeys();
  }
  getPaletteColors(e) {
    let t = this.getPalette(e);
    return t != null ? [t.primaryColor, t.secondaryColor] : null;
  }
  getPaletteXML(e) {
    return this._paletteXMLs.getValue(e) ?? null;
  }
  addAsset(e, t, r, a = 0, s = 0, o = false, d = false) {
    if (e == null || t == null || this._assetLibrary == null) return false;
    let c = this.getLibraryAsset(e);
    if (c == null) {
      c = new BitmapDataAsset(this._assetLibrary.getAssetTypeDeclarationByClass(BitmapDataAsset));
      this._assetLibrary.setAsset(e, c);
      c.setUnknownContent(t);
      return this.createAsset(e, e, c, o, d, a, s, false);
    }
    if (!r) return false;
    let f = c.content;
    if (f != null && f !== t) {
      f.dispose();
    }
    c.setUnknownContent(t);
    return true;
  }
  disposeAsset(e) {
    let t = this._assets.remove(e);
    if (t != null) {
      let r = this.getLibraryAsset(t.libraryAssetName);
      if (r != null) {
        this._assetLibrary?.removeAsset(r);
        r.dispose();
      }
      t.recycle();
      return;
    }
    this._lazyAssetDefinitions.delete(e);
  }
  createAsset(e, t, r, a, s, o, d, c) {
    return this._assets.getValue(e) != null || this._lazyAssetDefinitions.has(e)
      ? false
      : (this._assets.add(e, GraphicAsset.allocate(e, t, r, a, s, o, d, c)), true);
  }
  replaceAsset(e, t, r, a, s, o, d, c) {
    let f = this._assets.remove(e);
    if (f != null) {
      f.recycle();
    } else {
      this._lazyAssetDefinitions.delete(e);
    }
    return this.createAsset(e, t, r, a, s, o, d, c);
  }
  defineAssetsLazy(e) {
    for (let t of e) {
      let r = this.getAttribute(t, "name");
      if (r.length > 0) {
        this._lazyAssetDefinitions.set(r, t);
      }
    }
  }
  defineAssets(e) {
    for (let t of e) {
      let r = this.getAttribute(t, "name");
      if (r.length === 0 || this._assetLibrary == null) continue;
      let a = this.parseAssetDefinition(t);
      let s = this._assetLibrary.getAssetByName(a.source);
      if (s == null) continue;
      let o = this.createAsset(r, a.source, s, a.flipH, a.flipV, a.offsetX, a.offsetY, a.usesPalette);
      if (!o) {
        let d = this.getAsset(r);
        if (d != null && d.assetName !== d.libraryAssetName) {
          o = this.replaceAsset(r, a.source, s, a.flipH, a.flipV, a.offsetX, a.offsetY, a.usesPalette);
        }
      }
    }
  }
  definePalettes(e) {
    for (let t of e) {
      if (!XMLValidator.checkRequiredAttributes(t, GraphicAssetCollection.PALETTE_ATTRIBUTES)) continue;
      let r = this.getAttribute(t, "id");
      let a = this.getAttribute(t, "source");
      if (r.length === 0 || a.length === 0 || this._palettes.getValue(r) != null || this._assetLibrary == null)
        continue;
      let s = this._assetLibrary.getAssetByName(a);
      if (s == null) continue;
      let o = this.getPaletteBytes(s);
      if (o == null) continue;
      let d = 16777215;
      let c = 16777215;
      let f = this.getAttribute(t, "color1");
      if (f.length > 0) {
        d = Number.parseInt(f, 16);
        c = d;
      }
      let l = this.getAttribute(t, "color2");
      if (l.length > 0) {
        c = Number.parseInt(l, 16);
      }
      this._palettes.add(r, new GraphicAssetPalette(o, d, c));
      this._paletteXMLs.add(r, t);
    }
  }
  getPalette(e) {
    return this._palettes.getValue(e) ?? null;
  }
  getLibraryAsset(e) {
    return this._assetLibrary?.getAssetByName(e);
  }
  addLibraryAsset(e, t) {
    if (this._assetLibrary == null || this.getLibraryAsset(e) != null) return null;
    let r = new BitmapDataAsset(this._assetLibrary.getAssetTypeDeclarationByClass(BitmapDataAsset));
    this._assetLibrary.setAsset(e, r);
    r.setUnknownContent(t);
    return r;
  }
  disposePaletteAssets(e = true) {
    if (!(!e && this._paletteAssetNames.length <= GraphicAssetCollection.PALETTE_ASSET_DISPOSE_THRESHOLD)) {
      for (let t of this._paletteAssetNames) this.disposeAsset(t);
      this._paletteAssetNames = [];
    }
  }
  getChildElements(e, t) {
    return e
      .child(t)
      .toArray()
      .filter((r) => r instanceof XML);
  }
  getAttribute(e, t) {
    return String(e.attribute(t));
  }
  getIntAttribute(e, t) {
    return Number.parseInt(this.getAttribute(e, t) || "0", 10) || 0;
  }
  parseAssetDefinition(e) {
    let t = this.getAttribute(e, "name");
    let r = this.getAttribute(e, "source");
    let a = -this.getIntAttribute(e, "x");
    let s = -this.getIntAttribute(e, "y");
    let o = this.getIntAttribute(e, "flipH") > 0 && r.length > 0;
    let d = this.getIntAttribute(e, "flipV") > 0 && r.length > 0;
    let c = this.getIntAttribute(e, "usesPalette") !== 0;
    if (r.length === 0) {
      r = t;
    }
    return { source: r, flipH: o, flipV: d, usesPalette: c, offsetX: a, offsetY: s };
  }
  getPaletteBytes(e) {
    if (e.content == null) return null;
    if (typeof e.content == "function") {
      let t = new e.content();
      return t instanceof ByteArray ? t : null;
    }
    return e.content instanceof ByteArray ? e.content : null;
  }
};
