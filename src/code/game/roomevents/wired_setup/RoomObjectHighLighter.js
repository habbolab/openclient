var RoomObjectHighLighter = class RoomObjectHighLighter {
  constructor(e) {
    this._roomEvents = e;
    let o = new FlashColorMatrixFilter([0.25, 0, 0, 0, 115.5, 0, 0.25, 0, 0, 141, 0, 0, 0.25, 0, 141, 0, 0, 0, 1, 0]);
    let d = new GlowFilter(16777215, 1, 5, 5, 3, 1, true, false);
    this._filterBW = [o, d];
    this._filterBWWall = [o, d];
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
  activateFurni(e, t, r, a) {
    RoomObjectHighLighter.addFiltersToFurni(e, t ? this._filterBWWall : this._filterBW, true);
    if (r) {
      RoomObjectHighLighter.addFiltersToFurni(e, a === 1 ? this._dualPicking1Filter : this._dualPicking2Filter);
    }
  }
  inactivateFurni(e, t, r, a) {
    RoomObjectHighLighter.removeFiltersFromFurni(e, t ? this._filterBWWall : this._filterBW);
    if (r) {
      let s = a === 1 ? this._dualPicking1Filter : this._dualPicking2Filter;
      let o = a === 1 ? this._dualPicking2Filter : this._dualPicking1Filter;
      RoomObjectHighLighter.removeFiltersFromFurni(e, s);
      if (RoomObjectHighLighter.hasFilters(e, o)) {
        RoomObjectHighLighter.addFiltersToFurni(e, t ? this._filterBWWall : this._filterBW, true);
      }
    }
  }
  static getVisualization(e) {
    return e?.getVisualization();
  }
  static addFiltersToFurni(e, t, r = false) {
    let a = RoomObjectHighLighter.getVisualization(e);
    if (a == null || a == null || RoomObjectHighLighter.hasFilters(e, t)) return;
    let s = a.filters == null ? [] : a.filters.slice();
    a.filters = r ? t.concat(s) : s.concat(t);
  }
  static removeFiltersFromFurni(e, t) {
    let r = RoomObjectHighLighter.getVisualization(e);
    if (r == null || r == null || r.filters == null) return;
    let a = r.filters.slice();
    for (let s of t) {
      let o = a.indexOf(s);
      if (o !== -1) {
        a.splice(o, 1);
      }
    }
    r.filters = a;
  }
  static hasFilters(e, t) {
    let r = RoomObjectHighLighter.getVisualization(e)?.filters;
    if (r == null) return false;
    for (let a of t) if (r.indexOf(a) !== -1) return true;
    return false;
  }
};
