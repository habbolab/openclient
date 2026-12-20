var FurnitureFurniChestVisualization = class FurnitureFurniChestVisualization extends FurnitureChestVisualization {
  static {
    __name(this, "FurnitureFurniChestVisualization");
  }
  static FLOATING_ICON_GLOW_FILTER = [new GlowFilter(16777215, 1, 2, 2, 10, 1, false, false)];
  static FLOATING_ICON_TAG_PREFIX = "floating_icon_";
  static MAX_FLOATING_ICONS = 4;
  static FLOATING_PIXELS = 2;
  static FLOATING_CYCLE_MS = 1200;
  static RANDOMIZE_FLOAT_PHASE = false;
  static ICON_POSITIONING = [
    [],
    [[0, -68, 17, 17]],
    [
      [16, -70, 4, 4],
      [-14, -59, 4, 4],
    ],
    [
      [12, -52, 2, 2],
      [-17, -70, 3, 2],
      [17, -87, 7, 2],
    ],
    [
      [14, -50, 2, 2],
      [-14, -59, 2, 2],
      [19, -78, 4, 2],
      [-20, -90, 4, 2],
    ],
  ];
  _iconAssets = null;
  _lastAssetsStr = "";
  _floatingIconAssetNames = [];
  _iconsMirrored = false;
  _floatingIconData = [];
  _floatStep = 0;
  _lastFloatUpdate = -1;
  updateModel(e) {
    let t = super.updateModel(e);
    let r = this.object?.getModel()?.getString(RoomObjectVariableEnum.FURNITURE_FURNI_CHEST_SHOWN_ASSET_NAMES) ?? "";
    if (e !== 64 || r == null) {
      r = "";
    }
    if (this._lastAssetsStr !== r) {
      this._lastAssetsStr = r;
      this._floatingIconAssetNames = this._lastAssetsStr.length === 0 ? [] : this._lastAssetsStr.split(",");
      this.createIconAssets();
      t = true;
    }
    return t;
  }
  updateObject(e, t) {
    let r = super.updateObject(e, t);
    let a = this.lastUpdateTime - this._lastFloatUpdate;
    let s = FurnitureFurniChestVisualization.FLOATING_CYCLE_MS / (FurnitureFurniChestVisualization.FLOATING_PIXELS * 2);
    if (a > s) {
      r = true;
      this._lastFloatUpdate = this.lastUpdateTime;
      this._floatStep++;
      if (this._floatStep >= FurnitureFurniChestVisualization.FLOATING_PIXELS * 2) {
        this._floatStep = 0;
      }
    }
    return r;
  }
  getAdditionalSpriteCount(e) {
    return super.getAdditionalSpriteCount(e) + FurnitureFurniChestVisualization.MAX_FLOATING_ICONS;
  }
  getSpriteAssetName(e, t) {
    if (!this.isFloatingIcon(t) || e !== 64) return super.getSpriteAssetName(e, t);
    let r = t - this.spriteCount + FurnitureFurniChestVisualization.MAX_FLOATING_ICONS;
    return r < 0 || r >= this._floatingIconAssetNames.length
      ? super.getSpriteAssetName(e, t)
      : this._floatingIconAssetNames[r];
  }
  reset() {
    super.reset();
    this.clearIconAssets();
  }
  getAsset(e, t = -1) {
    if (this.isFloatingIcon(t)) {
      let r = t - this.spriteCount + FurnitureFurniChestVisualization.MAX_FLOATING_ICONS;
      if (this._iconAssets == null) {
        this.createIconAssets();
      }
      if (r < (this._iconAssets?.length ?? 0)) return this._iconAssets?.[r] ?? null;
    }
    return super.getAsset(e, t);
  }
  getSpriteTag(e, t, r) {
    return this.isFloatingIcon(r)
      ? `${FurnitureFurniChestVisualization.FLOATING_ICON_TAG_PREFIX}${r - this.spriteCount + FurnitureFurniChestVisualization.MAX_FLOATING_ICONS}`
      : super.getSpriteTag(e, t, r);
  }
  getSpriteAlpha(e, t, r) {
    let spriteAlpha = super.getSpriteAlpha(e, t, r);
    if (this.isFloatingIcon(r)) {
      let s = r - this.spriteCount + FurnitureFurniChestVisualization.MAX_FLOATING_ICONS;
      let o = this._floatingIconData[s]?.[5];
      return o != null ? o * spriteAlpha : spriteAlpha;
    }
    return spriteAlpha;
  }
  getSpriteMouseCapture(e, t, r) {
    return this.isFloatingIcon(r) ? false : super.getSpriteMouseCapture(e, t, r);
  }
  getSpriteXOffset(e, t, r) {
    if (this.isFloatingIcon(r)) {
      let a = r - this.spriteCount + FurnitureFurniChestVisualization.MAX_FLOATING_ICONS;
      let s = this._floatingIconData[a];
      if (s != null) {
        let o = Math.trunc(t / 2) % 2 === 1;
        let d = s[0];
        let c = s[3];
        if (this._iconsMirrored !== o) {
          d = -d;
        }
        return d - c / 2;
      }
    }
    return super.getSpriteXOffset(e, t, r);
  }
  getSpriteYOffset(e, t, r) {
    if (this.isFloatingIcon(r)) {
      let a = r - this.spriteCount + FurnitureFurniChestVisualization.MAX_FLOATING_ICONS;
      let s = this._floatingIconData[a];
      if (s != null) {
        let o = s[1];
        let d = s[4];
        let c = s[7];
        let f = (this._floatStep + c) % (FurnitureFurniChestVisualization.FLOATING_PIXELS * 2);
        if (f > FurnitureFurniChestVisualization.FLOATING_PIXELS) {
          f = FurnitureFurniChestVisualization.FLOATING_PIXELS - (f - FurnitureFurniChestVisualization.FLOATING_PIXELS);
        }
        return o + d / 2 - f;
      }
    }
    return super.getSpriteYOffset(e, t, r);
  }
  getSpriteZOffset(e, t, r) {
    if (this.isFloatingIcon(r)) {
      let a = r - this.spriteCount + FurnitureFurniChestVisualization.MAX_FLOATING_ICONS;
      return this._floatingIconData[a]?.[6] ?? 0;
    }
    return super.getSpriteZOffset(e, t, r);
  }
  getSpriteInk(e, t, r) {
    return this.isFloatingIcon(r) ? LayerData.DEFAULT_INK : super.getSpriteInk(e, t, r);
  }
  getSpriteFilters(e, t, r) {
    return this.isFloatingIcon(r)
      ? FurnitureFurniChestVisualization.FLOATING_ICON_GLOW_FILTER
      : super.getSpriteFilters(e, t, r);
  }
  getSpriteFlipH(e, t, r) {
    if (this.isFloatingIcon(r)) {
      let a = r - this.spriteCount + FurnitureFurniChestVisualization.MAX_FLOATING_ICONS;
      let s = this._floatingIconData[a];
      if (s != null) {
        let o = Math.trunc(t / 2) % 2 === 1;
        let d = s[2];
        return (this._iconsMirrored !== o) !== d;
      }
    }
    return super.getSpriteFlipH(e, t, r);
  }
  isFloatingIcon(e) {
    let t = e - this.spriteCount + FurnitureFurniChestVisualization.MAX_FLOATING_ICONS;
    return t >= 0 && t < this._floatingIconData.length;
  }
  clearIconAssets() {
    this._iconAssets = null;
  }
  createIconAssets() {
    this.clearIconAssets();
    this._iconAssets = [];
    this._floatingIconData = [];
    this._iconsMirrored = Math.random() < 0.5;
    this._floatStep = 0;
    this._lastFloatUpdate = this.lastUpdateTime;
    let e = Math.min(FurnitureFurniChestVisualization.MAX_FLOATING_ICONS, this._floatingIconAssetNames.length);
    let t = FurnitureFurniChestVisualization.ICON_POSITIONING[e] ?? [];
    for (let i = 0; i < e; i++) {
      let a = this._floatingIconAssetNames[i] ?? "";
      let asset = this.assetCollection?.getAsset(a) ?? null;
      this._iconAssets.push(asset);
      let o = t[i] ?? [0, 0, 0, 0];
      let d = o[0] + Math.random() * ((o[2] ?? 0) + 1) - (o[2] ?? 0) / 2;
      let c = o[1] + Math.random() * ((o[3] ?? 0) + 1) - (o[3] ?? 0) / 2;
      let f = Math.random() < 0.5;
      let width = asset?.width ?? 30;
      let height = asset?.height ?? 30;
      let _ = this.calculateAlphaForYOffset(c);
      let u = 0.001 + c / 1e4;
      let p = FurnitureFurniChestVisualization.RANDOMIZE_FLOAT_PHASE
        ? Math.floor(Math.random() * (FurnitureFurniChestVisualization.FLOATING_PIXELS * 2 + 1))
        : 0;
      this._floatingIconData.push([d, c, f, width, height, _, u, p]);
    }
  }
  calculateAlphaForYOffset(e) {
    let a = (e - -40) / -60;
    let s = 0.9;
    let o = 0.4;
    let d = s + (o - s) * a;
    d = Math.max(d, o);
    d = Math.min(d, s);
    return d;
  }
};
