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
  constructor(e) {
    super(e);
  }
  parse(soundAsset, t, assetLibraryCollection) {
    BitmapSkinParser.parseSkinDescription(soundAsset.content, t, this, this.name, assetLibraryCollection);
  }
  dispose() {
    if (!this.disposed) {
      super.dispose();
      for (let e of this._templateBitmapCache.values()) e.dispose();
      this._templateBitmapCache.clear();
      for (let e of this._bitmapCache.values()) e.dispose();
      this._bitmapCache.clear();
      this._renderKeyUseCounts.clear();
    }
  }
  isStateDrawable(e) {
    return this.getTemplateByState(e) != null;
  }
  draw(windowModel, bitmapData, r, a, s) {
    measureResizeProfile("BitmapSkinRenderer.draw", () => {
      let o = this.getLayoutByState(a);
      let d = this.getTemplateByState(a);
      if (o == null || d == null) {
        o = this.getLayoutByState(WindowState.WINDOW_STATE_DEFAULT);
        d = this.getTemplateByState(WindowState.WINDOW_STATE_DEFAULT);
      }
      if (o == null || d == null || o.numChildren <= 0) return;
      this._resizeProfilingEnabled = false;
      let c = this._resizeProfilingEnabled
        ? String(windowModel.name ?? windowModel._name ?? windowModel.constructor?.name ?? "unknown")
        : "";
      let f = __name((u) => (this._resizeProfilingEnabled ? `${u}:${c}` : void 0), "withNameSuffix");
      let l = this.buildRenderCacheKey(windowModel, o, d, r, a);
      let cachedRender = this.getCachedRender(l);
      if (cachedRender != null) {
        BitmapSkinRenderer.COPY_POINT.x = Math.floor(r.x);
        BitmapSkinRenderer.COPY_POINT.y = Math.floor(r.y);
        if (f != null) {
          measureResizeProfile(
            "BitmapSkinRenderer.draw.copyCachedBitmap",
            () =>
              bitmapData.copyPixels(cachedRender, cachedRender.rect, BitmapSkinRenderer.COPY_POINT, null, null, true),
            "byPhaseWindow",
            f("BitmapSkinRenderer.draw.copyCachedBitmap"),
          );
        } else {
          bitmapData.copyPixels(cachedRender, cachedRender.rect, BitmapSkinRenderer.COPY_POINT, null, null, true);
        }
        return;
      }
      let _ = !windowModel.background && (windowModel.color & 16777215) < 16777215;
      if (this.shouldCacheRender(l)) {
        let trackedBitmapData = new TrackedBitmapData(
          this,
          Math.max(1, Math.ceil(r.width)),
          Math.max(1, Math.ceil(r.height)),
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
          o,
          d,
          _,
        );
        this.storeCachedRender(l, trackedBitmapData);
        BitmapSkinRenderer.COPY_POINT.x = Math.floor(r.x);
        BitmapSkinRenderer.COPY_POINT.y = Math.floor(r.y);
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
      this.drawSkinLayout(windowModel, bitmapData, r, o, d, _, this._resizeProfilingEnabled ? f : void 0);
    });
  }
  drawStaticLayoutEntity(bitmapData, t, skinLayout, skinLayoutEntity, skinTemplate, skinTemplateEntity) {
    let d = skinLayoutEntity.region?.clone() ?? new FlashRectangle();
    switch (((d.x += t.x), (d.y += t.y), skinTemplateEntity.type)) {
      case "bitmap": {
        let bitmapFromCache = this.getBitmapFromCache(skinTemplate, skinLayoutEntity.name);
        if (skinLayoutEntity.scaleH === SkinLayoutEntity.SCALE_TYPE_MOVE) {
          d.x += t.width - skinLayout.width;
        }
        if (skinLayoutEntity.scaleV === SkinLayoutEntity.SCALE_TYPE_MOVE) {
          d.y += t.height - skinLayout.height;
        }
        bitmapData.copyPixels(bitmapFromCache, bitmapFromCache.rect, d.topLeft, null, null, true);
        break;
      }
      case "fill":
        bitmapData.fillRect(d, skinLayoutEntity.color);
        break;
    }
  }
  getBitmapFromCache(skinTemplate, t) {
    return measureResizeProfile("BitmapSkinRenderer.getBitmapFromCache", () => {
      let r = `${t}@${skinTemplate.name}`;
      let a = this._templateBitmapCache.get(r);
      if (a != null) return a;
      let childByName = skinTemplate.getChildByName(t);
      if (childByName == null) throw new Error(`Template entity ${t} not found!`);
      let asset = skinTemplate.asset;
      if (asset == null) throw new Error(`Template ${skinTemplate.name} has no asset!`);
      let content = asset.content;
      if (!(content instanceof BitmapData)) throw new Error(`Asset ${asset} not found or not bitmap data!`);
      let trackedBitmapData = new TrackedBitmapData(this, childByName.region.width, childByName.region.height, true);
      recordResizeProfileSample(
        "BitmapSkinRenderer.getBitmapFromCache.bytes",
        trackedBitmapData.width * trackedBitmapData.height * 4,
        "byAllocationOwner",
        this.constructor.name,
      );
      trackedBitmapData.copyPixels(content, childByName.region, BitmapSkinRenderer.TOP_LEFT);
      this._templateBitmapCache.set(r, trackedBitmapData);
      return trackedBitmapData;
    });
  }
  drawSkinLayout(e, t, r, a, s, o, d) {
    let c = r.width - a.width;
    let f = r.height - a.height;
    if (o) {
      this.configureWindowColorTransform(e.color);
    }
    for (let i = 0; i < a.numChildren; i++) {
      let b = a.getChildAt(i);
      if (b == null || s.getChildByName(b.name) == null) continue;
      let u = this.getBitmapFromCache(s, b.name);
      let p = `${this.scaleTypeName(b.scaleH)}-${this.scaleTypeName(b.scaleV)}`;
      let m = false;
      if (!e.background && b.colorize && b.colorizeMethod === SkinLayoutEntity.COLORIZE_METHOD_HSV_LAYER) {
        let v = u.clone();
        HsvLayerColor.configureTransform(this._colorTransform, e.color, b.shade);
        v.colorTransform(v.rect, this._colorTransform);
        u = v;
        m = true;
        if (o) {
          this.configureWindowColorTransform(e.color);
        }
      } else if (o && b.colorize) {
        let v = u.clone();
        v.colorTransform(v.rect, this._colorTransform);
        u = v;
        m = true;
      }
      try {
        let v = false;
        let w = false;
        BitmapSkinRenderer.REGION.x = (b.region?.x ?? 0) + r.x;
        BitmapSkinRenderer.REGION.y = (b.region?.y ?? 0) + r.y;
        BitmapSkinRenderer.REGION.width = b.region?.width ?? 0;
        BitmapSkinRenderer.REGION.height = b.region?.height ?? 0;
        if (b.scaleH === SkinLayoutEntity.SCALE_TYPE_MOVE) {
          BitmapSkinRenderer.REGION.x += c;
        } else {
          if (b.scaleH === SkinLayoutEntity.SCALE_TYPE_STRECH || b.scaleH === SkinLayoutEntity.SCALE_TYPE_TILED) {
            v = true;
            BitmapSkinRenderer.REGION.right += c;
          } else {
            if (b.scaleH === SkinLayoutEntity.SCALE_TYPE_CENTER) {
              BitmapSkinRenderer.REGION.x = r.width / 2 - BitmapSkinRenderer.REGION.width / 2;
            }
          }
        }
        if (b.scaleV === SkinLayoutEntity.SCALE_TYPE_MOVE) {
          BitmapSkinRenderer.REGION.y += f;
        } else {
          if (b.scaleV === SkinLayoutEntity.SCALE_TYPE_STRECH || b.scaleV === SkinLayoutEntity.SCALE_TYPE_TILED) {
            w = true;
            BitmapSkinRenderer.REGION.bottom += f;
          } else {
            if (b.scaleV === SkinLayoutEntity.SCALE_TYPE_CENTER) {
              BitmapSkinRenderer.REGION.y = r.height / 2 - BitmapSkinRenderer.REGION.height / 2;
            }
          }
        }
        if (BitmapSkinRenderer.REGION.width < 1 || BitmapSkinRenderer.REGION.height < 1) continue;
        if (!v && !w) {
          let I = __name(() => {
            t.copyPixels(u, u.rect, BitmapSkinRenderer.REGION.topLeft, null, null, true);
          }, "copyTopLeftRegion");
          if (d != null) {
            measureResizeProfile(
              "BitmapSkinRenderer.draw.copyStatic",
              I,
              "byPhaseWindow",
              d(`BitmapSkinRenderer.draw.copyStatic.${b.name}`),
            );
          } else {
            I();
          }
        } else if (b.scaleV === SkinLayoutEntity.SCALE_TYPE_TILED || b.scaleH === SkinLayoutEntity.SCALE_TYPE_TILED) {
          let I = __name(() => this.drawTiled(u, t, BitmapSkinRenderer.REGION, null), "drawTiledEntity");
          if (d != null) {
            measureResizeProfile(
              "BitmapSkinRenderer.draw.drawTiledEntity",
              I,
              "byPhaseWindow",
              d(`BitmapSkinRenderer.draw.drawTiledEntity.${p}.${b.name}`),
            );
          } else {
            I();
          }
        } else if (u.width === 1 && u.height === 1) {
          let I = __name(() => {
            this._transform.a = BitmapSkinRenderer.REGION.width;
            this._transform.b = 0;
            this._transform.c = 0;
            this._transform.d = BitmapSkinRenderer.REGION.height;
            this._transform.tx = BitmapSkinRenderer.REGION.x;
            this._transform.ty = BitmapSkinRenderer.REGION.y;
            t.draw(u, this._transform);
          }, "scaleSinglePixel");
          if (d != null) {
            measureResizeProfile(
              "BitmapSkinRenderer.draw.scaleSinglePixel",
              I,
              "byPhaseWindow",
              d(`BitmapSkinRenderer.draw.scaleSinglePixel.${p}.${b.name}`),
            );
          } else {
            I();
          }
        } else {
          let I = __name(() => this.drawScaled(u, t, BitmapSkinRenderer.REGION, null), "drawScaledEntity");
          if (d != null) {
            measureResizeProfile(
              "BitmapSkinRenderer.draw.drawScaledEntity",
              I,
              "byPhaseWindow",
              d(`BitmapSkinRenderer.draw.drawScaledEntity.${p}.${b.name}`),
            );
          } else {
            I();
          }
        }
      } finally {
        if (m) {
          u.dispose();
        }
      }
    }
  }
  configureWindowColorTransform(e) {
    this._colorTransform.redMultiplier = ((e & 16711680) >> 16) / 255;
    this._colorTransform.greenMultiplier = ((e & 65280) >> 8) / 255;
    this._colorTransform.blueMultiplier = (e & 255) / 255;
    this._colorTransform.alphaMultiplier = 1;
    this._colorTransform.redOffset = 0;
    this._colorTransform.greenOffset = 0;
    this._colorTransform.blueOffset = 0;
    this._colorTransform.alphaOffset = 0;
  }
  buildRenderCacheKey(e, t, r, a, s) {
    let o = Math.max(1, Math.ceil(a.width));
    let d = Math.max(1, Math.ceil(a.height));
    let c = !e.background && (e.color & 16777215) < 16777215 ? (e.color & 16777215).toString(16) : "ffffff";
    return [this.name, t.name, r.name, s, `${o}x${d}`, c].join("|");
  }
  getCachedRender(e) {
    let t = this._bitmapCache.get(e) ?? null;
    return t == null ? null : (this._bitmapCache.delete(e), this._bitmapCache.set(e, t), t);
  }
  shouldCacheRender(e) {
    let t = (this._renderKeyUseCounts.get(e) ?? 0) + 1;
    for (
      this._renderKeyUseCounts.set(e, t);
      this._renderKeyUseCounts.size > BitmapSkinRenderer.MAX_RENDER_COUNT_ENTRIES;
    ) {
      let value = this._renderKeyUseCounts.keys().next().value;
      if (value == null) break;
      this._renderKeyUseCounts.delete(value);
    }
    return t >= 2;
  }
  storeCachedRender(e, t) {
    let r = this._bitmapCache.get(e) ?? null;
    for (
      r != null && (r.dispose(), this._bitmapCache.delete(e)), this._bitmapCache.set(e, t);
      this._bitmapCache.size > BitmapSkinRenderer.MAX_RENDER_CACHE_SIZE;
    ) {
      let value = this._bitmapCache.keys().next().value;
      if (value == null) break;
      (this._bitmapCache.get(value) ?? null)?.dispose();
      this._bitmapCache.delete(value);
      this._renderKeyUseCounts.delete(value);
    }
  }
  drawTiled(e, t, r, a) {
    measureResizeProfile("BitmapSkinRenderer.drawTiled", () => {
      let width = e.width;
      let height = e.height;
      let d = Math.floor(r.width / width);
      let c = Math.floor(r.height / height);
      let f = r.width % width;
      let l = r.height % height;
      let flashPoint = new FlashPoint(r.x, r.y);
      let flashRectangle = new FlashRectangle(0, 0, f, e.height);
      let flashRectangle2 = new FlashRectangle(0, 0, e.width, l);
      for (let i = 0; i < c; i++) {
        flashPoint.x = r.x;
        for (let j = 0; j < d; j++) {
          if (a != null) {
            this.drawBitmapAt(e, t, flashPoint.x, flashPoint.y, a, null);
          } else {
            t.copyPixels(e, e.rect, flashPoint, null, null, true);
          }
          flashPoint.x += width;
        }
        if (f > 0) {
          if (a != null) {
            this.drawBitmapAt(
              e,
              t,
              flashPoint.x,
              flashPoint.y,
              a,
              new FlashRectangle(flashPoint.x, flashPoint.y, f, e.height),
            );
          } else {
            t.copyPixels(e, flashRectangle, flashPoint, null, null, true);
          }
        }
        flashPoint.y += height;
      }
      if (l > 0) {
        flashPoint.x = r.x;
        for (let i = 0; i < d; i++) {
          if (a != null) {
            this.drawBitmapAt(
              e,
              t,
              flashPoint.x,
              flashPoint.y,
              a,
              new FlashRectangle(flashPoint.x, flashPoint.y, e.width, l),
            );
          } else {
            t.copyPixels(e, flashRectangle2, flashPoint, null, null, true);
          }
          flashPoint.x += width;
        }
      }
    });
  }
  drawScaled(e, t, r, a) {
    measureResizeProfile("BitmapSkinRenderer.drawScaled", () => {
      let s = Math.max(1, Math.floor(r.width));
      let o = Math.max(1, Math.floor(r.height));
      this._transform.a = s / Math.max(1, e.width);
      this._transform.b = 0;
      this._transform.c = 0;
      this._transform.d = o / Math.max(1, e.height);
      this._transform.tx = 0;
      this._transform.ty = 0;
      let trackedBitmapData = new TrackedBitmapData(this, s, o, true, 0);
      recordResizeProfileSample(
        "BitmapSkinRenderer.drawScaled.bytes",
        trackedBitmapData.width * trackedBitmapData.height * 4,
        "byAllocationOwner",
        this.constructor.name,
      );
      try {
        measureResizeProfile("BitmapSkinRenderer.drawScaled.drawTemp", () => {
          trackedBitmapData.draw(e, this._transform, a, null, null, false);
        });
        BitmapSkinRenderer.COPY_POINT.x = Math.floor(r.x);
        BitmapSkinRenderer.COPY_POINT.y = Math.floor(r.y);
        measureResizeProfile("BitmapSkinRenderer.drawScaled.copyTemp", () => {
          t.copyPixels(trackedBitmapData, trackedBitmapData.rect, BitmapSkinRenderer.COPY_POINT, null, null, true);
        });
      } finally {
        trackedBitmapData.dispose();
      }
    });
  }
  scaleTypeName(e) {
    return BitmapSkinRenderer.SCALE_TYPE_NAMES.get(e) ?? `type_${e}`;
  }
  drawBitmapAt(e, t, r, a, s, o) {
    this._transform.a = 1;
    this._transform.b = 0;
    this._transform.c = 0;
    this._transform.d = 1;
    this._transform.tx = r;
    this._transform.ty = a;
    t.draw(e, this._transform, s, null, o, false);
  }
};
