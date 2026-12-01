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
  constructor(e, t = null, r = null, a = 0) {
    this._planeTexture = e;
    if (t != null && t.length > 0 && a > 0) {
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
        this._extraItemCount = a;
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
  render(e, t, r) {
    let a = this._planeTexture?.getBitmap(e) ?? null;
    if (a == null) return null;
    let s = new TilingSpriteExport({ texture: a, width: a.width, height: a.height });
    if (t !== 0 || r !== 0) {
      for (; t < 0;) t += a.width;
      for (; r < 0;) r += a.height;
      s.tilePosition.set(t % a.width, r % a.height);
      s.applyAnchorToTexture = true;
      if (t !== 0) {
        s.anchor.x = 1;
        s.scale.x = -1;
      }
      if (r !== 0) {
        s.anchor.y = 1;
        s.scale.y = -1;
      }
    }
    let o = s;
    if (!this.isStatic) {
      let d = new Container();
      d.addChild(s);
      o = d;
      let c = Math.min(this._extraItemCount, this._extraItemOffsets.length);
      let f = Math.max(this._extraItemCount, this._extraItemOffsets.length);
      let l = Randomizer.getArray(this._extraItemCount, f) ?? [];
      for (let b = 0; b < c; b++) {
        let _ = this._extraItemOffsets[l[b] ?? -1] ?? null;
        let u = this._extraItemAssets[b % this._extraItemAssets.length] ?? null;
        let p = PlaneMaterialCell.resolveNativeTexture(u);
        if (_ == null || u == null || p == null) continue;
        let m = _.x + u.offsetX;
        let v = _.y + u.offsetY;
        let w = 1;
        let I = 1;
        let C = 0;
        let E = 0;
        if (u.flipH) {
          w = -1;
          C = p.width;
          m = -(u.width + u.offsetX) + _.x;
        }
        if (u.flipV) {
          I = -1;
          E = p.height;
          v = -(u.height + u.offsetY) + _.y;
        }
        let R = new Sprite(p);
        R.scale.set(w, I);
        R.position.set(((m + C) >> 1) << 1, v + E);
        d.addChild(R);
      }
    }
    return o;
  }
  getAssetName(e) {
    return this._planeTexture?.getAssetName(e) ?? null;
  }
  static resolveNativeTexture(e) {
    return e == null ? null : (e.nativeTexture ?? e.asset?.content?.texture ?? null);
  }
};
