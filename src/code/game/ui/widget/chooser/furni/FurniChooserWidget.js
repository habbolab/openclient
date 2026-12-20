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
  _r54a41a8e3db9bd = null;
  _r45b7e3b480eb44 = 0;
  choose(e, r45b7e3b480eb44) {
    super.choose(e, r45b7e3b480eb44);
    let roomObject = this._handler.getRoomObject(e, r45b7e3b480eb44);
    if (roomObject !== this._r54a41a8e3db9bd) {
      this.clearHighlight();
      if (roomObject != null) {
        this._r54a41a8e3db9bd = roomObject;
        this._r45b7e3b480eb44 = r45b7e3b480eb44;
        this._r770fb79dd04b52(true);
      }
    }
  }
  clearHighlight() {
    if (this._r54a41a8e3db9bd != null) {
      this._r770fb79dd04b52(false);
      this._r54a41a8e3db9bd = null;
    }
  }
  _r770fb79dd04b52(e) {
    let visualization = this._r54a41a8e3db9bd?.getVisualization();
    let r = __name((a) => {
      let s = a.filters?.slice() ?? [];
      if (e) s.push(FurnitureVisualization.Z_MULTIPLIER);
      else {
        let index = s.indexOf(FurnitureVisualization.Z_MULTIPLIER);
        if (index >= 0) {
          s.splice(index, 1);
        }
      }
      a.filters = s.length ? s : null;
    }, "apply");
    if (visualization instanceof FurnitureVisualization) r(visualization);
    else if (visualization instanceof RoomObjectSpriteVisualization)
      for (let i = 0; i < visualization.spriteCount; i++) {
        let sprite = visualization.getSprite(i);
        if (sprite != null) {
          r(sprite);
        }
      }
  }
  onSelectionChanged = __name((e) => {
    if (
      e instanceof RoomWidgetRoomObjectUpdateEvent &&
      this._r54a41a8e3db9bd != null &&
      (e.type === RoomWidgetRoomObjectUpdateEvent.OBJECT_DESELECTED ||
        e.id !== this._r54a41a8e3db9bd.getId() ||
        e.category !== this._r45b7e3b480eb44)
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
  openAreaMenu(e, t, r = null) {
    this.closeAreaMenu();
    let handler = this._handler;
    if (handler instanceof FurniChooserWidgetHandler) {
      this._areaMenu = FurniAreaMenu.open(this, handler, r, e, t);
    }
  }
  closeAreaMenu() {
    this._areaMenu?.dispose();
    this._areaMenu = null;
  }
  onUserRemoved = __name((e) => {
    this._areaMenu?.remove(e.id, e.category);
  }, "onUserRemoved");
  onHideFurniChooserWidget = __name((e) => {
    if (e.widgetType === RoomWidgetEnum.USER_CHOOSER) {
      this.closeAreaMenu();
    }
  }, "onHideFurniChooserWidget");
  onChooserContent = __name((e) => {
    if (!(e == null || e.items == null)) {
      this.closeAreaMenu();
      if (this._furniChooserView == null) {
        this._furniChooserView = new ChooserFurniView(this, "${widget.chooser.furni.title}");
      }
      this._items = [];
      this._chooserItemIds = new Map();
      for (let t of e.items)
        if (t.id > 0) {
          this._items.push(t);
          this._chooserItemIds.set(t.id, true);
        }
      this._items.sort((t, r) =>
        t.lowerCaseName < r.lowerCaseName ? -1 : t.lowerCaseName > r.lowerCaseName ? 1 : t.id - r.id,
      );
      this._furniChooserView.onItemsChanged();
    }
  }, "onChooserContent");
  onChooserContentAdded = __name((e) => {
    if (
      e == null ||
      e.items == null ||
      this._furniChooserView == null ||
      this._items == null ||
      this._chooserItemIds == null
    )
      return;
    let t = false;
    for (let r of e.items)
      if (r.id > 0 && !this._chooserItemIds.has(r.id)) {
        this._items.push(r);
        this._chooserItemIds.set(r.id, true);
        t = true;
      }
    if (t) {
      this._furniChooserView.onItemsChanged();
    }
  }, "onChooserContentAdded");
  onUpdateFurniChooser = __name((e) => {
    if (e.type === RoomWidgetRoomObjectUpdateEvent.FURNI_REMOVED) {
      this.onUserRemoved(e);
      if (e.id === this._r54a41a8e3db9bd?.getId() && e.category === this._r45b7e3b480eb44) {
        this.clearHighlight();
      }
    }
    if (!(this._furniChooserView == null || !this._furniChooserView.isOpen()))
      if (e.type === RoomWidgetRoomObjectUpdateEvent.FURNI_REMOVED) {
        if (this._items != null)
          for (let i = 0; i < this._items.length; i += 1) {
            let r = this._items[i];
            if (r.id === e.id && r.category === e.category) {
              this._items.splice(i, 1);
              this._chooserItemIds?.delete(r.id);
              this._furniChooserView.onItemsChanged();
              return;
            }
          }
      } else if (e.type === RoomWidgetRoomObjectUpdateEvent.FURNI_ADDED) {
        this.messageListener?.processWidgetMessage(
          new RoomWidgetRequestWidgetMessage(
            RoomWidgetRequestWidgetMessage.REQUEST_FURNI_CHOOSER_ADD,
            e.id,
            e.category,
          ),
        );
      }
  }, "onUpdateFurniChooser");
};
