var RoomInstanceData = class {
  static {
    __name(this, "RoomInstanceData");
  }
  _roomId = 0;
  _furniStackingHeightMap = null;
  _legacyGeometry = null;
  _tileObjectMap = null;
  _roomCamera = null;
  _selectedObject = null;
  _placedObject = null;
  _worldType = null;
  _pendingFurnitureData = new HabboMap();
  _pendingWallItemData = new HabboMap();
  _mouseButtonCursorOwners = [];
  constructor(e) {
    this._roomId = e;
    this._legacyGeometry = new LegacyWallGeometry();
    this._roomCamera = new RoomCamera();
  }
  get roomId() {
    return this._roomId;
  }
  get furniStackingHeightMap() {
    return this._furniStackingHeightMap;
  }
  get legacyGeometry() {
    return this._legacyGeometry;
  }
  get tileObjectMap() {
    return this._tileObjectMap;
  }
  get roomCamera() {
    return this._roomCamera;
  }
  get worldType() {
    return this._worldType;
  }
  set worldType(e) {
    this._worldType = e;
  }
  get selectedObject() {
    return this._selectedObject;
  }
  get placedObject() {
    return this._placedObject;
  }
  get mouseButtonCursorOwners() {
    return this._mouseButtonCursorOwners;
  }
  set furniStackingHeightMap(e) {
    this._furniStackingHeightMap?.dispose();
    this._furniStackingHeightMap = e;
    this._tileObjectMap?.dispose();
    this._tileObjectMap =
      this._furniStackingHeightMap != null
        ? new TileObjectMap(this._furniStackingHeightMap.width, this._furniStackingHeightMap.height)
        : null;
  }
  set selectedObject(e) {
    this._selectedObject?.dispose();
    this._selectedObject = e;
  }
  set placedObject(e) {
    this._placedObject?.dispose();
    this._placedObject = e;
  }
  dispose() {
    this._furniStackingHeightMap?.dispose();
    this._furniStackingHeightMap = null;
    this._legacyGeometry?.dispose();
    this._legacyGeometry = null;
    this._roomCamera?.dispose();
    this._roomCamera = null;
    this._selectedObject?.dispose();
    this._selectedObject = null;
    this._placedObject?.dispose();
    this._placedObject = null;
    this._pendingFurnitureData.dispose();
    this._pendingWallItemData.dispose();
    this._tileObjectMap?.dispose();
    this._tileObjectMap = null;
  }
  addFurnitureData(e) {
    if (e != null) {
      this._pendingFurnitureData.remove(e.id);
      this._pendingFurnitureData.add(e.id, e);
    }
  }
  getFurnitureData() {
    return this._pendingFurnitureData.length > 0
      ? this.getFurnitureDataWithId(this._pendingFurnitureData.getKey(0) ?? -1)
      : null;
  }
  getFurnitureDataWithId(e) {
    return this._pendingFurnitureData.remove(e);
  }
  addWallItemData(e) {
    if (e != null) {
      this._pendingWallItemData.remove(e.id);
      this._pendingWallItemData.add(e.id, e);
    }
  }
  getWallItemData() {
    return this._pendingWallItemData.length > 0
      ? this.getWallItemDataWithId(this._pendingWallItemData.getKey(0) ?? -1)
      : null;
  }
  getWallItemDataWithId(e) {
    return this._pendingWallItemData.remove(e);
  }
  addButtonMouseCursorOwner(e) {
    return this._mouseButtonCursorOwners.indexOf(e) === -1 ? (this._mouseButtonCursorOwners.push(e), true) : false;
  }
  removeButtonMouseCursorOwner(e) {
    let t = this._mouseButtonCursorOwners.indexOf(e);
    return t > -1 ? (this._mouseButtonCursorOwners.splice(t, 1), true) : false;
  }
  hasButtonMouseCursorOwners() {
    return this._mouseButtonCursorOwners.length > 0;
  }
};
