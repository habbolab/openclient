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
  constructor(planeTexture, t = null, r = null, extraItemCount = 0) {
    this._planeTexture = planeTexture;
    if (t != null && t.length > 0 && extraItemCount > 0) {
      for (let s of t)
        if (s != null) {
          this._extraItemAssets.push(s);
        }
      if (this._extraItemAssets.length > 0) {
        if (r != null)
          for (let s of r)
            if (s != null) {
              this._extraItemOffsets.push(new FlashPoint(s.x, s.y));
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
  getCellHeight(e) {
    return this._planeTexture?.getBitmap(e)?.height ?? 0;
  }
  render(vector3d, t, r) {
    let bitmap = this._planeTexture?.getBitmap(vector3d) ?? null;
    if (bitmap == null) return null;
    let tilingSpriteExport = new TilingSpriteExport({ texture: bitmap, width: bitmap.width, height: bitmap.height });
    tilingSpriteExport.tilePosition.set(-(Math.trunc(t) % bitmap.width), -(Math.trunc(r) % bitmap.height));
    let o = tilingSpriteExport;
    if (!this.isStatic) {
      let container = new Container();
      container.addChild(tilingSpriteExport);
      o = container;
      let c = Math.min(this._extraItemCount, this._extraItemOffsets.length);
      let f = Math.max(this._extraItemCount, this._extraItemOffsets.length);
      let array = Randomizer.getArray(this._extraItemCount, f) ?? [];
      for (let i = 0; i < c; i++) {
        let _ = this._extraItemOffsets[array[i] ?? -1] ?? null;
        let u = this._extraItemAssets[i % this._extraItemAssets.length] ?? null;
        let p = PlaneMaterialCell.resolveNativeTexture(u);
        if (_ == null || u == null || p == null) continue;
        let m = _.x + u.offsetX;
        let v = _.y + u.offsetY;
        let w = 1;
        let I = 1;
        let C = 0;
        let W = 0;
        if (u.flipH) {
          w = -1;
          C = p.width;
          m = -(u.width + u.offsetX) + _.x;
        }
        if (u.flipV) {
          I = -1;
          W = p.height;
          v = -(u.height + u.offsetY) + _.y;
        }
        let sprite = new Sprite(p);
        sprite.scale.set(w, I);
        sprite.position.set(((m + C) >> 1) << 1, v + W);
        container.addChild(sprite);
      }
    }
    return o;
  }
  getAssetName(vector3d) {
    return this._planeTexture?.getAssetName(vector3d) ?? null;
  }
  static resolveNativeTexture(e) {
    return e == null ? null : (e.nativeTexture ?? e.asset?.content?.texture ?? null);
  }
};
