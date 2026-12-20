var RoomObjectLocationCacheItem = class {
  constructor(roomObjectVariableAccurateZ) {
    this._roomObjectVariableAccurateZ = roomObjectVariableAccurateZ;
  }
  static {
    __name(this, "RoomObjectLocationCacheItem");
  }
  _geometryUpdateId = -1;
  _cachedObjectUpdateId = -1;
  _objectLocation = new Vector3d();
  _cachedScreenLocation = new Vector3d();
  _roundedLocation = new Vector3d();
  _locationChanged = false;
  get locationChanged() {
    return this._locationChanged;
  }
  dispose() {}
  getScreenLocation(roomObject, roomGeometry) {
    if (roomObject == null || roomGeometry == null) return null;
    let locationChanged = false;
    let location = roomObject.getLocation();
    if (location == null) return null;
    if (roomGeometry.updateId !== this._geometryUpdateId || roomObject.getUpdateID() !== this._cachedObjectUpdateId) {
      this._cachedObjectUpdateId = roomObject.getUpdateID();
      if (
        roomGeometry.updateId !== this._geometryUpdateId ||
        location.x !== this._objectLocation.x ||
        location.y !== this._objectLocation.y ||
        location.z !== this._objectLocation.z
      ) {
        this._geometryUpdateId = roomGeometry.updateId;
        this._objectLocation.assign(location);
        locationChanged = true;
      }
    }
    this._locationChanged = locationChanged;
    if (!locationChanged) return this._cachedScreenLocation;
    let screenPosition = roomGeometry.getScreenPosition(location);
    if (screenPosition == null) return null;
    let accurateZ =
      this._roomObjectVariableAccurateZ == null
        ? Number.NaN
        : (roomObject.getModel()?.getNumber(this._roomObjectVariableAccurateZ) ?? Number.NaN);
    if (Number.isNaN(accurateZ) || accurateZ === 0) {
      if (
        ((this._roundedLocation.x = Math.round(location.x)),
        (this._roundedLocation.y = Math.round(location.y)),
        (this._roundedLocation.z = location.z),
        this._roundedLocation.x !== location.x || this._roundedLocation.y !== location.y)
      ) {
        let roundedScreenPosition = roomGeometry.getScreenPosition(this._roundedLocation);
        this._cachedScreenLocation.assign(screenPosition);
        if (roundedScreenPosition != null) {
          this._cachedScreenLocation.z = roundedScreenPosition.z;
        }
      } else this._cachedScreenLocation.assign(screenPosition);
    } else this._cachedScreenLocation.assign(screenPosition);
    this._cachedScreenLocation.x = Math.round(this._cachedScreenLocation.x);
    this._cachedScreenLocation.y = Math.round(this._cachedScreenLocation.y);
    return this._cachedScreenLocation;
  }
};
