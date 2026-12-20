var PlaneMaterialCell = class PlaneMaterialCell {
  static {
    __name(this, "PlaneMaterialCell");
  }
  _planeTexture;
  _extraItemOffsets = [];
  _extraItemAssets = [];
  _extraItemCount = 0;
  get isStatic() {
    return this._extraItemCount === 0;
  }
  constructor(planeTexture, extraItemAssets = null, extraItemOffsets = null, extraItemCount = 0) {
    this._planeTexture = planeTexture;
    if (extraItemAssets != null && extraItemAssets.length > 0 && extraItemCount > 0) {
      for (let extraItemAsset of extraItemAssets)
        if (extraItemAsset != null) {
          this._extraItemAssets.push(extraItemAsset);
        }
      if (this._extraItemAssets.length > 0) {
        if (extraItemOffsets != null)
          for (let extraItemOffset of extraItemOffsets)
            if (extraItemOffset != null) {
              this._extraItemOffsets.push(new FlashPoint(extraItemOffset.x, extraItemOffset.y));
            }
        this._extraItemCount = extraItemCount;
      }
    }
  }
  dispose() {
    this._planeTexture?.dispose();
    this._planeTexture = null;
    this._extraItemAssets = [];
    this._extraItemOffsets = [];
    this._extraItemCount = 0;
  }
  clearCache() {}
  getCellHeight(normal) {
    return this._planeTexture?.getBitmap(normal)?.height ?? 0;
  }
  render(vector3d, offsetX, offsetY) {
    let bitmap = this._planeTexture?.getBitmap(vector3d) ?? null;
    if (bitmap == null) return null;
    let tilingSpriteExport = new TilingSpriteExport({ texture: bitmap, width: bitmap.width, height: bitmap.height });
    tilingSpriteExport.tilePosition.set(-(Math.trunc(offsetX) % bitmap.width), -(Math.trunc(offsetY) % bitmap.height));
    let displayObject = tilingSpriteExport;
    if (!this.isStatic) {
      let container = new Container();
      container.addChild(tilingSpriteExport);
      displayObject = container;
      let itemCount = Math.min(this._extraItemCount, this._extraItemOffsets.length);
      let poolSize = Math.max(this._extraItemCount, this._extraItemOffsets.length);
      let array = Randomizer.getArray(this._extraItemCount, poolSize) ?? [];
      for (let i = 0; i < itemCount; i++) {
        let itemOffset = this._extraItemOffsets[array[i] ?? -1] ?? null;
        let asset = this._extraItemAssets[i % this._extraItemAssets.length] ?? null;
        let texture = PlaneMaterialCell.resolveNativeTexture(asset);
        if (itemOffset == null || asset == null || texture == null) continue;
        let spriteX = itemOffset.x + asset.offsetX;
        let spriteY = itemOffset.y + asset.offsetY;
        let scaleX = 1;
        let scaleY = 1;
        let flipShiftX = 0;
        let flipShiftY = 0;
        if (asset.flipH) {
          scaleX = -1;
          flipShiftX = texture.width;
          spriteX = -(asset.width + asset.offsetX) + itemOffset.x;
        }
        if (asset.flipV) {
          scaleY = -1;
          flipShiftY = texture.height;
          spriteY = -(asset.height + asset.offsetY) + itemOffset.y;
        }
        let sprite = new Sprite(texture);
        sprite.scale.set(scaleX, scaleY);
        sprite.position.set(((spriteX + flipShiftX) >> 1) << 1, spriteY + flipShiftY);
        container.addChild(sprite);
      }
    }
    return displayObject;
  }
  getAssetName(vector3d) {
    return this._planeTexture?.getAssetName(vector3d) ?? null;
  }
  static resolveNativeTexture(graphicAsset) {
    return graphicAsset == null ? null : (graphicAsset.nativeTexture ?? graphicAsset.asset?.content?.texture ?? null);
  }
};
