var GraphicAssetCollection = class GraphicAssetCollection {
  static {
    __name(this, "GraphicAssetCollection");
  }
  static PALETTE_ASSET_DISPOSE_THRESHOLD = 10;
  static PALETTE_ATTRIBUTES = ["id", "source"];
  static USE_LAZY_ASSETS = false;
  _assets = new HabboMap({ dynamicProperties: false });
  _assetLibrary = null;
  _palettes = new HabboMap();
  _paletteAssetNames = [];
  _paletteXMLs = new HabboMap();
  _referenceCount = 0;
  _lastReferenceTimeStamp = 0;
  _lazyAssetDefinitions = new globalThis.Map();
  dispose() {
    for (let paletteName of this._palettes.getKeys()) this._palettes.getValue(paletteName)?.dispose();
    this._palettes.reset();
    this._paletteXMLs.reset();
    this.disposePaletteAssets();
    this._paletteAssetNames = [];
    for (let assetName of this._assets.getKeys()) this._assets.getValue(assetName)?.recycle();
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
  define(xml) {
    if (xml == null) return false;
    let childElements = this.getChildElements(xml, "asset");
    let paletteElements = this.getChildElements(xml, "palette");
    if (paletteElements.length > 0) {
      this.definePalettes(paletteElements);
    }
    if (GraphicAssetCollection.USE_LAZY_ASSETS) {
      this.defineAssetsLazy(childElements);
    } else {
      this.defineAssets(childElements);
    }
    return true;
  }
  getAsset(name) {
    let value = this._assets.getValue(name) ?? null;
    if (value != null) return value;
    let definition = this._lazyAssetDefinitions.get(name) ?? null;
    if (definition == null) return null;
    this._lazyAssetDefinitions.delete(name);
    let parsed = this.parseAssetDefinition(definition);
    let libraryAsset = parsed.source.length > 0 ? (this._assetLibrary?.getAssetByName(parsed.source) ?? null) : null;
    if (libraryAsset == null) return null;
    if (
      this.createAsset(
        name,
        parsed.source,
        libraryAsset,
        parsed.flipH,
        parsed.flipV,
        parsed.offsetX,
        parsed.offsetY,
        parsed.usesPalette,
      )
    )
      return this._assets.getValue(name) ?? null;
    let asset = this.getAsset(name);
    return asset != null &&
      asset.assetName !== asset.libraryAssetName &&
      this.replaceAsset(
        name,
        parsed.source,
        libraryAsset,
        parsed.flipH,
        parsed.flipV,
        parsed.offsetX,
        parsed.offsetY,
        parsed.usesPalette,
      )
      ? (this._assets.getValue(name) ?? null)
      : null;
  }
  getAssetWithPalette(name, paletteName) {
    let paletteAssetName = `${name}@${paletteName}`;
    let paletteAsset = this.getAsset(paletteAssetName);
    if (paletteAsset != null) return paletteAsset;
    let asset = this.getAsset(name);
    if (asset == null || !asset.usesPalette) return asset;
    let libraryName = `${asset.libraryAssetName}@${paletteName}`;
    let libraryAsset = this.getLibraryAsset(libraryName);
    if (libraryAsset == null) {
      let palette = this.getPalette(paletteName);
      if (palette == null) return asset;
      let content = asset.asset?.content;
      if (content == null) return null;
      let colorized = content.clone();
      palette.colorizeBitmap(colorized);
      libraryAsset = this.addLibraryAsset(libraryName, colorized);
      if (libraryAsset == null) {
        colorized.dispose();
        return null;
      }
    }
    this._paletteAssetNames.push(paletteAssetName);
    this.createAsset(
      paletteAssetName,
      libraryName,
      libraryAsset,
      asset.flipH,
      asset.flipV,
      asset.originalOffsetX,
      asset.originalOffsetY,
      false,
    );
    paletteAsset = this.getAsset(paletteAssetName);
    return paletteAsset;
  }
  getPaletteNames() {
    return this._palettes.getKeys();
  }
  getPaletteColors(name) {
    let palette = this.getPalette(name);
    return palette != null ? [palette.primaryColor, palette.secondaryColor] : null;
  }
  getPaletteXML(name) {
    return this._paletteXMLs.getValue(name) ?? null;
  }
  addAsset(name, bitmapData, overwrite, offsetX = 0, offsetY = 0, flipH = false, flipV = false) {
    if (name == null || bitmapData == null || this._assetLibrary == null) return false;
    let libraryAsset = this.getLibraryAsset(name);
    if (libraryAsset == null) {
      libraryAsset = new BitmapDataAsset(this._assetLibrary.getAssetTypeDeclarationByClass(BitmapDataAsset));
      this._assetLibrary.setAsset(name, libraryAsset);
      libraryAsset.setUnknownContent(bitmapData);
      return this.createAsset(name, name, libraryAsset, flipH, flipV, offsetX, offsetY, false);
    }
    if (!overwrite) return false;
    let content = libraryAsset.content;
    if (content != null && content !== bitmapData) {
      content.dispose();
    }
    libraryAsset.setUnknownContent(bitmapData);
    return true;
  }
  disposeAsset(name) {
    let asset = this._assets.remove(name);
    if (asset != null) {
      let libraryAsset = this.getLibraryAsset(asset.libraryAssetName);
      if (libraryAsset != null) {
        this._assetLibrary?.removeAsset(libraryAsset);
        libraryAsset.dispose();
      }
      asset.recycle();
      return;
    }
    this._lazyAssetDefinitions.delete(name);
  }
  createAsset(name, libraryName, soundAsset, flipH, flipV, offsetX, offsetY, usesPalette) {
    return this._assets.getValue(name) != null || this._lazyAssetDefinitions.has(name)
      ? false
      : (this._assets.add(
          name,
          GraphicAsset.allocate(name, libraryName, soundAsset, flipH, flipV, offsetX, offsetY, usesPalette),
        ),
        true);
  }
  replaceAsset(name, libraryName, soundAsset, flipH, flipV, offsetX, offsetY, usesPalette) {
    let existing = this._assets.remove(name);
    if (existing != null) {
      existing.recycle();
    } else {
      this._lazyAssetDefinitions.delete(name);
    }
    return this.createAsset(name, libraryName, soundAsset, flipH, flipV, offsetX, offsetY, usesPalette);
  }
  defineAssetsLazy(elements) {
    for (let element of elements) {
      let attribute = this.getAttribute(element, "name");
      if (attribute.length > 0) {
        this._lazyAssetDefinitions.set(attribute, element);
      }
    }
  }
  defineAssets(elements) {
    for (let element of elements) {
      let attribute = this.getAttribute(element, "name");
      if (attribute.length === 0 || this._assetLibrary == null) continue;
      let definition = this.parseAssetDefinition(element);
      let libraryAsset = this._assetLibrary.getAssetByName(definition.source);
      if (libraryAsset == null) continue;
      let created = this.createAsset(
        attribute,
        definition.source,
        libraryAsset,
        definition.flipH,
        definition.flipV,
        definition.offsetX,
        definition.offsetY,
        definition.usesPalette,
      );
      if (!created) {
        let asset = this.getAsset(attribute);
        if (asset != null && asset.assetName !== asset.libraryAssetName) {
          created = this.replaceAsset(
            attribute,
            definition.source,
            libraryAsset,
            definition.flipH,
            definition.flipV,
            definition.offsetX,
            definition.offsetY,
            definition.usesPalette,
          );
        }
      }
    }
  }
  definePalettes(elements) {
    for (let element of elements) {
      if (!XMLValidator.checkRequiredAttributes(element, GraphicAssetCollection.PALETTE_ATTRIBUTES)) continue;
      let attribute = this.getAttribute(element, "id");
      let source = this.getAttribute(element, "source");
      if (
        attribute.length === 0 ||
        source.length === 0 ||
        this._palettes.getValue(attribute) != null ||
        this._assetLibrary == null
      )
        continue;
      let libraryAsset = this._assetLibrary.getAssetByName(source);
      if (libraryAsset == null) continue;
      let paletteBytes = this.getPaletteBytes(libraryAsset);
      if (paletteBytes == null) continue;
      let primaryColor = 16777215;
      let secondaryColor = 16777215;
      let color1Text = this.getAttribute(element, "color1");
      if (color1Text.length > 0) {
        primaryColor = Number.parseInt(color1Text, 16);
        secondaryColor = primaryColor;
      }
      let color2Text = this.getAttribute(element, "color2");
      if (color2Text.length > 0) {
        secondaryColor = Number.parseInt(color2Text, 16);
      }
      this._palettes.add(attribute, new GraphicAssetPalette(paletteBytes, primaryColor, secondaryColor));
      this._paletteXMLs.add(attribute, element);
    }
  }
  getPalette(id) {
    return this._palettes.getValue(id) ?? null;
  }
  getLibraryAsset(name) {
    return this._assetLibrary?.getAssetByName(name);
  }
  addLibraryAsset(name, bitmapData) {
    if (this._assetLibrary == null || this.getLibraryAsset(name) != null) return null;
    let bitmapDataAsset = new BitmapDataAsset(this._assetLibrary.getAssetTypeDeclarationByClass(BitmapDataAsset));
    this._assetLibrary.setAsset(name, bitmapDataAsset);
    bitmapDataAsset.setUnknownContent(bitmapData);
    return bitmapDataAsset;
  }
  disposePaletteAssets(force = true) {
    if (!(!force && this._paletteAssetNames.length <= GraphicAssetCollection.PALETTE_ASSET_DISPOSE_THRESHOLD)) {
      for (let name of this._paletteAssetNames) this.disposeAsset(name);
      this._paletteAssetNames = [];
    }
  }
  getChildElements(xml, name) {
    return xml
      .child(name)
      .toArray()
      .filter((node) => node instanceof XML);
  }
  getAttribute(xml, name) {
    return String(xml.attribute(name));
  }
  getIntAttribute(xml, name) {
    return Number.parseInt(this.getAttribute(xml, name) || "0", 10) || 0;
  }
  parseAssetDefinition(xml) {
    let attribute = this.getAttribute(xml, "name");
    let source = this.getAttribute(xml, "source");
    let offsetX = -this.getIntAttribute(xml, "x");
    let offsetY = -this.getIntAttribute(xml, "y");
    let flipH = this.getIntAttribute(xml, "flipH") > 0 && source.length > 0;
    let flipV = this.getIntAttribute(xml, "flipV") > 0 && source.length > 0;
    let usesPalette = this.getIntAttribute(xml, "usesPalette") !== 0;
    if (source.length === 0) {
      source = attribute;
    }
    return { source, flipH, flipV, usesPalette, offsetX, offsetY };
  }
  getPaletteBytes(asset) {
    if (asset.content == null) return null;
    if (typeof asset.content == "function") {
      let bytes = new asset.content();
      return bytes instanceof ByteArray ? bytes : null;
    }
    return asset.content instanceof ByteArray ? asset.content : null;
  }
};
