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
  set assetLibrary(assetLibrary) {
    this._assetLibrary = assetLibrary;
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
    let childElements = this.getChildElements(e, "asset");
    let childElements2 = this.getChildElements(e, "palette");
    if (childElements2.length > 0) {
      this.definePalettes(childElements2);
    }
    if (GraphicAssetCollection.USE_LAZY_ASSETS) {
      this.defineAssetsLazy(childElements);
    } else {
      this.defineAssets(childElements);
    }
    return true;
  }
  getAsset(e) {
    let value = this._assets.getValue(e) ?? null;
    if (value != null) return value;
    let r = this._lazyAssetDefinitions.get(e) ?? null;
    if (r == null) return null;
    this._lazyAssetDefinitions.delete(e);
    let a = this.parseAssetDefinition(r);
    let s = a.source.length > 0 ? (this._assetLibrary?.getAssetByName(a.source) ?? null) : null;
    if (s == null) return null;
    if (this.createAsset(e, a.source, s, a.flipH, a.flipV, a.offsetX, a.offsetY, a.usesPalette))
      return this._assets.getValue(e) ?? null;
    let asset = this.getAsset(e);
    return asset != null &&
      asset.assetName !== asset.libraryAssetName &&
      this.replaceAsset(e, a.source, s, a.flipH, a.flipV, a.offsetX, a.offsetY, a.usesPalette)
      ? (this._assets.getValue(e) ?? null)
      : null;
  }
  getAssetWithPalette(e, t) {
    let r = `${e}@${t}`;
    let a = this.getAsset(r);
    if (a != null) return a;
    let asset = this.getAsset(e);
    if (asset == null || !asset.usesPalette) return asset;
    let o = `${asset.libraryAssetName}@${t}`;
    let d = this.getLibraryAsset(o);
    if (d == null) {
      let palette = this.getPalette(t);
      if (palette == null) return asset;
      let content = asset.asset?.content;
      if (content == null) return null;
      let l = content.clone();
      palette.colorizeBitmap(l);
      d = this.addLibraryAsset(o, l);
      if (d == null) {
        l.dispose();
        return null;
      }
    }
    this._paletteAssetNames.push(r);
    this.createAsset(r, o, d, asset.flipH, asset.flipV, asset.originalOffsetX, asset.originalOffsetY, false);
    a = this.getAsset(r);
    return a;
  }
  getPaletteNames() {
    return this._palettes.getKeys();
  }
  getPaletteColors(e) {
    let palette = this.getPalette(e);
    return palette != null ? [palette.primaryColor, palette.secondaryColor] : null;
  }
  getPaletteXML(e) {
    return this._paletteXMLs.getValue(e) ?? null;
  }
  addAsset(e, bitmapData, r, a = 0, s = 0, o = false, d = false) {
    if (e == null || bitmapData == null || this._assetLibrary == null) return false;
    let c = this.getLibraryAsset(e);
    if (c == null) {
      c = new BitmapDataAsset(this._assetLibrary.getAssetTypeDeclarationByClass(BitmapDataAsset));
      this._assetLibrary.setAsset(e, c);
      c.setUnknownContent(bitmapData);
      return this.createAsset(e, e, c, o, d, a, s, false);
    }
    if (!r) return false;
    let content = c.content;
    if (content != null && content !== bitmapData) {
      content.dispose();
    }
    c.setUnknownContent(bitmapData);
    return true;
  }
  disposeAsset(e) {
    let t = this._assets.remove(e);
    if (t != null) {
      let libraryAsset = this.getLibraryAsset(t.libraryAssetName);
      if (libraryAsset != null) {
        this._assetLibrary?.removeAsset(libraryAsset);
        libraryAsset.dispose();
      }
      t.recycle();
      return;
    }
    this._lazyAssetDefinitions.delete(e);
  }
  createAsset(e, t, soundAsset, a, s, o, d, c) {
    return this._assets.getValue(e) != null || this._lazyAssetDefinitions.has(e)
      ? false
      : (this._assets.add(e, GraphicAsset.allocate(e, t, soundAsset, a, s, o, d, c)), true);
  }
  replaceAsset(e, t, soundAsset, a, s, o, d, c) {
    let f = this._assets.remove(e);
    if (f != null) {
      f.recycle();
    } else {
      this._lazyAssetDefinitions.delete(e);
    }
    return this.createAsset(e, t, soundAsset, a, s, o, d, c);
  }
  defineAssetsLazy(e) {
    for (let t of e) {
      let attribute = this.getAttribute(t, "name");
      if (attribute.length > 0) {
        this._lazyAssetDefinitions.set(attribute, t);
      }
    }
  }
  defineAssets(e) {
    for (let t of e) {
      let attribute = this.getAttribute(t, "name");
      if (attribute.length === 0 || this._assetLibrary == null) continue;
      let a = this.parseAssetDefinition(t);
      let assetByName = this._assetLibrary.getAssetByName(a.source);
      if (assetByName == null) continue;
      let o = this.createAsset(attribute, a.source, assetByName, a.flipH, a.flipV, a.offsetX, a.offsetY, a.usesPalette);
      if (!o) {
        let asset = this.getAsset(attribute);
        if (asset != null && asset.assetName !== asset.libraryAssetName) {
          o = this.replaceAsset(
            attribute,
            a.source,
            assetByName,
            a.flipH,
            a.flipV,
            a.offsetX,
            a.offsetY,
            a.usesPalette,
          );
        }
      }
    }
  }
  definePalettes(e) {
    for (let t of e) {
      if (!XMLValidator.checkRequiredAttributes(t, GraphicAssetCollection.PALETTE_ATTRIBUTES)) continue;
      let attribute = this.getAttribute(t, "id");
      let attribute2 = this.getAttribute(t, "source");
      if (
        attribute.length === 0 ||
        attribute2.length === 0 ||
        this._palettes.getValue(attribute) != null ||
        this._assetLibrary == null
      )
        continue;
      let assetByName = this._assetLibrary.getAssetByName(attribute2);
      if (assetByName == null) continue;
      let paletteBytes = this.getPaletteBytes(assetByName);
      if (paletteBytes == null) continue;
      let d = 16777215;
      let c = 16777215;
      let attribute3 = this.getAttribute(t, "color1");
      if (attribute3.length > 0) {
        d = Number.parseInt(attribute3, 16);
        c = d;
      }
      let l = this.getAttribute(t, "color2");
      if (l.length > 0) {
        c = Number.parseInt(l, 16);
      }
      this._palettes.add(attribute, new GraphicAssetPalette(paletteBytes, d, c));
      this._paletteXMLs.add(attribute, t);
    }
  }
  getPalette(e) {
    return this._palettes.getValue(e) ?? null;
  }
  getLibraryAsset(e) {
    return this._assetLibrary?.getAssetByName(e);
  }
  addLibraryAsset(e, bitmapData) {
    if (this._assetLibrary == null || this.getLibraryAsset(e) != null) return null;
    let bitmapDataAsset = new BitmapDataAsset(this._assetLibrary.getAssetTypeDeclarationByClass(BitmapDataAsset));
    this._assetLibrary.setAsset(e, bitmapDataAsset);
    bitmapDataAsset.setUnknownContent(bitmapData);
    return bitmapDataAsset;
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
    let attribute = this.getAttribute(e, "name");
    let r = this.getAttribute(e, "source");
    let a = -this.getIntAttribute(e, "x");
    let s = -this.getIntAttribute(e, "y");
    let o = this.getIntAttribute(e, "flipH") > 0 && r.length > 0;
    let d = this.getIntAttribute(e, "flipV") > 0 && r.length > 0;
    let c = this.getIntAttribute(e, "usesPalette") !== 0;
    if (r.length === 0) {
      r = attribute;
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
