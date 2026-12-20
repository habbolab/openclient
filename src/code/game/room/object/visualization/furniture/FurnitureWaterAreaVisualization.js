var FurnitureWaterAreaVisualization = class FurnitureWaterAreaVisualization extends AnimatedFurnitureVisualization {
  static {
    __name(this, "FurnitureWaterAreaVisualization");
  }
  static SHORE_SPRITE_TAG = "shore";
  _hasAnyBorder = true;
  _borderFlags = [];
  _borderCutTypes = [];
  _createdInstanceMaskSizes = [];
  _needsShoreUpdate = false;
  _sizeX = 0;
  _sizeY = 0;
  _shoreSpriteIndex = 0;
  _shoreSpriteIndexScale = -1;
  _shoreSpriteIndexDirection = -1;
  _shoreMaskBitmap = null;
  dispose() {
    let assetCollection = this.assetCollection;
    let object = this.object;
    if (assetCollection != null && object != null) {
      for (let size of this._createdInstanceMaskSizes)
        ShoreMaskCreatorUtility.disposeInstanceMask(object.getInstanceId(), size, assetCollection);
      this._createdInstanceMaskSizes = [];
    }
    this._shoreMaskBitmap?.dispose();
    this._shoreMaskBitmap = null;
    super.dispose();
  }
  updateObject(visualizationScale, geometryDirection) {
    return super.updateObject(visualizationScale, geometryDirection)
      ? ((this._needsShoreUpdate = true), this.updateBorderData(), true)
      : false;
  }
  updateAnimation(scale) {
    let updatedLayers = super.updateAnimation(scale);
    if (this.updateInstanceShoreMask(scale)) {
      let shoreSpriteIndex = this.getShoreSpriteIndex(scale);
      if (shoreSpriteIndex >= 0) {
        updatedLayers |= 1 << shoreSpriteIndex;
      }
    }
    return updatedLayers;
  }
  getSpriteAssetName(scale, layerId) {
    if (scale === 1 || layerId !== this.getShoreSpriteIndex(scale)) return super.getSpriteAssetName(scale, layerId);
    if (!this._hasAnyBorder) return "";
    let object = this.object;
    return object != null
      ? ShoreMaskCreatorUtility.getInstanceMaskName(object.getInstanceId(), this.getSize(scale))
      : "";
  }
  setAnimation(animationId) {
    super.setAnimation(0);
  }
  getShoreSpriteIndex(shoreSpriteIndexScale) {
    if (this._shoreSpriteIndexScale === shoreSpriteIndexScale && this._shoreSpriteIndexDirection === this.direction)
      return this._shoreSpriteIndex;
    for (let i = this.spriteCount - 1; i >= 0; i--)
      if (
        this.getSpriteTag(shoreSpriteIndexScale, this.direction, i) === FurnitureWaterAreaVisualization.SHORE_SPRITE_TAG
      ) {
        this._shoreSpriteIndex = i;
        this._shoreSpriteIndexScale = shoreSpriteIndexScale;
        this._shoreSpriteIndexDirection = this.direction;
        return this._shoreSpriteIndex;
      }
    return -1;
  }
  getShoreAsset(scale) {
    let shoreSpriteIndex = this.getShoreSpriteIndex(scale);
    if (shoreSpriteIndex < 0) return null;
    let spriteAssetName = super.getSpriteAssetName(scale, shoreSpriteIndex);
    return spriteAssetName.length > 0 ? (this.assetCollection?.getAsset(spriteAssetName) ?? null) : null;
  }
  getShoreAssetLayerA(scale) {
    return this.getShoreAssetForLayer(scale, "a");
  }
  getShoreAssetLayerB(scale) {
    return this.getShoreAssetForLayer(scale, "b");
  }
  getShoreAssetForLayer(scale, layerName) {
    let shoreSpriteIndex = this.getShoreSpriteIndex(scale);
    if (shoreSpriteIndex < 0) return null;
    let spriteAssetName = super.getSpriteAssetName(scale, shoreSpriteIndex);
    if (spriteAssetName.length === 0) return null;
    let nameParts = spriteAssetName.split("_");
    return nameParts.length < 3
      ? null
      : ((nameParts[nameParts.length - 3] = layerName), this.assetCollection?.getAsset(nameParts.join("_")) ?? null);
  }
  getInstanceMask(scale) {
    let object = this.object;
    let assetCollection = this.assetCollection;
    if (object == null || assetCollection == null) return null;
    let size = this.getSize(scale);
    let instanceMask = ShoreMaskCreatorUtility.getInstanceMask(
      object.getInstanceId(),
      size,
      assetCollection,
      this.getShoreAsset(scale),
    );
    if (instanceMask != null && !this._createdInstanceMaskSizes.includes(size)) {
      this._createdInstanceMaskSizes.push(size);
    }
    return instanceMask;
  }
  getAreaStateValue() {
    let state = this.object?.getState(0) ?? 0;
    return state >= 0 ? Math.trunc(state) : 0;
  }
  updateBorderData() {
    this.resetBorders();
    if (this.object == null) return;
    let areaState = this.getAreaStateValue();
    let areaData = this.getAreaData();
    let width = this._sizeX + 2;
    let height = this._sizeY + 2;
    let row = areaData[height - 1];
    for (let i = width - 1; i >= 0; i--) {
      if ((areaState & 1) !== 0) {
        row[i] = true;
      }
      areaState >>= 1;
    }
    for (let i = height - 2; i >= 1; i--) {
      row = areaData[i];
      if ((areaState & 1) !== 0) {
        row[width - 1] = true;
      }
      areaState >>= 1;
      if ((areaState & 1) !== 0) {
        row[0] = true;
      }
      areaState >>= 1;
    }
    row = areaData[0];
    for (let i = width - 1; i >= 0; i--) {
      if ((areaState & 1) !== 0) {
        row[i] = true;
      }
      areaState >>= 1;
    }
    let borderIndex = 0;
    borderIndex = this.updateTopBorder(areaData, borderIndex);
    borderIndex = this.updateRightBorder(areaData, borderIndex);
    borderIndex = this.updateBottomBorder(areaData, borderIndex);
    this.updateLeftBorder(areaData, borderIndex);
    this._hasAnyBorder = this._borderFlags.some((flag) => flag);
  }
  updateTopBorder(areaData, borderIndex) {
    let width = this._sizeX + 2;
    let topRow = areaData[0];
    let secondRow = areaData[1];
    for (let i = 1; i < width - 1; i++) {
      if (!topRow[i]) {
        this._borderFlags[borderIndex] = true;
        let leftCut =
          !secondRow[i - 1] && !topRow[i - 1]
            ? ShoreMaskCreatorUtility.OUTER_CUT
            : topRow[i - 1]
              ? ShoreMaskCreatorUtility.INNER_CUT
              : ShoreMaskCreatorUtility.STRAIGHT_CUT;
        let rightCut =
          !secondRow[i + 1] && !topRow[i + 1]
            ? ShoreMaskCreatorUtility.OUTER_CUT
            : topRow[i + 1]
              ? ShoreMaskCreatorUtility.INNER_CUT
              : ShoreMaskCreatorUtility.STRAIGHT_CUT;
        this._borderCutTypes[borderIndex] = ShoreMaskCreatorUtility.getBorderType(leftCut, rightCut);
      }
      borderIndex++;
    }
    return borderIndex;
  }
  updateRightBorder(areaData, borderIndex) {
    let width = this._sizeX + 2;
    let height = this._sizeY + 2;
    for (let i = 1; i < height - 1; i++) {
      let row = areaData[i];
      let previousRow = areaData[i - 1];
      let nextRow = areaData[i + 1];
      if (!row[width - 1]) {
        this._borderFlags[borderIndex] = true;
        let previousCut =
          !previousRow[width - 2] && !previousRow[width - 1]
            ? ShoreMaskCreatorUtility.OUTER_CUT
            : previousRow[width - 1]
              ? ShoreMaskCreatorUtility.INNER_CUT
              : ShoreMaskCreatorUtility.STRAIGHT_CUT;
        let nextCut =
          !nextRow[width - 2] && !nextRow[width - 1]
            ? ShoreMaskCreatorUtility.OUTER_CUT
            : nextRow[width - 1]
              ? ShoreMaskCreatorUtility.INNER_CUT
              : ShoreMaskCreatorUtility.STRAIGHT_CUT;
        this._borderCutTypes[borderIndex] = ShoreMaskCreatorUtility.getBorderType(previousCut, nextCut);
      }
      borderIndex++;
    }
    return borderIndex;
  }
  updateBottomBorder(areaData, borderIndex) {
    let width = this._sizeX + 2;
    let height = this._sizeY + 2;
    let bottomRow = areaData[height - 1];
    let innerRow = areaData[height - 2];
    for (let i = width - 2; i >= 1; i--) {
      if (!bottomRow[i]) {
        this._borderFlags[borderIndex] = true;
        let rightCut =
          !innerRow[i + 1] && !bottomRow[i + 1]
            ? ShoreMaskCreatorUtility.OUTER_CUT
            : bottomRow[i + 1]
              ? ShoreMaskCreatorUtility.INNER_CUT
              : ShoreMaskCreatorUtility.STRAIGHT_CUT;
        let leftCut =
          !innerRow[i - 1] && !bottomRow[i - 1]
            ? ShoreMaskCreatorUtility.OUTER_CUT
            : bottomRow[i - 1]
              ? ShoreMaskCreatorUtility.INNER_CUT
              : ShoreMaskCreatorUtility.STRAIGHT_CUT;
        this._borderCutTypes[borderIndex] = ShoreMaskCreatorUtility.getBorderType(rightCut, leftCut);
      }
      borderIndex++;
    }
    return borderIndex;
  }
  updateLeftBorder(areaData, borderIndex) {
    let height = this._sizeY + 2;
    for (let i = height - 2; i >= 1; i--) {
      let row = areaData[i];
      let nextRow = areaData[i + 1];
      let previousRow = areaData[i - 1];
      if (!row[0]) {
        this._borderFlags[borderIndex] = true;
        let nextCut =
          !nextRow[1] && !nextRow[0]
            ? ShoreMaskCreatorUtility.OUTER_CUT
            : nextRow[0]
              ? ShoreMaskCreatorUtility.INNER_CUT
              : ShoreMaskCreatorUtility.STRAIGHT_CUT;
        let previousCut =
          !previousRow[1] && !previousRow[0]
            ? ShoreMaskCreatorUtility.OUTER_CUT
            : previousRow[0]
              ? ShoreMaskCreatorUtility.INNER_CUT
              : ShoreMaskCreatorUtility.STRAIGHT_CUT;
        this._borderCutTypes[borderIndex] = ShoreMaskCreatorUtility.getBorderType(nextCut, previousCut);
      }
      borderIndex++;
    }
    return borderIndex;
  }
  resetBorders() {
    if (this._sizeX === 0 || this._sizeY === 0) {
      let model = this.object?.getModel();
      if (model == null) return;
      this._sizeX = model.getNumber(RoomObjectVariableEnum.FURNITURE_SIZE_X);
      this._sizeY = model.getNumber(RoomObjectVariableEnum.FURNITURE_SIZE_Y);
    }
    this._borderFlags = [];
    this._borderCutTypes = [];
    for (let i = 0; i < this._sizeX * 2 + this._sizeY * 2; i++) {
      this._borderFlags.push(false);
      this._borderCutTypes.push(ShoreMaskCreatorUtility.STRAIGHT_CUT);
    }
  }
  getAreaData() {
    let width = this._sizeX + 2;
    let height = this._sizeY + 2;
    let areaData = [];
    for (let i = 0; i < height; i++) {
      let row = [];
      for (let j = width - 1; j >= 0; j--) row.push(false);
      areaData.push(row);
    }
    for (let i = 1; i < height - 1; i++) {
      let row = areaData[i];
      for (let j = 1; j < width - 1; j++) row[j] = true;
    }
    return areaData;
  }
  initializeShoreMasks(scale) {
    return ShoreMaskCreatorUtility.initializeShoreMasks(
      this.getSize(scale),
      this.assetCollection,
      this.getShoreAsset(scale),
    );
  }
  createShoreMask(width, height, scale) {
    if (this._shoreMaskBitmap == null || this._shoreMaskBitmap.width < width || this._shoreMaskBitmap.height < height) {
      this._shoreMaskBitmap?.dispose();
      this._shoreMaskBitmap = ShoreMaskCreatorUtility.createEmptyMask(width, height);
    }
    return ShoreMaskCreatorUtility.createShoreMask2x2(
      this._shoreMaskBitmap,
      this.getSize(scale),
      this._borderFlags,
      this._borderCutTypes,
      this.assetCollection,
    );
  }
  multiplyAlpha(bitmapData, alphaSource) {
    let result = bitmapData.clone();
    for (let i = 0; i < result.height; i++)
      for (let j = 0; j < result.width; j++) {
        let pixel = result.getPixel32(j, i) >>> 0;
        let alpha = (pixel >>> 24) & 255;
        let maskAlpha = (alphaSource.getPixel32(j, i) >>> 24) & 255;
        let combinedAlpha = Math.trunc((alpha * maskAlpha) / 255);
        result.setPixel32(j, i, ((combinedAlpha << 24) | (pixel & 16777215)) >>> 0);
      }
    return result;
  }
  replaceAlpha(bitmapData, alphaSource) {
    let result = bitmapData.clone();
    for (let i = 0; i < result.height; i++)
      for (let j = 0; j < result.width; j++) {
        let pixel = result.getPixel32(j, i) >>> 0;
        let alpha = (alphaSource.getPixel32(j, i) >>> 24) & 255;
        result.setPixel32(j, i, ((alpha << 24) | (pixel & 16777215)) >>> 0);
      }
    return result;
  }
  composeShoreLayers(shoreMask, scale, shoreAsset, shoreContent) {
    let bitmapData = new BitmapData(shoreMask.width, shoreMask.height, true, 0);
    let content = this.getShoreAssetLayerB(scale)?.asset?.content;
    let shoreAssetLayerA = this.getShoreAssetLayerA(scale);
    let shoreLayerAContent = shoreAssetLayerA?.asset?.content;
    if (content != null && content.width > 0 && content.height > 0) {
      bitmapData.fillRect(bitmapData.rect, content.getPixel32(0, 0));
    }
    if (shoreLayerAContent != null) {
      let flashPoint = new FlashPoint(
        Math.trunc((shoreAssetLayerA?.offsetX ?? 0) - shoreAsset.offsetX),
        Math.trunc((shoreAssetLayerA?.offsetY ?? 0) - shoreAsset.offsetY),
      );
      bitmapData.copyPixels(shoreLayerAContent, shoreLayerAContent.rect, flashPoint, null, null, true);
    }
    bitmapData.copyPixels(shoreContent, shoreContent.rect, new FlashPoint(0, 0), null, null, true);
    return bitmapData;
  }
  createSolidMask(alphaSource) {
    let bitmapData = new BitmapData(alphaSource.width, alphaSource.height, true, 0);
    for (let i = 0; i < alphaSource.height; i++)
      for (let j = 0; j < alphaSource.width; j++)
        if (((alphaSource.getPixel32(j, i) >>> 24) & 255) > 0) {
          bitmapData.setPixel32(j, i, 4294967295);
        }
    return bitmapData;
  }
  updateInstanceShoreMask(scale) {
    if (!this._needsShoreUpdate) return false;
    let instanceMask = this.getInstanceMask(scale);
    if (instanceMask?.asset == null || !this.initializeShoreMasks(scale)) return false;
    let asset = instanceMask.asset;
    if (!(asset instanceof BitmapDataAsset)) return false;
    let width = instanceMask.width;
    let height = instanceMask.height;
    if (width <= 0 || height <= 0) return false;
    let shoreMask = this.createShoreMask(width, height, scale);
    let shoreAsset = this.getShoreAsset(scale);
    let content = shoreAsset?.asset?.content;
    if (shoreAsset == null || content == null) return false;
    let composedLayers = this.composeShoreLayers(shoreMask, scale, shoreAsset, content);
    let alphaReplaced = this.replaceAlpha(composedLayers, shoreMask);
    let solidMask = this.createSolidMask(alphaReplaced);
    let maskedContent = this.multiplyAlpha(content, shoreMask);
    let result = this.multiplyAlpha(maskedContent, solidMask);
    composedLayers.dispose();
    alphaReplaced.dispose();
    solidMask.dispose();
    maskedContent.dispose();
    asset.setUnknownContent(result);
    this._needsShoreUpdate = false;
    return true;
  }
};
