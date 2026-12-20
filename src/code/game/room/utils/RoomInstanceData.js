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
  constructor(roomId) {
    this._roomId = roomId;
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
  set worldType(worldType) {
    this._worldType = worldType;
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
  set furniStackingHeightMap(furniStackingHeightMap) {
    this._furniStackingHeightMap?.dispose();
    this._furniStackingHeightMap = furniStackingHeightMap;
    this._tileObjectMap?.dispose();
    this._tileObjectMap =
      this._furniStackingHeightMap != null
        ? new TileObjectMap(this._furniStackingHeightMap.width, this._furniStackingHeightMap.height)
        : null;
  }
  set selectedObject(selectedObject) {
    this._selectedObject?.dispose();
    this._selectedObject = selectedObject;
  }
  set placedObject(placedObject) {
    this._placedObject?.dispose();
    this._placedObject = placedObject;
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
  addFurnitureData(furnitureData) {
    if (furnitureData != null) {
      this._pendingFurnitureData.remove(furnitureData.id);
      this._pendingFurnitureData.add(furnitureData.id, furnitureData);
    }
  }
  getFurnitureData() {
    return this._pendingFurnitureData.length > 0
      ? this.getFurnitureDataWithId(this._pendingFurnitureData.getKey(0) ?? -1)
      : null;
  }
  getFurnitureDataWithId(id) {
    return this._pendingFurnitureData.remove(id);
  }
  addWallItemData(furnitureData) {
    if (furnitureData != null) {
      this._pendingWallItemData.remove(furnitureData.id);
      this._pendingWallItemData.add(furnitureData.id, furnitureData);
    }
  }
  getWallItemData() {
    return this._pendingWallItemData.length > 0
      ? this.getWallItemDataWithId(this._pendingWallItemData.getKey(0) ?? -1)
      : null;
  }
  getWallItemDataWithId(id) {
    return this._pendingWallItemData.remove(id);
  }
  addButtonMouseCursorOwner(mouseButtonCursorOwner) {
    return this._mouseButtonCursorOwners.indexOf(mouseButtonCursorOwner) === -1
      ? (this._mouseButtonCursorOwners.push(mouseButtonCursorOwner), true)
      : false;
  }
  removeButtonMouseCursorOwner(mouseButtonCursorOwner) {
    let index = this._mouseButtonCursorOwners.indexOf(mouseButtonCursorOwner);
    return index > -1 ? (this._mouseButtonCursorOwners.splice(index, 1), true) : false;
  }
  hasButtonMouseCursorOwners() {
    return this._mouseButtonCursorOwners.length > 0;
  }
};
