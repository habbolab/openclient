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
  setExternalBaseUrls(baseUrl, extraDataUrl, useExtraDataService) {}
  get updateId() {
    return this._updateId;
  }
  createSprites(count) {
    for (; this._sprites.length > count;) this._sprites.pop()?.dispose();
    for (; this._sprites.length < count;) this._sprites.push(new RoomObjectSprite());
  }
  clearSprites() {
    for (; this._sprites.length > 0;) this._sprites.pop()?.dispose();
  }
  addSprite() {
    return this.addSpriteAt(this._sprites.length);
  }
  addSpriteAt(index) {
    let roomObjectSprite = new RoomObjectSprite();
    if (index >= this._sprites.length) {
      this._sprites.push(roomObjectSprite);
    } else {
      this._sprites.splice(Math.max(0, index), 0, roomObjectSprite);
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
  getSprite(index) {
    return index >= 0 && index < this._sprites.length ? (this._sprites[index] ?? null) : null;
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
  update(roomGeometry, time, needsUpdate, skipUpdate) {}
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
  getImage(fillColor, unused) {
    let flashRectangle = new FlashRectangle();
    let spriteImages = [];
    let hasBounds = false;
    for (let i = 0; i < this.spriteCount; i++) {
      let sprite = this.getSprite(i);
      if (sprite == null || !sprite.visible) continue;
      let spriteImageData = this.getSpriteImageData(sprite);
      if (spriteImageData == null) continue;
      let bitmapData = spriteImageData.bitmapData;
      let left = sprite.offsetX - spriteImageData.filterPaddingX;
      let top = sprite.offsetY - spriteImageData.filterPaddingY;
      let right = left + bitmapData.width;
      let bottom = top + bitmapData.height;
      spriteImages.push(spriteImageData);
      if (!hasBounds) {
        flashRectangle.left = left;
        flashRectangle.top = top;
        flashRectangle.right = right;
        flashRectangle.bottom = bottom;
        hasBounds = true;
        continue;
      }
      if (left < flashRectangle.left) {
        flashRectangle.left = left;
      }
      if (top < flashRectangle.top) {
        flashRectangle.top = top;
      }
      if (right > flashRectangle.right) {
        flashRectangle.right = right;
      }
      if (bottom > flashRectangle.bottom) {
        flashRectangle.bottom = bottom;
      }
    }
    if (!hasBounds || flashRectangle.width * flashRectangle.height === 0) return null;
    if (spriteImages.length > 1) {
      spriteImages.sort((first, second) => first.sourceSprite.relativeDepth - second.sourceSprite.relativeDepth);
      spriteImages.reverse();
    }
    let canvas;
    try {
      canvas = new BitmapData(flashRectangle.width, flashRectangle.height, true, fillColor);
    } catch {
      return new BitmapData(1, 1, true, 0);
    }
    let flashMatrix = new FlashMatrix();
    let colorTransform = new ColorTransform();
    for (let spriteImageData of spriteImages)
      try {
        let sourceSprite = spriteImageData.sourceSprite;
        let spriteBitmap = spriteImageData.bitmapData;
        if (spriteBitmap == null) continue;
        let color = sourceSprite.color;
        let red = color >> 16;
        let green = (color >> 8) & 255;
        let blue = color & 255;
        let appliedColorTransform = null;
        if (red < 255 || green < 255 || blue < 255) {
          colorTransform.redMultiplier = this.normalizeColourComponent(red);
          colorTransform.greenMultiplier = this.normalizeColourComponent(green);
          colorTransform.blueMultiplier = this.normalizeColourComponent(blue);
          colorTransform.alphaMultiplier = spriteImageData.alphaApplied
            ? 1
            : this.normalizeColourComponent(sourceSprite.alpha);
          appliedColorTransform = colorTransform;
        } else {
          if (sourceSprite.alpha < 255 && !spriteImageData.alphaApplied) {
            colorTransform.redMultiplier = 1;
            colorTransform.greenMultiplier = 1;
            colorTransform.blueMultiplier = 1;
            colorTransform.alphaMultiplier = this.normalizeColourComponent(sourceSprite.alpha);
            appliedColorTransform = colorTransform;
          }
        }
        if (fillColor === 0 && sourceSprite.blendMode === BlendMode.ADD) {
          spriteBitmap = this.convertAdditiveBitmap(spriteBitmap);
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
          sourceSprite.offsetX - spriteImageData.filterPaddingX - flashRectangle.left,
          sourceSprite.offsetY - spriteImageData.filterPaddingY - flashRectangle.top,
        );
        canvas.draw(spriteBitmap, flashMatrix, appliedColorTransform, sourceSprite.blendMode, null, false);
      } catch {
        continue;
      }
    return canvas;
  }
  get boundingRectangle() {
    let flashRectangle = new FlashRectangle();
    let hasBounds = false;
    for (let i = 0; i < this.spriteCount; i++) {
      let sprite = this.getSprite(i);
      if (sprite == null || !sprite.visible || (sprite.asset == null && sprite.nativeTexture == null)) continue;
      let offsetX = sprite.offsetX;
      let offsetY = sprite.offsetY;
      if (!hasBounds) {
        flashRectangle.left = offsetX;
        flashRectangle.top = offsetY;
        flashRectangle.right = offsetX + sprite.width;
        flashRectangle.bottom = offsetY + sprite.height;
        hasBounds = true;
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
  normalizeColourComponent(component) {
    return Math.max(0, Math.min(255, component)) / 255;
  }
  getSpriteImageData(sprite) {
    let spriteBitmap = this.resolveSpriteAsset(sprite);
    if (spriteBitmap == null) return null;
    let supportedFilters = this.getSupportedFilters(sprite.filters);
    if (supportedFilters.length === 0)
      return {
        sourceSprite: sprite,
        bitmapData: spriteBitmap,
        filterPaddingX: 0,
        filterPaddingY: 0,
        alphaApplied: false,
      };
    let filtered = this.renderFilteredBitmap(spriteBitmap, sprite.filters);
    if (filtered != null)
      return {
        sourceSprite: sprite,
        bitmapData: filtered.bitmapData,
        filterPaddingX: filtered.filterPaddingX,
        filterPaddingY: filtered.filterPaddingY,
        alphaApplied: false,
      };
    let { filterPaddingX: filterPadding, filterPaddingY } = this.getFilterPadding(supportedFilters);
    let paddedBitmap;
    try {
      paddedBitmap = new BitmapData(
        spriteBitmap.width + filterPadding * 2,
        spriteBitmap.height + filterPaddingY * 2,
        true,
        0,
      );
    } catch {
      return {
        sourceSprite: sprite,
        bitmapData: spriteBitmap,
        filterPaddingX: 0,
        filterPaddingY: 0,
        alphaApplied: false,
      };
    }
    let flashMatrix = new FlashMatrix();
    flashMatrix.translate(filterPadding, filterPaddingY);
    paddedBitmap.draw(spriteBitmap, flashMatrix);
    for (let filter of supportedFilters)
      paddedBitmap.applyFilter(paddedBitmap, paddedBitmap.rect, RoomObjectSpriteVisualization.FILTER_ORIGIN, filter);
    return {
      sourceSprite: sprite,
      bitmapData: paddedBitmap,
      filterPaddingX: filterPadding,
      filterPaddingY,
      alphaApplied: false,
    };
  }
  resolveSpriteAsset(sprite) {
    let asset = sprite.asset;
    if (asset != null) return asset;
    let assetName = sprite.assetName;
    if (assetName !== "") {
      let content = (this._assetCollection?.getAsset(assetName) ?? null)?.asset?.content;
      if (content != null) {
        sprite.asset = content;
        return content;
      }
    }
    let libraryAssetName = sprite.libraryAssetName;
    if (libraryAssetName !== "") {
      let content = this._assetCollection?.assetLibrary?.getAssetByName(libraryAssetName)?.content;
      if (content != null) {
        sprite.asset = content;
        return content;
      }
    }
    let bitmap = this.extractTextureBitmap(sprite.nativeTexture);
    if (bitmap != null) {
      sprite.asset = bitmap;
    }
    return bitmap;
  }
  getSupportedFilters(filters) {
    if (filters == null || filters.length === 0) return [];
    let supported = [];
    for (let filter of filters)
      if (filter instanceof FlashColorMatrixFilter || filter instanceof GlowFilter) {
        supported.push(filter);
      }
    return supported;
  }
  renderFilteredBitmap(bitmap, filters) {
    if (filters == null || filters.length === 0) return null;
    let canvas = renderFilteredCanvas(bitmap.texture, filters, 1);
    if (canvas == null) return null;
    let context = canvas.getContext("2d");
    if (context == null || !("getImageData" in context)) return null;
    let width = Math.max(1, Math.round(canvas.width || bitmap.width));
    let height = Math.max(1, Math.round(canvas.height || bitmap.height));
    let imageData = context.getImageData(0, 0, width, height);
    let filteredBitmap = BitmapData.fromRgbaBytes(width, height, imageData.data);
    let paddingX = Math.max(0, Math.round((width - bitmap.width) / 2));
    let paddingY = Math.max(0, Math.round((height - bitmap.height) / 2));
    return { bitmapData: filteredBitmap, filterPaddingX: paddingX, filterPaddingY: paddingY };
  }
  getFilterPadding(filters) {
    let paddingX = 0;
    let paddingY = 0;
    for (let filter of filters) {
      if (!(filter instanceof GlowFilter)) continue;
      let quality = Math.max(1, filter.quality);
      let strength = Math.max(1, filter.strength);
      paddingX = Math.max(paddingX, Math.ceil(filter.blurX + quality + strength));
      paddingY = Math.max(paddingY, Math.ceil(filter.blurY + quality + strength));
    }
    return { filterPaddingX: paddingX, filterPaddingY: paddingY };
  }
  extractTextureBitmap(texture) {
    if (texture == null) return null;
    let applicationRenderer = getApplicationRenderer();
    let canvas = applicationRenderer
      ? extractRendererCanvas(applicationRenderer, {
          target: texture,
          resolution: 1,
          antialias: false,
          clearColor: "#00000000",
        })
      : null;
    if (canvas != null) {
      let context = canvas.getContext("2d");
      if (context != null && "getImageData" in context) {
        let width = Math.max(1, Math.round(texture.width));
        let height = Math.max(1, Math.round(texture.height));
        let imageData = context.getImageData(0, 0, width, height);
        return BitmapData.fromRgbaBytes(width, height, imageData.data);
      }
    }
    let pixels = extractTexturePixels(texture)?.pixels ?? null;
    return pixels == null
      ? null
      : BitmapData.fromRgbaBytes(
          Math.max(1, Math.round(texture.width)),
          Math.max(1, Math.round(texture.height)),
          pixels,
        );
  }
  convertAdditiveBitmap(source) {
    try {
      let bitmapData = new BitmapData(source.width, source.height, true);
      let vector = source.getVector(source.rect);
      for (let i = 0; i < vector.length; i++) {
        let pixel = vector[i] ?? 0;
        let alpha = (pixel >>> 24) & 255;
        let red = (pixel >>> 16) & 255;
        let green = (pixel >>> 8) & 255;
        let blue = pixel & 255;
        let rgb = (red << 16) | (green << 8) | blue;
        let hsl = ColorConverter.rgbToHSL(rgb);
        let lightness = hsl & 255;
        if (lightness <= 128) {
          let hue = (hsl >> 16) & 255;
          let saturation = (hsl >> 8) & 255;
          alpha *= lightness / 128;
          lightness = 128;
          hsl = (hue << 16) + (saturation << 8) + lightness;
          rgb = ColorConverter.hslToRGB(hsl);
          red = (rgb >>> 16) & 255;
          green = (rgb >>> 8) & 255;
          blue = rgb & 255;
          pixel = (((alpha & 255) << 24) | (red << 16) | (green << 8) | blue) >>> 0;
        }
        vector[i] = pixel >>> 0;
      }
      bitmapData.setVector(bitmapData.rect, vector);
      return bitmapData;
    } catch {
      return new BitmapData(1, 1, true);
    }
  }
};
