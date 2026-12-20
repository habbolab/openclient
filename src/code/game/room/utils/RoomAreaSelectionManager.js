var RoomAreaSelectionManager = class RoomAreaSelectionManager {
  static {
    __name(this, "RoomAreaSelectionManager");
  }
  static HIGHLIGHT_FILTERS = RoomAreaSelectionManager.createHighlightFilters();
  static NOT_ACTIVE = 0;
  static NOT_SELECTING_AREA = 1;
  static AWAITING_MOUSE_DOWN = 2;
  static SELECTING = 3;
  _roomEngine;
  _areaSelectionState = RoomAreaSelectionManager.NOT_ACTIVE;
  _selectionStartX = 0;
  _selectionStartY = 0;
  _targetX = 0;
  _targetY = 0;
  _highlightRootX = 0;
  _highlightRootY = 0;
  _highlightWidth = 0;
  _highlightHeight = 0;
  _callback = null;
  _highlightType = RoomAreaHighlightType.HIGHLIGHT_BRIGHTEN;
  onRoomObjectAddedEvent = __name((roomEngineObjectEvent) => {
    this.onRoomObjectAdded(roomEngineObjectEvent);
  }, "onRoomObjectAddedEvent");
  constructor(roomEngine) {
    this._roomEngine = roomEngine;
    this._roomEngine.events.addEventListener?.(RoomEngineObjectEvent.ADDED, this.onRoomObjectAddedEvent);
  }
  get areaSelectionState() {
    return this._areaSelectionState;
  }
  static createHighlightFilters() {
    let filters = {};
    filters[RoomAreaHighlightType.HIGHLIGHT_BRIGHTEN] = [
      new FlashColorMatrixFilter([1.5, 0, 0, 0, 0, 0, 1.5, 0, 0, 20, 0, 0, 1.5, 0, 20, 0, 0, 0, 1, 0]),
    ];
    filters[RoomAreaHighlightType.HIGHLIGHT_BLUE] = [
      new FlashColorMatrixFilter([1.05, 0, 0, 0, 0, 0, 1.3, 0, 0, 8, 0, 0, 1.8, 0, 20, 0, 0, 0, 1, 0]),
    ];
    filters[RoomAreaHighlightType.HIGHLIGHT_DARKEN] = [
      new FlashColorMatrixFilter([0.55, 0, 0, 0, -10, 0, 0.55, 0, 0, -10, 0, 0, 0.55, 0, -10, 0, 0, 0, 1, 0]),
    ];
    return filters;
  }
  getAllFurnis() {
    return this._roomEngine
      .getObjectsByCategory(RoomObjectCategoryEnum.OBJECT_CATEGORY_WALLITEM)
      .concat(this._roomEngine.getObjectsByCategory(RoomObjectCategoryEnum.OBJECT_CATEGORY_FURNITURE));
  }
  activate(callback, highlightType) {
    if (this._areaSelectionState !== RoomAreaSelectionManager.NOT_ACTIVE) return false;
    this._callback = callback;
    this._highlightType = highlightType;
    for (let furni of this.getAllFurnis()) {
      let visualization = furni.getVisualization();
      if (visualization != null) {
        visualization.lookThrough = true;
      }
    }
    this._areaSelectionState = RoomAreaSelectionManager.NOT_SELECTING_AREA;
    return true;
  }
  deactivate() {
    if (this._areaSelectionState !== RoomAreaSelectionManager.NOT_ACTIVE) {
      this._callback = null;
      for (let furni of this.getAllFurnis()) {
        let visualization = furni.getVisualization();
        if (visualization != null) {
          visualization.lookThrough = false;
        }
      }
      this.clearHighlight();
      this._areaSelectionState = RoomAreaSelectionManager.NOT_ACTIVE;
    }
  }
  startSelecting() {
    if (this._areaSelectionState === RoomAreaSelectionManager.NOT_SELECTING_AREA) {
      this.clearHighlightSilent();
      this._areaSelectionState = RoomAreaSelectionManager.AWAITING_MOUSE_DOWN;
      this._roomEngine.setMoveBlocked(true);
    }
  }
  clearHighlight() {
    if (this._areaSelectionState !== RoomAreaSelectionManager.NOT_ACTIVE) {
      this.clearHighlightSilent();
      this._areaSelectionState = RoomAreaSelectionManager.NOT_SELECTING_AREA;
      this._roomEngine.setMoveBlocked(false);
      this._callback?.(0, 0, 0, 0);
    }
  }
  setHighlight(highlightRootX, highlightRootY, highlightWidth, highlightHeight) {
    if (this._areaSelectionState === RoomAreaSelectionManager.NOT_ACTIVE) return;
    this._highlightRootX = highlightRootX;
    this._highlightRootY = highlightRootY;
    this._highlightWidth = highlightWidth;
    this._highlightHeight = highlightHeight;
    let roomObject = this._roomEngine.getRoomObject(
      this._roomEngine.activeRoomId,
      -1,
      RoomObjectCategoryEnum.OBJECT_CATEGORY_ROOM,
    );
    roomObject
      ?.getVisualization()
      ?.initializeHighlightArea(
        highlightRootX,
        highlightRootY,
        highlightWidth,
        highlightHeight,
        RoomAreaSelectionManager.HIGHLIGHT_FILTERS[this._highlightType],
      );
  }
  handleTileMouseEvent(roomObjectTileMouseEvent) {
    let shouldStartSelecting =
      this._areaSelectionState === RoomAreaSelectionManager.AWAITING_MOUSE_DOWN &&
      roomObjectTileMouseEvent.type === RoomObjectMouseEvent.ROOM_OBJECT_MOUSE_DOWN;
    if (
      roomObjectTileMouseEvent.shiftKey &&
      this._areaSelectionState === RoomAreaSelectionManager.NOT_SELECTING_AREA &&
      roomObjectTileMouseEvent.type === RoomObjectMouseEvent.ROOM_OBJECT_MOUSE_DOWN
    ) {
      this.startSelecting();
      shouldStartSelecting = true;
    }
    if (shouldStartSelecting) {
      this._areaSelectionState = RoomAreaSelectionManager.SELECTING;
      this._selectionStartX = roomObjectTileMouseEvent.tileXAsInt;
      this._selectionStartY = roomObjectTileMouseEvent.tileYAsInt;
      this._targetX = roomObjectTileMouseEvent.tileXAsInt;
      this._targetY = roomObjectTileMouseEvent.tileYAsInt;
      this.setHighlight(this._selectionStartX, this._selectionStartY, 1, 1);
      return;
    }
    if (
      this._areaSelectionState === RoomAreaSelectionManager.SELECTING &&
      roomObjectTileMouseEvent.type === RoomObjectMouseEvent.ROOM_OBJECT_MOUSE_MOVE &&
      (roomObjectTileMouseEvent.tileXAsInt !== this._targetX || roomObjectTileMouseEvent.tileYAsInt !== this._targetY)
    ) {
      this._targetX = roomObjectTileMouseEvent.tileXAsInt;
      this._targetY = roomObjectTileMouseEvent.tileYAsInt;
      let highlightRootX;
      let highlightRootY;
      let highlightWidth;
      let highlightHeight;
      if (this._targetX > this._selectionStartX) {
        highlightRootX = this._selectionStartX;
        highlightWidth = this._targetX - this._selectionStartX + 1;
      } else {
        highlightRootX = this._targetX;
        highlightWidth = this._selectionStartX - this._targetX + 1;
      }
      if (this._targetY > this._selectionStartY) {
        highlightRootY = this._selectionStartY;
        highlightHeight = this._targetY - this._selectionStartY + 1;
      } else {
        highlightRootY = this._targetY;
        highlightHeight = this._selectionStartY - this._targetY + 1;
      }
      this.setHighlight(highlightRootX, highlightRootY, highlightWidth, highlightHeight);
    }
  }
  finishSelecting() {
    return this._areaSelectionState === RoomAreaSelectionManager.SELECTING
      ? ((this._areaSelectionState = RoomAreaSelectionManager.NOT_SELECTING_AREA),
        this._roomEngine.setMoveBlocked(false),
        this._callback?.(this._highlightRootX, this._highlightRootY, this._highlightWidth, this._highlightHeight),
        true)
      : false;
  }
  clearHighlightSilent() {
    let roomObject = this._roomEngine.getRoomObject(
      this._roomEngine.activeRoomId,
      -1,
      RoomObjectCategoryEnum.OBJECT_CATEGORY_ROOM,
    );
    roomObject?.getVisualization()?.clearHighlightArea();
  }
  onRoomObjectAdded(roomEngineObjectEvent) {
    if (
      this._areaSelectionState === RoomAreaSelectionManager.NOT_ACTIVE ||
      !(roomEngineObjectEvent instanceof RoomEngineObjectEvent) ||
      roomEngineObjectEvent.type !== RoomEngineObjectEvent.ADDED ||
      roomEngineObjectEvent.roomId !== this._roomEngine.activeRoomId ||
      (roomEngineObjectEvent.category !== RoomObjectCategoryEnum.OBJECT_CATEGORY_FURNITURE &&
        roomEngineObjectEvent.category !== RoomObjectCategoryEnum.OBJECT_CATEGORY_WALLITEM)
    )
      return;
    let roomObject = this._roomEngine.getRoomObject(
      roomEngineObjectEvent.roomId,
      roomEngineObjectEvent.objectId,
      roomEngineObjectEvent.category,
    );
    if (roomObject != null) {
      let visualization = roomObject.getVisualization();
      if (visualization != null) {
        visualization.lookThrough = true;
      }
    }
  }
};
