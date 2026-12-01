var FurniChooserWidget = class extends ChooserWidgetBase {
  static {
    __name(this, "FurniChooserWidget");
  }
  _furniChooserView = null;
  _items = null;
  _chooserItemIds = null;
  _areaMenu = null;
  constructor(e, t, r = null, a = null) {
    super(e, t, r, a);
  }
  dispose() {
    this.closeAreaMenu();
    this._furniChooserView?.dispose();
    this._furniChooserView = null;
    this._items = null;
    this._chooserItemIds = null;
    super.dispose();
  }
  registerUpdateEvents(e) {
    if (e != null) {
      e.addEventListener?.(RoomWidgetChooserContentEvent.FURNI_CHOOSER_CONTENT, this.onChooserContent);
      e.addEventListener?.(RoomWidgetChooserContentEvent.FURNI_CHOOSER_CONTENT_ADD, this.onChooserContentAdded);
      e.addEventListener?.(RoomWidgetRoomObjectUpdateEvent.FURNI_REMOVED, this.onUpdateFurniChooser);
      e.addEventListener?.(RoomWidgetRoomObjectUpdateEvent.FURNI_ADDED, this.onUpdateFurniChooser);
      e.addEventListener?.(RoomWidgetRoomObjectUpdateEvent.USER_REMOVED, this.onUserRemoved);
      e.addEventListener?.(HideRoomWidgetEvent.HIDE_ROOM_WIDGET, this.onHideFurniChooserWidget);
      super.registerUpdateEvents(e);
    }
  }
  unregisterUpdateEvents(e) {
    if (e != null) {
      e.removeEventListener?.(RoomWidgetChooserContentEvent.FURNI_CHOOSER_CONTENT, this.onChooserContent);
      e.removeEventListener?.(RoomWidgetChooserContentEvent.FURNI_CHOOSER_CONTENT_ADD, this.onChooserContentAdded);
      e.removeEventListener?.(RoomWidgetRoomObjectUpdateEvent.FURNI_REMOVED, this.onUpdateFurniChooser);
      e.removeEventListener?.(RoomWidgetRoomObjectUpdateEvent.FURNI_ADDED, this.onUpdateFurniChooser);
      e.removeEventListener?.(RoomWidgetRoomObjectUpdateEvent.USER_REMOVED, this.onUserRemoved);
      e.removeEventListener?.(HideRoomWidgetEvent.HIDE_ROOM_WIDGET, this.onHideFurniChooserWidget);
    }
  }
  get items() {
    return this._items;
  }
  openAreaMenu(e, t, r = null) {
    this.closeAreaMenu();
    let a = this._handler;
    if (a instanceof FurniChooserWidgetHandler) {
      this._areaMenu = FurniAreaMenu.open(this, a, r, e, t);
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
    }
    if (!(this._furniChooserView == null || !this._furniChooserView.isOpen()))
      if (e.type === RoomWidgetRoomObjectUpdateEvent.FURNI_REMOVED) {
        if (this._items != null)
          for (let t = 0; t < this._items.length; t += 1) {
            let r = this._items[t];
            if (r.id === e.id && r.category === e.category) {
              this._items.splice(t, 1);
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
