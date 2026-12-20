var BitmapSkinRenderer = class BitmapSkinRenderer extends SkinRenderer {
  static {
    __name(this, "BitmapSkinRenderer");
  }
  _templateBitmapCache = new Map();
  _bitmapCache = new Map();
  _renderKeyUseCounts = new Map();
  _transform = new FlashMatrix();
  _colorTransform = new ColorTransform();
  _resizeProfilingEnabled = false;
  static REGION = new FlashRectangle();
  static TOP_LEFT = new FlashPoint();
  static COPY_POINT = new FlashPoint();
  static MAX_RENDER_CACHE_SIZE = 96;
  static MAX_RENDER_COUNT_ENTRIES = 192;
  static SCALE_TYPE_NAMES = new Map([
    [SkinLayoutEntity.SCALE_TYPE_FIXED, "fixed"],
    [SkinLayoutEntity.SCALE_TYPE_MOVE, "move"],
    [SkinLayoutEntity.SCALE_TYPE_STRECH, "stretch"],
    [SkinLayoutEntity.SCALE_TYPE_TILED, "tiled"],
    [SkinLayoutEntity.SCALE_TYPE_CENTER, "center"],
  ]);
  constructor(name) {
    super(name);
  }
  parse(soundAsset, statesXml, assetLibraryCollection) {
    BitmapSkinParser.parseSkinDescription(soundAsset.content, statesXml, this, this.name, assetLibraryCollection);
  }
  dispose() {
    if (!this.disposed) {
      super.dispose();
      for (let templateBitmap of this._templateBitmapCache.values()) templateBitmap.dispose();
      this._templateBitmapCache.clear();
      for (let bitmap of this._bitmapCache.values()) bitmap.dispose();
      this._bitmapCache.clear();
      this._renderKeyUseCounts.clear();
    }
  }
  isStateDrawable(state) {
    return this.getTemplateByState(state) != null;
  }
  draw(windowModel, bitmapData, rectangle, state, unused) {
    measureResizeProfile("BitmapSkinRenderer.draw", () => {
      let skinLayout = this.getLayoutByState(state);
      let skinTemplate = this.getTemplateByState(state);
      if (skinLayout == null || skinTemplate == null) {
        skinLayout = this.getLayoutByState(WindowState.WINDOW_STATE_DEFAULT);
        skinTemplate = this.getTemplateByState(WindowState.WINDOW_STATE_DEFAULT);
      }
      if (skinLayout == null || skinTemplate == null || skinLayout.numChildren <= 0) return;
      this._resizeProfilingEnabled = false;
      let windowName = this._resizeProfilingEnabled
        ? String(windowModel.name ?? windowModel._name ?? windowModel.constructor?.name ?? "unknown")
        : "";
      let withNameSuffix = __name(
        (label) => (this._resizeProfilingEnabled ? `${label}:${windowName}` : void 0),
        "withNameSuffix",
      );
      let cacheKey = this.buildRenderCacheKey(windowModel, skinLayout, skinTemplate, rectangle, state);
      let cachedRender = this.getCachedRender(cacheKey);
      if (cachedRender != null) {
        BitmapSkinRenderer.COPY_POINT.x = Math.floor(rectangle.x);
        BitmapSkinRenderer.COPY_POINT.y = Math.floor(rectangle.y);
        if (withNameSuffix != null) {
          measureResizeProfile(
            "BitmapSkinRenderer.draw.copyCachedBitmap",
            () =>
              bitmapData.copyPixels(cachedRender, cachedRender.rect, BitmapSkinRenderer.COPY_POINT, null, null, true),
            "byPhaseWindow",
            withNameSuffix("BitmapSkinRenderer.draw.copyCachedBitmap"),
          );
        } else {
          bitmapData.copyPixels(cachedRender, cachedRender.rect, BitmapSkinRenderer.COPY_POINT, null, null, true);
        }
        return;
      }
      let colorizeWindow = !windowModel.background && (windowModel.color & 16777215) < 16777215;
      if (this.shouldCacheRender(cacheKey)) {
        let trackedBitmapData = new TrackedBitmapData(
          this,
          Math.max(1, Math.ceil(rectangle.width)),
          Math.max(1, Math.ceil(rectangle.height)),
          true,
          0,
        );
        recordResizeProfileSample(
          "BitmapSkinRenderer.draw.composedBitmapCache.bytes",
          trackedBitmapData.width * trackedBitmapData.height * 4,
          "byAllocationOwner",
          this.constructor.name,
        );
        this.drawSkinLayout(
          windowModel,
          trackedBitmapData,
          new FlashRectangle(0, 0, trackedBitmapData.width, trackedBitmapData.height),
          skinLayout,
          skinTemplate,
          colorizeWindow,
        );
        this.storeCachedRender(cacheKey, trackedBitmapData);
        BitmapSkinRenderer.COPY_POINT.x = Math.floor(rectangle.x);
        BitmapSkinRenderer.COPY_POINT.y = Math.floor(rectangle.y);
        bitmapData.copyPixels(
          trackedBitmapData,
          trackedBitmapData.rect,
          BitmapSkinRenderer.COPY_POINT,
          null,
          null,
          true,
        );
        return;
      }
      this.drawSkinLayout(
        windowModel,
        bitmapData,
        rectangle,
        skinLayout,
        skinTemplate,
        colorizeWindow,
        this._resizeProfilingEnabled ? withNameSuffix : void 0,
      );
    });
  }
  drawStaticLayoutEntity(bitmapData, rectangle, skinLayout, skinLayoutEntity, skinTemplate, skinTemplateEntity) {
    let entityRegion = skinLayoutEntity.region?.clone() ?? new FlashRectangle();
    switch (((entityRegion.x += rectangle.x), (entityRegion.y += rectangle.y), skinTemplateEntity.type)) {
      case "bitmap": {
        let bitmapFromCache = this.getBitmapFromCache(skinTemplate, skinLayoutEntity.name);
        if (skinLayoutEntity.scaleH === SkinLayoutEntity.SCALE_TYPE_MOVE) {
          entityRegion.x += rectangle.width - skinLayout.width;
        }
        if (skinLayoutEntity.scaleV === SkinLayoutEntity.SCALE_TYPE_MOVE) {
          entityRegion.y += rectangle.height - skinLayout.height;
        }
        bitmapData.copyPixels(bitmapFromCache, bitmapFromCache.rect, entityRegion.topLeft, null, null, true);
        break;
      }
      case "fill":
        bitmapData.fillRect(entityRegion, skinLayoutEntity.color);
        break;
    }
  }
  getBitmapFromCache(skinTemplate, entityName) {
    return measureResizeProfile("BitmapSkinRenderer.getBitmapFromCache", () => {
      let cacheKey = `${entityName}@${skinTemplate.name}`;
      let cachedBitmap = this._templateBitmapCache.get(cacheKey);
      if (cachedBitmap != null) return cachedBitmap;
      let templateEntity = skinTemplate.getChildByName(entityName);
      if (templateEntity == null) throw new Error(`Template entity ${entityName} not found!`);
      let asset = skinTemplate.asset;
      if (asset == null) throw new Error(`Template ${skinTemplate.name} has no asset!`);
      let content = asset.content;
      if (!(content instanceof BitmapData)) throw new Error(`Asset ${asset} not found or not bitmap data!`);
      let trackedBitmapData = new TrackedBitmapData(
        this,
        templateEntity.region.width,
        templateEntity.region.height,
        true,
      );
      recordResizeProfileSample(
        "BitmapSkinRenderer.getBitmapFromCache.bytes",
        trackedBitmapData.width * trackedBitmapData.height * 4,
        "byAllocationOwner",
        this.constructor.name,
      );
      trackedBitmapData.copyPixels(content, templateEntity.region, BitmapSkinRenderer.TOP_LEFT);
      this._templateBitmapCache.set(cacheKey, trackedBitmapData);
      return trackedBitmapData;
    });
  }
  drawSkinLayout(windowModel, bitmapData, rectangle, skinLayout, skinTemplate, colorizeWindow, withNameSuffix) {
    let widthDelta = rectangle.width - skinLayout.width;
    let heightDelta = rectangle.height - skinLayout.height;
    if (colorizeWindow) {
      this.configureWindowColorTransform(windowModel.color);
    }
    for (let i = 0; i < skinLayout.numChildren; i++) {
      let layoutEntity = skinLayout.getChildAt(i);
      if (layoutEntity == null || skinTemplate.getChildByName(layoutEntity.name) == null) continue;
      let entityBitmap = this.getBitmapFromCache(skinTemplate, layoutEntity.name);
      let scaleKey = `${this.scaleTypeName(layoutEntity.scaleH)}-${this.scaleTypeName(layoutEntity.scaleV)}`;
      let ownsBitmap = false;
      if (
        !windowModel.background &&
        layoutEntity.colorize &&
        layoutEntity.colorizeMethod === SkinLayoutEntity.COLORIZE_METHOD_HSV_LAYER
      ) {
        let colorizedBitmap = entityBitmap.clone();
        HsvLayerColor.configureTransform(this._colorTransform, windowModel.color, layoutEntity.shade);
        colorizedBitmap.colorTransform(colorizedBitmap.rect, this._colorTransform);
        entityBitmap = colorizedBitmap;
        ownsBitmap = true;
        if (colorizeWindow) {
          this.configureWindowColorTransform(windowModel.color);
        }
      } else if (colorizeWindow && layoutEntity.colorize) {
        let colorizedBitmap = entityBitmap.clone();
        colorizedBitmap.colorTransform(colorizedBitmap.rect, this._colorTransform);
        entityBitmap = colorizedBitmap;
        ownsBitmap = true;
      }
      try {
        let stretchesHorizontally = false;
        let stretchesVertically = false;
        BitmapSkinRenderer.REGION.x = (layoutEntity.region?.x ?? 0) + rectangle.x;
        BitmapSkinRenderer.REGION.y = (layoutEntity.region?.y ?? 0) + rectangle.y;
        BitmapSkinRenderer.REGION.width = layoutEntity.region?.width ?? 0;
        BitmapSkinRenderer.REGION.height = layoutEntity.region?.height ?? 0;
        if (layoutEntity.scaleH === SkinLayoutEntity.SCALE_TYPE_MOVE) {
          BitmapSkinRenderer.REGION.x += widthDelta;
        } else {
          if (
            layoutEntity.scaleH === SkinLayoutEntity.SCALE_TYPE_STRECH ||
            layoutEntity.scaleH === SkinLayoutEntity.SCALE_TYPE_TILED
          ) {
            stretchesHorizontally = true;
            BitmapSkinRenderer.REGION.right += widthDelta;
          } else {
            if (layoutEntity.scaleH === SkinLayoutEntity.SCALE_TYPE_CENTER) {
              BitmapSkinRenderer.REGION.x = rectangle.width / 2 - BitmapSkinRenderer.REGION.width / 2;
            }
          }
        }
        if (layoutEntity.scaleV === SkinLayoutEntity.SCALE_TYPE_MOVE) {
          BitmapSkinRenderer.REGION.y += heightDelta;
        } else {
          if (
            layoutEntity.scaleV === SkinLayoutEntity.SCALE_TYPE_STRECH ||
            layoutEntity.scaleV === SkinLayoutEntity.SCALE_TYPE_TILED
          ) {
            stretchesVertically = true;
            BitmapSkinRenderer.REGION.bottom += heightDelta;
          } else {
            if (layoutEntity.scaleV === SkinLayoutEntity.SCALE_TYPE_CENTER) {
              BitmapSkinRenderer.REGION.y = rectangle.height / 2 - BitmapSkinRenderer.REGION.height / 2;
            }
          }
        }
        if (BitmapSkinRenderer.REGION.width < 1 || BitmapSkinRenderer.REGION.height < 1) continue;
        if (!stretchesHorizontally && !stretchesVertically) {
          let copyStatic = __name(() => {
            bitmapData.copyPixels(entityBitmap, entityBitmap.rect, BitmapSkinRenderer.REGION.topLeft, null, null, true);
          }, "copyTopLeftRegion");
          if (withNameSuffix != null) {
            measureResizeProfile(
              "BitmapSkinRenderer.draw.copyStatic",
              copyStatic,
              "byPhaseWindow",
              withNameSuffix(`BitmapSkinRenderer.draw.copyStatic.${layoutEntity.name}`),
            );
          } else {
            copyStatic();
          }
        } else if (
          layoutEntity.scaleV === SkinLayoutEntity.SCALE_TYPE_TILED ||
          layoutEntity.scaleH === SkinLayoutEntity.SCALE_TYPE_TILED
        ) {
          let drawTiledEntity = __name(
            () => this.drawTiled(entityBitmap, bitmapData, BitmapSkinRenderer.REGION, null),
            "drawTiledEntity",
          );
          if (withNameSuffix != null) {
            measureResizeProfile(
              "BitmapSkinRenderer.draw.drawTiledEntity",
              drawTiledEntity,
              "byPhaseWindow",
              withNameSuffix(`BitmapSkinRenderer.draw.drawTiledEntity.${scaleKey}.${layoutEntity.name}`),
            );
          } else {
            drawTiledEntity();
          }
        } else if (entityBitmap.width === 1 && entityBitmap.height === 1) {
          let scaleSinglePixel = __name(() => {
            this._transform.a = BitmapSkinRenderer.REGION.width;
            this._transform.b = 0;
            this._transform.c = 0;
            this._transform.d = BitmapSkinRenderer.REGION.height;
            this._transform.tx = BitmapSkinRenderer.REGION.x;
            this._transform.ty = BitmapSkinRenderer.REGION.y;
            bitmapData.draw(entityBitmap, this._transform);
          }, "scaleSinglePixel");
          if (withNameSuffix != null) {
            measureResizeProfile(
              "BitmapSkinRenderer.draw.scaleSinglePixel",
              scaleSinglePixel,
              "byPhaseWindow",
              withNameSuffix(`BitmapSkinRenderer.draw.scaleSinglePixel.${scaleKey}.${layoutEntity.name}`),
            );
          } else {
            scaleSinglePixel();
          }
        } else {
          let drawScaledEntity = __name(
            () => this.drawScaled(entityBitmap, bitmapData, BitmapSkinRenderer.REGION, null),
            "drawScaledEntity",
          );
          if (withNameSuffix != null) {
            measureResizeProfile(
              "BitmapSkinRenderer.draw.drawScaledEntity",
              drawScaledEntity,
              "byPhaseWindow",
              withNameSuffix(`BitmapSkinRenderer.draw.drawScaledEntity.${scaleKey}.${layoutEntity.name}`),
            );
          } else {
            drawScaledEntity();
          }
        }
      } finally {
        if (ownsBitmap) {
          entityBitmap.dispose();
        }
      }
    }
  }
  configureWindowColorTransform(color) {
    this._colorTransform.redMultiplier = ((color & 16711680) >> 16) / 255;
    this._colorTransform.greenMultiplier = ((color & 65280) >> 8) / 255;
    this._colorTransform.blueMultiplier = (color & 255) / 255;
    this._colorTransform.alphaMultiplier = 1;
    this._colorTransform.redOffset = 0;
    this._colorTransform.greenOffset = 0;
    this._colorTransform.blueOffset = 0;
    this._colorTransform.alphaOffset = 0;
  }
  buildRenderCacheKey(windowModel, skinLayout, skinTemplate, rectangle, state) {
    let width = Math.max(1, Math.ceil(rectangle.width));
    let height = Math.max(1, Math.ceil(rectangle.height));
    let colorKey =
      !windowModel.background && (windowModel.color & 16777215) < 16777215
        ? (windowModel.color & 16777215).toString(16)
        : "ffffff";
    return [this.name, skinLayout.name, skinTemplate.name, state, `${width}x${height}`, colorKey].join("|");
  }
  getCachedRender(cacheKey) {
    let bitmap = this._bitmapCache.get(cacheKey) ?? null;
    return bitmap == null
      ? null
      : (this._bitmapCache.delete(cacheKey), this._bitmapCache.set(cacheKey, bitmap), bitmap);
  }
  shouldCacheRender(cacheKey) {
    let useCount = (this._renderKeyUseCounts.get(cacheKey) ?? 0) + 1;
    for (
      this._renderKeyUseCounts.set(cacheKey, useCount);
      this._renderKeyUseCounts.size > BitmapSkinRenderer.MAX_RENDER_COUNT_ENTRIES;
    ) {
      let value = this._renderKeyUseCounts.keys().next().value;
      if (value == null) break;
      this._renderKeyUseCounts.delete(value);
    }
    return useCount >= 2;
  }
  storeCachedRender(cacheKey, bitmap) {
    let previousBitmap = this._bitmapCache.get(cacheKey) ?? null;
    for (
      previousBitmap != null && (previousBitmap.dispose(), this._bitmapCache.delete(cacheKey)),
        this._bitmapCache.set(cacheKey, bitmap);
      this._bitmapCache.size > BitmapSkinRenderer.MAX_RENDER_CACHE_SIZE;
    ) {
      let value = this._bitmapCache.keys().next().value;
      if (value == null) break;
      (this._bitmapCache.get(value) ?? null)?.dispose();
      this._bitmapCache.delete(value);
      this._renderKeyUseCounts.delete(value);
    }
  }
  drawTiled(bitmap, bitmapData, region, colorTransform) {
    measureResizeProfile("BitmapSkinRenderer.drawTiled", () => {
      let width = bitmap.width;
      let height = bitmap.height;
      let columnCount = Math.floor(region.width / width);
      let rowCount = Math.floor(region.height / height);
      let remainderWidth = region.width % width;
      let remainderHeight = region.height % height;
      let flashPoint = new FlashPoint(region.x, region.y);
      let flashRectangle = new FlashRectangle(0, 0, remainderWidth, bitmap.height);
      let bottomRemainderRect = new FlashRectangle(0, 0, bitmap.width, remainderHeight);
      for (let i = 0; i < rowCount; i++) {
        flashPoint.x = region.x;
        for (let j = 0; j < columnCount; j++) {
          if (colorTransform != null) {
            this.drawBitmapAt(bitmap, bitmapData, flashPoint.x, flashPoint.y, colorTransform, null);
          } else {
            bitmapData.copyPixels(bitmap, bitmap.rect, flashPoint, null, null, true);
          }
          flashPoint.x += width;
        }
        if (remainderWidth > 0) {
          if (colorTransform != null) {
            this.drawBitmapAt(
              bitmap,
              bitmapData,
              flashPoint.x,
              flashPoint.y,
              colorTransform,
              new FlashRectangle(flashPoint.x, flashPoint.y, remainderWidth, bitmap.height),
            );
          } else {
            bitmapData.copyPixels(bitmap, flashRectangle, flashPoint, null, null, true);
          }
        }
        flashPoint.y += height;
      }
      if (remainderHeight > 0) {
        flashPoint.x = region.x;
        for (let i = 0; i < columnCount; i++) {
          if (colorTransform != null) {
            this.drawBitmapAt(
              bitmap,
              bitmapData,
              flashPoint.x,
              flashPoint.y,
              colorTransform,
              new FlashRectangle(flashPoint.x, flashPoint.y, bitmap.width, remainderHeight),
            );
          } else {
            bitmapData.copyPixels(bitmap, bottomRemainderRect, flashPoint, null, null, true);
          }
          flashPoint.x += width;
        }
      }
    });
  }
  drawScaled(bitmap, bitmapData, region, colorTransform) {
    measureResizeProfile("BitmapSkinRenderer.drawScaled", () => {
      let scaledWidth = Math.max(1, Math.floor(region.width));
      let scaledHeight = Math.max(1, Math.floor(region.height));
      this._transform.a = scaledWidth / Math.max(1, bitmap.width);
      this._transform.b = 0;
      this._transform.c = 0;
      this._transform.d = scaledHeight / Math.max(1, bitmap.height);
      this._transform.tx = 0;
      this._transform.ty = 0;
      let trackedBitmapData = new TrackedBitmapData(this, scaledWidth, scaledHeight, true, 0);
      recordResizeProfileSample(
        "BitmapSkinRenderer.drawScaled.bytes",
        trackedBitmapData.width * trackedBitmapData.height * 4,
        "byAllocationOwner",
        this.constructor.name,
      );
      try {
        measureResizeProfile("BitmapSkinRenderer.drawScaled.drawTemp", () => {
          trackedBitmapData.draw(bitmap, this._transform, colorTransform, null, null, false);
        });
        BitmapSkinRenderer.COPY_POINT.x = Math.floor(region.x);
        BitmapSkinRenderer.COPY_POINT.y = Math.floor(region.y);
        measureResizeProfile("BitmapSkinRenderer.drawScaled.copyTemp", () => {
          bitmapData.copyPixels(
            trackedBitmapData,
            trackedBitmapData.rect,
            BitmapSkinRenderer.COPY_POINT,
            null,
            null,
            true,
          );
        });
      } finally {
        trackedBitmapData.dispose();
      }
    });
  }
  scaleTypeName(scaleType) {
    return BitmapSkinRenderer.SCALE_TYPE_NAMES.get(scaleType) ?? `type_${scaleType}`;
  }
  drawBitmapAt(bitmap, bitmapData, x, y, colorTransform, clipRect) {
    this._transform.a = 1;
    this._transform.b = 0;
    this._transform.c = 0;
    this._transform.d = 1;
    this._transform.tx = x;
    this._transform.ty = y;
    bitmapData.draw(bitmap, this._transform, colorTransform, null, clipRect, false);
  }
};
