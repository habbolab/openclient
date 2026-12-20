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
  initialize(roomObjectVisualizationData) {
    this.reset();
    return true;
  }
  update(roomGeometry, t, r, a) {
    let object = this.object;
    if (!(object == null || roomGeometry == null)) {
      if (this._assetSource == null) {
        this._assetSource = new AssetLibrary(`furniture cuboid visualization - ${object.getInstanceId()}`);
      }
      this.initializePlanes();
      this.updatePlanes(roomGeometry, t);
    }
  }
  defineSprites() {
    this.createSprites(1);
  }
  initializePlanes() {
    if (this._planesInitialized) return;
    let object = this.object;
    if (object == null) return;
    let number = object.getModel()?.getNumber(RoomObjectVariableEnum.FURNITURE_SIZE_X);
    let number2 = object.getModel()?.getNumber(RoomObjectVariableEnum.FURNITURE_SIZE_Y);
    let number3 = object.getModel()?.getNumber(RoomObjectVariableEnum.FURNITURE_SIZE_Z);
    if (
      number == null ||
      number2 == null ||
      number3 == null ||
      Number.isNaN(number) ||
      Number.isNaN(number2) ||
      Number.isNaN(number3)
    )
      return;
    let vector3d = new Vector3d(number, 0, 0);
    let vector3d2 = new Vector3d(0, number2, 0);
    let vector3d3 = new Vector3d(-0.5, -0.5, 0);
    let furniturePlane = new FurniturePlane(vector3d3, vector3d, vector3d2);
    furniturePlane.color = 16776960;
    this._planes.push(furniturePlane);
    this._planesInitialized = true;
    this.defineSprites();
  }
  updatePlanes(roomGeometry, t) {
    let object = this.object;
    if (object == null || this._assetSource == null) return;
    this._assetNameVersion++;
    let a = t;
    for (let i = 0; i < this._planes.length; i++) {
      let o = false;
      let d = `plane ${i} ${roomGeometry.scale}`;
      let c = this._assetSource.getAssetByName(d);
      if (c == null) {
        c = new BitmapDataAsset(this._assetSource.getAssetTypeDeclarationByClass(BitmapDataAsset));
        this._assetSource.setAsset(d, c);
      }
      let f = this._planes[i] ?? null;
      if (f != null) {
        let b = object.getDirection()?.x ?? 0;
        f.setRotation(Math.trunc(b / 45) === 2 || Math.trunc(b / 45) === 6);
        if (f.update(roomGeometry, a)) {
          let bitmapData = f.bitmapData;
          let content = c?.content;
          if (bitmapData == null) {
            c = null;
          } else {
            if (content != null && content !== bitmapData) {
              content.dispose();
            }
            c?.setUnknownContent(bitmapData);
          }
          o = true;
        }
      } else c = null;
      let sprite = this.getSprite(i);
      if (sprite != null) {
        if (f != null) {
          let offset = f.offset;
          sprite.offsetX = -offset.x;
          sprite.offsetY = -offset.y;
          sprite.color = f.color;
          sprite.visible = f.visible;
        } else sprite.visible = false;
        sprite.asset = c != null ? c.content : null;
        if (o) {
          sprite.assetName = `${d}_${object.getInstanceId()}_${this._assetNameVersion}`;
        }
        sprite.relativeDepth = f?.relativeDepth ?? 0;
      }
    }
  }
};
