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
  updateModel(scale) {
    let updated = super.updateModel(scale);
    let assetNames =
      this.object?.getModel()?.getString(RoomObjectVariableEnum.FURNITURE_FURNI_CHEST_SHOWN_ASSET_NAMES) ?? "";
    if (scale !== 64 || assetNames == null) {
      assetNames = "";
    }
    if (this._lastAssetsStr !== assetNames) {
      this._lastAssetsStr = assetNames;
      this._floatingIconAssetNames = this._lastAssetsStr.length === 0 ? [] : this._lastAssetsStr.split(",");
      this.createIconAssets();
      updated = true;
    }
    return updated;
  }
  updateObject(visualizationScale, geometryDirection) {
    let updated = super.updateObject(visualizationScale, geometryDirection);
    let elapsedTime = this.lastUpdateTime - this._lastFloatUpdate;
    let stepDuration =
      FurnitureFurniChestVisualization.FLOATING_CYCLE_MS / (FurnitureFurniChestVisualization.FLOATING_PIXELS * 2);
    if (elapsedTime > stepDuration) {
      updated = true;
      this._lastFloatUpdate = this.lastUpdateTime;
      this._floatStep++;
      if (this._floatStep >= FurnitureFurniChestVisualization.FLOATING_PIXELS * 2) {
        this._floatStep = 0;
      }
    }
    return updated;
  }
  getAdditionalSpriteCount(scale) {
    return super.getAdditionalSpriteCount(scale) + FurnitureFurniChestVisualization.MAX_FLOATING_ICONS;
  }
  getSpriteAssetName(scale, layerId) {
    if (!this.isFloatingIcon(layerId) || scale !== 64) return super.getSpriteAssetName(scale, layerId);
    let iconIndex = layerId - this.spriteCount + FurnitureFurniChestVisualization.MAX_FLOATING_ICONS;
    return iconIndex < 0 || iconIndex >= this._floatingIconAssetNames.length
      ? super.getSpriteAssetName(scale, layerId)
      : this._floatingIconAssetNames[iconIndex];
  }
  reset() {
    super.reset();
    this.clearIconAssets();
  }
  getAsset(assetName, layerId = -1) {
    if (this.isFloatingIcon(layerId)) {
      let iconIndex = layerId - this.spriteCount + FurnitureFurniChestVisualization.MAX_FLOATING_ICONS;
      if (this._iconAssets == null) {
        this.createIconAssets();
      }
      if (iconIndex < (this._iconAssets?.length ?? 0)) return this._iconAssets?.[iconIndex] ?? null;
    }
    return super.getAsset(assetName, layerId);
  }
  getSpriteTag(scale, direction, layerId) {
    return this.isFloatingIcon(layerId)
      ? `${FurnitureFurniChestVisualization.FLOATING_ICON_TAG_PREFIX}${layerId - this.spriteCount + FurnitureFurniChestVisualization.MAX_FLOATING_ICONS}`
      : super.getSpriteTag(scale, direction, layerId);
  }
  getSpriteAlpha(scale, direction, layerId) {
    let spriteAlpha = super.getSpriteAlpha(scale, direction, layerId);
    if (this.isFloatingIcon(layerId)) {
      let iconIndex = layerId - this.spriteCount + FurnitureFurniChestVisualization.MAX_FLOATING_ICONS;
      let iconAlpha = this._floatingIconData[iconIndex]?.[5];
      return iconAlpha != null ? iconAlpha * spriteAlpha : spriteAlpha;
    }
    return spriteAlpha;
  }
  getSpriteMouseCapture(scale, direction, layerId) {
    return this.isFloatingIcon(layerId) ? false : super.getSpriteMouseCapture(scale, direction, layerId);
  }
  getSpriteXOffset(scale, direction, layerId) {
    if (this.isFloatingIcon(layerId)) {
      let iconIndex = layerId - this.spriteCount + FurnitureFurniChestVisualization.MAX_FLOATING_ICONS;
      let iconData = this._floatingIconData[iconIndex];
      if (iconData != null) {
        let mirroredByDirection = Math.trunc(direction / 2) % 2 === 1;
        let offsetX = iconData[0];
        let iconWidth = iconData[3];
        if (this._iconsMirrored !== mirroredByDirection) {
          offsetX = -offsetX;
        }
        return offsetX - iconWidth / 2;
      }
    }
    return super.getSpriteXOffset(scale, direction, layerId);
  }
  getSpriteYOffset(scale, direction, layerId) {
    if (this.isFloatingIcon(layerId)) {
      let iconIndex = layerId - this.spriteCount + FurnitureFurniChestVisualization.MAX_FLOATING_ICONS;
      let iconData = this._floatingIconData[iconIndex];
      if (iconData != null) {
        let offsetY = iconData[1];
        let iconHeight = iconData[4];
        let floatPhase = iconData[7];
        let floatOffset = (this._floatStep + floatPhase) % (FurnitureFurniChestVisualization.FLOATING_PIXELS * 2);
        if (floatOffset > FurnitureFurniChestVisualization.FLOATING_PIXELS) {
          floatOffset =
            FurnitureFurniChestVisualization.FLOATING_PIXELS -
            (floatOffset - FurnitureFurniChestVisualization.FLOATING_PIXELS);
        }
        return offsetY + iconHeight / 2 - floatOffset;
      }
    }
    return super.getSpriteYOffset(scale, direction, layerId);
  }
  getSpriteZOffset(scale, direction, layerId) {
    if (this.isFloatingIcon(layerId)) {
      let iconIndex = layerId - this.spriteCount + FurnitureFurniChestVisualization.MAX_FLOATING_ICONS;
      return this._floatingIconData[iconIndex]?.[6] ?? 0;
    }
    return super.getSpriteZOffset(scale, direction, layerId);
  }
  getSpriteInk(scale, direction, layerId) {
    return this.isFloatingIcon(layerId) ? LayerData.DEFAULT_INK : super.getSpriteInk(scale, direction, layerId);
  }
  getSpriteFilters(scale, direction, layerId) {
    return this.isFloatingIcon(layerId)
      ? FurnitureFurniChestVisualization.FLOATING_ICON_GLOW_FILTER
      : super.getSpriteFilters(scale, direction, layerId);
  }
  getSpriteFlipH(scale, direction, layerId) {
    if (this.isFloatingIcon(layerId)) {
      let iconIndex = layerId - this.spriteCount + FurnitureFurniChestVisualization.MAX_FLOATING_ICONS;
      let iconData = this._floatingIconData[iconIndex];
      if (iconData != null) {
        let mirroredByDirection = Math.trunc(direction / 2) % 2 === 1;
        let iconFlipH = iconData[2];
        return (this._iconsMirrored !== mirroredByDirection) !== iconFlipH;
      }
    }
    return super.getSpriteFlipH(scale, direction, layerId);
  }
  isFloatingIcon(layerId) {
    let iconIndex = layerId - this.spriteCount + FurnitureFurniChestVisualization.MAX_FLOATING_ICONS;
    return iconIndex >= 0 && iconIndex < this._floatingIconData.length;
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
    let iconCount = Math.min(FurnitureFurniChestVisualization.MAX_FLOATING_ICONS, this._floatingIconAssetNames.length);
    let positions = FurnitureFurniChestVisualization.ICON_POSITIONING[iconCount] ?? [];
    for (let i = 0; i < iconCount; i++) {
      let assetName = this._floatingIconAssetNames[i] ?? "";
      let asset = this.assetCollection?.getAsset(assetName) ?? null;
      this._iconAssets.push(asset);
      let placement = positions[i] ?? [0, 0, 0, 0];
      let offsetX = placement[0] + Math.random() * ((placement[2] ?? 0) + 1) - (placement[2] ?? 0) / 2;
      let offsetY = placement[1] + Math.random() * ((placement[3] ?? 0) + 1) - (placement[3] ?? 0) / 2;
      let flipH = Math.random() < 0.5;
      let width = asset?.width ?? 30;
      let height = asset?.height ?? 30;
      let alpha = this.calculateAlphaForYOffset(offsetY);
      let depth = 0.001 + offsetY / 1e4;
      let floatPhase = FurnitureFurniChestVisualization.RANDOMIZE_FLOAT_PHASE
        ? Math.floor(Math.random() * (FurnitureFurniChestVisualization.FLOATING_PIXELS * 2 + 1))
        : 0;
      this._floatingIconData.push([offsetX, offsetY, flipH, width, height, alpha, depth, floatPhase]);
    }
  }
  calculateAlphaForYOffset(yOffset) {
    let ratio = (yOffset - -40) / -60;
    let maxAlpha = 0.9;
    let minAlpha = 0.4;
    let alpha = maxAlpha + (minAlpha - maxAlpha) * ratio;
    alpha = Math.max(alpha, minAlpha);
    alpha = Math.min(alpha, maxAlpha);
    return alpha;
  }
};
