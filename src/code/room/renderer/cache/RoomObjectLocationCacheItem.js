var RoomObjectLocationCacheItem = class {
  constructor(e) {
    this._roomObjectVariableAccurateZ = e;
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
  getScreenLocation(e, t) {
    if (e == null || t == null) return null;
    let r = false;
    let a = e.getLocation();
    if (a == null) return null;
    if (t.updateId !== this._geometryUpdateId || e.getUpdateID() !== this._cachedObjectUpdateId) {
      this._cachedObjectUpdateId = e.getUpdateID();
      if (
        t.updateId !== this._geometryUpdateId ||
        a.x !== this._objectLocation.x ||
        a.y !== this._objectLocation.y ||
        a.z !== this._objectLocation.z
      ) {
        this._geometryUpdateId = t.updateId;
        this._objectLocation.assign(a);
        r = true;
      }
    }
    this._locationChanged = r;
    if (!r) return this._cachedScreenLocation;
    let s = t.getScreenPosition(a);
    if (s == null) return null;
    let o =
      this._roomObjectVariableAccurateZ == null
        ? Number.NaN
        : (e.getModel()?.getNumber(this._roomObjectVariableAccurateZ) ?? Number.NaN);
    if (Number.isNaN(o) || o === 0) {
      if (
        ((this._roundedLocation.x = Math.round(a.x)),
        (this._roundedLocation.y = Math.round(a.y)),
        (this._roundedLocation.z = a.z),
        this._roundedLocation.x !== a.x || this._roundedLocation.y !== a.y)
      ) {
        let d = t.getScreenPosition(this._roundedLocation);
        this._cachedScreenLocation.assign(s);
        if (d != null) {
          this._cachedScreenLocation.z = d.z;
        }
      } else this._cachedScreenLocation.assign(s);
    } else this._cachedScreenLocation.assign(s);
    this._cachedScreenLocation.x = Math.round(this._cachedScreenLocation.x);
    this._cachedScreenLocation.y = Math.round(this._cachedScreenLocation.y);
    return this._cachedScreenLocation;
  }
};
