var FurnitureCuboidVisualization = class extends RoomObjectSpriteVisualization {
  static {
    __name(this, "FurnitureCuboidVisualization");
  }
  _assetSource = null;
  _planes = [];
  _planesInitialized = false;
  _assetNameVersion = 0;
  dispose() {
    super.dispose();
    this._assetSource?.dispose();
    this._assetSource = null;
    for (let e of this._planes) e.dispose();
    this._planes = [];
  }
  initialize(e) {
    this.reset();
    return true;
  }
  update(e, t, r, a) {
    let s = this.object;
    if (!(s == null || e == null)) {
      if (this._assetSource == null) {
        this._assetSource = new AssetLibrary(`furniture cuboid visualization - ${s.getInstanceId()}`);
      }
      this.initializePlanes();
      this.updatePlanes(e, t);
    }
  }
  defineSprites() {
    this.createSprites(1);
  }
  initializePlanes() {
    if (this._planesInitialized) return;
    let e = this.object;
    if (e == null) return;
    let t = e.getModel()?.getNumber(RoomObjectVariableEnum.FURNITURE_SIZE_X);
    let r = e.getModel()?.getNumber(RoomObjectVariableEnum.FURNITURE_SIZE_Y);
    let a = e.getModel()?.getNumber(RoomObjectVariableEnum.FURNITURE_SIZE_Z);
    if (t == null || r == null || a == null || Number.isNaN(t) || Number.isNaN(r) || Number.isNaN(a)) return;
    let s = new Vector3d(t, 0, 0);
    let o = new Vector3d(0, r, 0);
    let d = new Vector3d(-0.5, -0.5, 0);
    let c = new FurniturePlane(d, s, o);
    c.color = 16776960;
    this._planes.push(c);
    this._planesInitialized = true;
    this.defineSprites();
  }
  updatePlanes(e, t) {
    let r = this.object;
    if (r == null || this._assetSource == null) return;
    this._assetNameVersion++;
    let a = t;
    for (let s = 0; s < this._planes.length; s++) {
      let o = false;
      let d = `plane ${s} ${e.scale}`;
      let c = this._assetSource.getAssetByName(d);
      if (c == null) {
        c = new BitmapDataAsset(this._assetSource.getAssetTypeDeclarationByClass(BitmapDataAsset));
        this._assetSource.setAsset(d, c);
      }
      let f = this._planes[s] ?? null;
      if (f != null) {
        let b = r.getDirection()?.x ?? 0;
        f.setRotation(Math.trunc(b / 45) === 2 || Math.trunc(b / 45) === 6);
        if (f.update(e, a)) {
          let _ = f.bitmapData;
          let u = c?.content;
          if (_ == null) {
            c = null;
          } else {
            if (u != null && u !== _) {
              u.dispose();
            }
            c?.setUnknownContent(_);
          }
          o = true;
        }
      } else c = null;
      let l = this.getSprite(s);
      if (l != null) {
        if (f != null) {
          let b = f.offset;
          l.offsetX = -b.x;
          l.offsetY = -b.y;
          l.color = f.color;
          l.visible = f.visible;
        } else l.visible = false;
        l.asset = c != null ? c.content : null;
        if (o) {
          l.assetName = `${d}_${r.getInstanceId()}_${this._assetNameVersion}`;
        }
        l.relativeDepth = f?.relativeDepth ?? 0;
      }
    }
  }
};
