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
  hide(furniId, dualPicking, activeFurniPicks) {
    this.inactivateFurni(this.getFurni(furniId), furniId < 0, dualPicking, activeFurniPicks);
  }
  hideAll(furniIds, dualPicking, activeFurniPicks) {
    for (let furniId of furniIds.keys())
      this.inactivateFurni(this.getFurni(furniId), furniId < 0, dualPicking, activeFurniPicks);
  }
  show(furniId, dualPicking, activeFurniPicks) {
    this.activateFurni(this.getFurni(furniId), furniId < 0, dualPicking, activeFurniPicks);
  }
  showAll(furniIds, dualPicking, activeFurniPicks) {
    for (let furniId of furniIds.keys())
      this.activateFurni(this.getFurni(furniId), furniId < 0, dualPicking, activeFurniPicks);
  }
  highlightActiveWired(furniId) {
    RoomObjectHighLighter.addFiltersToFurni(this.getFurni(furniId), this._activeWiredFilter);
  }
  unhighlightActiveWired(furniId) {
    RoomObjectHighLighter.removeFiltersFromFurni(this.getFurni(furniId), this._activeWiredFilter);
  }
  getFurni(furniId) {
    return furniId < 0
      ? this._roomEvents.roomEngine.getRoomObject(
          this._roomEvents.roomId,
          -furniId,
          RoomObjectCategoryEnum.OBJECT_CATEGORY_WALLITEM,
        )
      : this._roomEvents.roomEngine.getRoomObject(
          this._roomEvents.roomId,
          furniId,
          RoomObjectCategoryEnum.OBJECT_CATEGORY_FURNITURE,
        );
  }
  activateFurni(roomObject, isWall, dualPicking, activeFurniPicks) {
    RoomObjectHighLighter.addFiltersToFurni(roomObject, isWall ? this._filterBWWall : this._filterBW, true);
    if (dualPicking) {
      RoomObjectHighLighter.addFiltersToFurni(
        roomObject,
        activeFurniPicks === 1 ? this._dualPicking1Filter : this._dualPicking2Filter,
      );
    }
  }
  inactivateFurni(roomObject, isWall, dualPicking, activeFurniPicks) {
    RoomObjectHighLighter.removeFiltersFromFurni(roomObject, isWall ? this._filterBWWall : this._filterBW);
    if (dualPicking) {
      let ownPickFilters = activeFurniPicks === 1 ? this._dualPicking1Filter : this._dualPicking2Filter;
      let otherPickFilters = activeFurniPicks === 1 ? this._dualPicking2Filter : this._dualPicking1Filter;
      RoomObjectHighLighter.removeFiltersFromFurni(roomObject, ownPickFilters);
      if (RoomObjectHighLighter.hasFilters(roomObject, otherPickFilters)) {
        RoomObjectHighLighter.addFiltersToFurni(roomObject, isWall ? this._filterBWWall : this._filterBW, true);
      }
    }
  }
  static getVisualization(roomObject) {
    return roomObject?.getVisualization();
  }
  static addFiltersToFurni(roomObject, filtersToAdd, prepend = false) {
    let visualization = RoomObjectHighLighter.getVisualization(roomObject);
    if (visualization == null || visualization == null || RoomObjectHighLighter.hasFilters(roomObject, filtersToAdd))
      return;
    let currentFilters = visualization.filters == null ? [] : visualization.filters.slice();
    visualization.filters = prepend ? filtersToAdd.concat(currentFilters) : currentFilters.concat(filtersToAdd);
  }
  static removeFiltersFromFurni(roomObject, filtersToRemove) {
    let visualization = RoomObjectHighLighter.getVisualization(roomObject);
    if (visualization == null || visualization == null || visualization.filters == null) return;
    let currentFilters = visualization.filters.slice();
    for (let filter of filtersToRemove) {
      let index = currentFilters.indexOf(filter);
      if (index !== -1) {
        currentFilters.splice(index, 1);
      }
    }
    visualization.filters = currentFilters;
  }
  static hasFilters(roomObject, filtersToCheck) {
    let filters = RoomObjectHighLighter.getVisualization(roomObject)?.filters;
    if (filters == null) return false;
    for (let filter of filtersToCheck) if (filters.indexOf(filter) !== -1) return true;
    return false;
  }
};
