var LiftDataContainer = class LiftDataContainer {
  static {
    __name(this, "LiftDataContainer");
  }
  static DEFAULT_IMAGE = "${image.library.url}officialrooms_hq/nav_teaser_wl.png";
  _navigator;
  _liftedRooms = [];
  constructor(navigator) {
    this._navigator = navigator;
  }
  setLiftedRooms(liftedRooms) {
    this._liftedRooms = liftedRooms;
  }
  get liftedRooms() {
    return this._liftedRooms;
  }
  getUrlForLiftImageAtIndex(e) {
    return e < 0 || e > this._liftedRooms.length - 1
      ? ""
      : this._liftedRooms[e].image === ""
        ? LiftDataContainer.DEFAULT_IMAGE
        : this._navigator.imageLibraryBaseUrl + this._liftedRooms[e].image;
  }
};
