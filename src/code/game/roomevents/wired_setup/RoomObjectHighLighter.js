var RoomObjectHighLighter = class RoomObjectHighLighter {
  constructor(roomEvents) {
    this._roomEvents = roomEvents;
    let flashColorMatrixFilter = new FlashColorMatrixFilter([
      0.25, 0, 0, 0, 115.5, 0, 0.25, 0, 0, 141, 0, 0, 0.25, 0, 141, 0, 0, 0, 1, 0,
    ]);
    let glowFilter = new GlowFilter(16777215, 1, 5, 5, 3, 1, true, false);
    this._filterBW = [flashColorMatrixFilter, glowFilter];
    this._filterBWWall = [flashColorMatrixFilter, glowFilter];
    this._activeWiredFilter = [
      new FlashColorMatrixFilter([0.9, 0, 0, 0, 0, 0, 1, 0, 0, 40, 0, 0, 1, 0, 80, 0, 0, 0, 0.8, 0]),
    ];
    this._dualPicking1Filter = [
      new FlashColorMatrixFilter([1.13, 0, 0, 0, 35, 0, 1.13, 0, 0, 35, 0, 0, 1, 0, 0, 0, 0, 0, 1, 0]),
    ];
    this._dualPicking2Filter = [
      new FlashColorMatrixFilter([1, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 1.15, 0, 40, 0, 0, 0, 1, 0]),
    ];
  }
  static {
    __name(this, "RoomObjectHighLighter");
  }
  _filterBW;
  _filterBWWall;
  _activeWiredFilter;
  _dualPicking1Filter;
  _dualPicking2Filter;
  hide(e, t, r) {
    this.inactivateFurni(this.getFurni(e), e < 0, t, r);
  }
  hideAll(e, t, r) {
    for (let a of e.keys()) this.inactivateFurni(this.getFurni(a), a < 0, t, r);
  }
  show(e, t, r) {
    this.activateFurni(this.getFurni(e), e < 0, t, r);
  }
  showAll(e, t, r) {
    for (let a of e.keys()) this.activateFurni(this.getFurni(a), a < 0, t, r);
  }
  highlightActiveWired(e) {
    RoomObjectHighLighter.addFiltersToFurni(this.getFurni(e), this._activeWiredFilter);
  }
  unhighlightActiveWired(e) {
    RoomObjectHighLighter.removeFiltersFromFurni(this.getFurni(e), this._activeWiredFilter);
  }
  getFurni(e) {
    return e < 0
      ? this._roomEvents.roomEngine.getRoomObject(
          this._roomEvents.roomId,
          -e,
          RoomObjectCategoryEnum.OBJECT_CATEGORY_WALLITEM,
        )
      : this._roomEvents.roomEngine.getRoomObject(
          this._roomEvents.roomId,
          e,
          RoomObjectCategoryEnum.OBJECT_CATEGORY_FURNITURE,
        );
  }
  activateFurni(roomObject, t, r, a) {
    RoomObjectHighLighter.addFiltersToFurni(roomObject, t ? this._filterBWWall : this._filterBW, true);
    if (r) {
      RoomObjectHighLighter.addFiltersToFurni(
        roomObject,
        a === 1 ? this._dualPicking1Filter : this._dualPicking2Filter,
      );
    }
  }
  inactivateFurni(roomObject, t, r, a) {
    RoomObjectHighLighter.removeFiltersFromFurni(roomObject, t ? this._filterBWWall : this._filterBW);
    if (r) {
      let s = a === 1 ? this._dualPicking1Filter : this._dualPicking2Filter;
      let o = a === 1 ? this._dualPicking2Filter : this._dualPicking1Filter;
      RoomObjectHighLighter.removeFiltersFromFurni(roomObject, s);
      if (RoomObjectHighLighter.hasFilters(roomObject, o)) {
        RoomObjectHighLighter.addFiltersToFurni(roomObject, t ? this._filterBWWall : this._filterBW, true);
      }
    }
  }
  static getVisualization(e) {
    return e?.getVisualization();
  }
  static addFiltersToFurni(roomObject, t, r = false) {
    let visualization = RoomObjectHighLighter.getVisualization(roomObject);
    if (visualization == null || visualization == null || RoomObjectHighLighter.hasFilters(roomObject, t)) return;
    let s = visualization.filters == null ? [] : visualization.filters.slice();
    visualization.filters = r ? t.concat(s) : s.concat(t);
  }
  static removeFiltersFromFurni(roomObject, t) {
    let visualization = RoomObjectHighLighter.getVisualization(roomObject);
    if (visualization == null || visualization == null || visualization.filters == null) return;
    let a = visualization.filters.slice();
    for (let s of t) {
      let index = a.indexOf(s);
      if (index !== -1) {
        a.splice(index, 1);
      }
    }
    visualization.filters = a;
  }
  static hasFilters(roomObject, t) {
    let filters = RoomObjectHighLighter.getVisualization(roomObject)?.filters;
    if (filters == null) return false;
    for (let a of t) if (filters.indexOf(a) !== -1) return true;
    return false;
  }
};
