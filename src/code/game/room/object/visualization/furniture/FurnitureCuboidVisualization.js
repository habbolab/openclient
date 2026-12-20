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
    for (let plane of this._planes) plane.dispose();
    this._planes = [];
  }
  initialize(roomObjectVisualizationData) {
    this.reset();
    return true;
  }
  update(roomGeometry, time, update, skipUpdate) {
    let object = this.object;
    if (!(object == null || roomGeometry == null)) {
      if (this._assetSource == null) {
        this._assetSource = new AssetLibrary(`furniture cuboid visualization - ${object.getInstanceId()}`);
      }
      this.initializePlanes();
      this.updatePlanes(roomGeometry, time);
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
  updatePlanes(roomGeometry, time) {
    let object = this.object;
    if (object == null || this._assetSource == null) return;
    this._assetNameVersion++;
    let planeGeometryUpdate = time;
    for (let i = 0; i < this._planes.length; i++) {
      let bitmapChanged = false;
      let assetName = `plane ${i} ${roomGeometry.scale}`;
      let asset = this._assetSource.getAssetByName(assetName);
      if (asset == null) {
        asset = new BitmapDataAsset(this._assetSource.getAssetTypeDeclarationByClass(BitmapDataAsset));
        this._assetSource.setAsset(assetName, asset);
      }
      let plane = this._planes[i] ?? null;
      if (plane != null) {
        let directionX = object.getDirection()?.x ?? 0;
        plane.setRotation(Math.trunc(directionX / 45) === 2 || Math.trunc(directionX / 45) === 6);
        if (plane.update(roomGeometry, planeGeometryUpdate)) {
          let bitmapData = plane.bitmapData;
          let content = asset?.content;
          if (bitmapData == null) {
            asset = null;
          } else {
            if (content != null && content !== bitmapData) {
              content.dispose();
            }
            asset?.setUnknownContent(bitmapData);
          }
          bitmapChanged = true;
        }
      } else asset = null;
      let sprite = this.getSprite(i);
      if (sprite != null) {
        if (plane != null) {
          let offset = plane.offset;
          sprite.offsetX = -offset.x;
          sprite.offsetY = -offset.y;
          sprite.color = plane.color;
          sprite.visible = plane.visible;
        } else sprite.visible = false;
        sprite.asset = asset != null ? asset.content : null;
        if (bitmapChanged) {
          sprite.assetName = `${assetName}_${object.getInstanceId()}_${this._assetNameVersion}`;
        }
        sprite.relativeDepth = plane?.relativeDepth ?? 0;
      }
    }
  }
};
