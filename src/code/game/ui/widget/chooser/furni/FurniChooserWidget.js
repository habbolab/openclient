var FurniChooserWidget = class extends ChooserWidgetBase {
  static {
    __name(this, "FurniChooserWidget");
  }
  _furniChooserView = null;
  _items = null;
  _chooserItemIds = null;
  _areaMenu = null;
  constructor(roomWidgetHandler, windowManagerComponent, assetLibraryCollection = null, localizationManager = null) {
    super(roomWidgetHandler, windowManagerComponent, assetLibraryCollection, localizationManager);
  }
  _highlightedRoomObject = null;
  _highlightedCategory = 0;
  choose(objectId, highlightedCategory) {
    super.choose(objectId, highlightedCategory);
    let roomObject = this._handler.getRoomObject(objectId, highlightedCategory);
    if (roomObject !== this._highlightedRoomObject) {
      this.clearHighlight();
      if (roomObject != null) {
        this._highlightedRoomObject = roomObject;
        this._highlightedCategory = highlightedCategory;
        this.setHighlighted(true);
      }
    }
  }
  clearHighlight() {
    if (this._highlightedRoomObject != null) {
      this.setHighlighted(false);
      this._highlightedRoomObject = null;
    }
  }
  setHighlighted(highlighted) {
    let visualization = this._highlightedRoomObject?.getVisualization();
    let applyFilter = __name((target) => {
      let filters = target.filters?.slice() ?? [];
      if (highlighted) filters.push(FurnitureVisualization.Z_MULTIPLIER);
      else {
        let index = filters.indexOf(FurnitureVisualization.Z_MULTIPLIER);
        if (index >= 0) {
          filters.splice(index, 1);
        }
      }
      target.filters = filters.length ? filters : null;
    }, "apply");
    if (visualization instanceof FurnitureVisualization) applyFilter(visualization);
    else if (visualization instanceof RoomObjectSpriteVisualization)
      for (let i = 0; i < visualization.spriteCount; i++) {
        let sprite = visualization.getSprite(i);
        if (sprite != null) {
          applyFilter(sprite);
        }
      }
  }
  onSelectionChanged = __name((event) => {
    if (
      event instanceof RoomWidgetRoomObjectUpdateEvent &&
      this._highlightedRoomObject != null &&
      (event.type === RoomWidgetRoomObjectUpdateEvent.OBJECT_DESELECTED ||
        event.id !== this._highlightedRoomObject.getId() ||
        event.category !== this._highlightedCategory)
    ) {
      this.clearHighlight();
    }
  }, "onSelectionChanged");
  dispose() {
    this.clearHighlight();
    this.closeAreaMenu();
    this._furniChooserView?.dispose();
    this._furniChooserView = null;
    this._items = null;
    this._chooserItemIds = null;
    super.dispose();
  }
  registerUpdateEvents(eventDispatcher) {
    if (eventDispatcher != null) {
      eventDispatcher.addEventListener?.(RoomWidgetChooserContentEvent.FURNI_CHOOSER_CONTENT, this.onChooserContent);
      eventDispatcher.addEventListener?.(
        RoomWidgetChooserContentEvent.FURNI_CHOOSER_CONTENT_ADD,
        this.onChooserContentAdded,
      );
      eventDispatcher.addEventListener?.(RoomWidgetRoomObjectUpdateEvent.FURNI_REMOVED, this.onUpdateFurniChooser);
      eventDispatcher.addEventListener?.(RoomWidgetRoomObjectUpdateEvent.FURNI_ADDED, this.onUpdateFurniChooser);
      eventDispatcher.addEventListener?.(RoomWidgetRoomObjectUpdateEvent.OBJECT_SELECTED, this.onSelectionChanged);
      eventDispatcher.addEventListener?.(RoomWidgetRoomObjectUpdateEvent.OBJECT_DESELECTED, this.onSelectionChanged);
      eventDispatcher.addEventListener?.(RoomWidgetRoomObjectUpdateEvent.USER_REMOVED, this.onUserRemoved);
      eventDispatcher.addEventListener?.(HideRoomWidgetEvent.HIDE_ROOM_WIDGET, this.onHideFurniChooserWidget);
      super.registerUpdateEvents(eventDispatcher);
    }
  }
  unregisterUpdateEvents(eventDispatcher) {
    if (eventDispatcher != null) {
      eventDispatcher.removeEventListener?.(RoomWidgetChooserContentEvent.FURNI_CHOOSER_CONTENT, this.onChooserContent);
      eventDispatcher.removeEventListener?.(
        RoomWidgetChooserContentEvent.FURNI_CHOOSER_CONTENT_ADD,
        this.onChooserContentAdded,
      );
      eventDispatcher.removeEventListener?.(RoomWidgetRoomObjectUpdateEvent.FURNI_REMOVED, this.onUpdateFurniChooser);
      eventDispatcher.removeEventListener?.(RoomWidgetRoomObjectUpdateEvent.FURNI_ADDED, this.onUpdateFurniChooser);
      eventDispatcher.removeEventListener?.(RoomWidgetRoomObjectUpdateEvent.OBJECT_SELECTED, this.onSelectionChanged);
      eventDispatcher.removeEventListener?.(RoomWidgetRoomObjectUpdateEvent.OBJECT_DESELECTED, this.onSelectionChanged);
      eventDispatcher.removeEventListener?.(RoomWidgetRoomObjectUpdateEvent.USER_REMOVED, this.onUserRemoved);
      eventDispatcher.removeEventListener?.(HideRoomWidgetEvent.HIDE_ROOM_WIDGET, this.onHideFurniChooserWidget);
    }
  }
  get items() {
    return this._items;
  }
  openAreaMenu(objects, globalPoint, userHandler = null) {
    this.closeAreaMenu();
    let handler = this._handler;
    if (handler instanceof FurniChooserWidgetHandler) {
      this._areaMenu = FurniAreaMenu.open(this, handler, userHandler, objects, globalPoint);
    }
  }
  closeAreaMenu() {
    this._areaMenu?.dispose();
    this._areaMenu = null;
  }
  onUserRemoved = __name((event) => {
    this._areaMenu?.remove(event.id, event.category);
  }, "onUserRemoved");
  onHideFurniChooserWidget = __name((event) => {
    if (event.widgetType === RoomWidgetEnum.USER_CHOOSER) {
      this.closeAreaMenu();
    }
  }, "onHideFurniChooserWidget");
  onChooserContent = __name((event) => {
    if (!(event == null || event.items == null)) {
      this.closeAreaMenu();
      if (this._furniChooserView == null) {
        this._furniChooserView = new ChooserFurniView(this, "${widget.chooser.furni.title}");
      }
      this._items = [];
      this._chooserItemIds = new Map();
      for (let item of event.items)
        if (item.id > 0) {
          this._items.push(item);
          this._chooserItemIds.set(item.id, true);
        }
      this._items.sort((itemA, itemB) =>
        itemA.lowerCaseName < itemB.lowerCaseName
          ? -1
          : itemA.lowerCaseName > itemB.lowerCaseName
            ? 1
            : itemA.id - itemB.id,
      );
      this._furniChooserView.onItemsChanged();
    }
  }, "onChooserContent");
  onChooserContentAdded = __name((event) => {
    if (
      event == null ||
      event.items == null ||
      this._furniChooserView == null ||
      this._items == null ||
      this._chooserItemIds == null
    )
      return;
    let added = false;
    for (let item of event.items)
      if (item.id > 0 && !this._chooserItemIds.has(item.id)) {
        this._items.push(item);
        this._chooserItemIds.set(item.id, true);
        added = true;
      }
    if (added) {
      this._furniChooserView.onItemsChanged();
    }
  }, "onChooserContentAdded");
  onUpdateFurniChooser = __name((event) => {
    if (event.type === RoomWidgetRoomObjectUpdateEvent.FURNI_REMOVED) {
      this.onUserRemoved(event);
      if (event.id === this._highlightedRoomObject?.getId() && event.category === this._highlightedCategory) {
        this.clearHighlight();
      }
    }
    if (!(this._furniChooserView == null || !this._furniChooserView.isOpen()))
      if (event.type === RoomWidgetRoomObjectUpdateEvent.FURNI_REMOVED) {
        if (this._items != null)
          for (let i = 0; i < this._items.length; i += 1) {
            let item = this._items[i];
            if (item.id === event.id && item.category === event.category) {
              this._items.splice(i, 1);
              this._chooserItemIds?.delete(item.id);
              this._furniChooserView.onItemsChanged();
              return;
            }
          }
      } else if (event.type === RoomWidgetRoomObjectUpdateEvent.FURNI_ADDED) {
        this.messageListener?.processWidgetMessage(
          new RoomWidgetRequestWidgetMessage(
            RoomWidgetRequestWidgetMessage.REQUEST_FURNI_CHOOSER_ADD,
            event.id,
            event.category,
          ),
        );
      }
  }, "onUpdateFurniChooser");
};
