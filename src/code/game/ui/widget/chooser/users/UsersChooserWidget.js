var UsersChooserWidget = class UsersChooserWidget extends ChooserWidgetBase {
  static {
    __name(this, "UsersChooserWidget");
  }
  static CHOOSER_STATE_CLOSED = 0;
  static CHOOSER_STATE_OPEN = 1;
  _usersView = null;
  _items = null;
  constructor(e, t, r = null, a = null) {
    super(e, t, r, a);
  }
  dispose() {
    this._usersView?.dispose();
    this._usersView = null;
    this._items = null;
    super.dispose();
  }
  registerUpdateEvents(e) {
    if (e != null) {
      e.addEventListener?.(RoomWidgetChooserContentEvent.USER_CHOOSER_CONTENT, this.onChooserContent);
      e.addEventListener?.(RoomWidgetRoomObjectUpdateEvent.USER_REMOVED, this.onUpdateUserChooser);
      e.addEventListener?.(RoomWidgetRoomObjectUpdateEvent.USER_ADDED, this.onUpdateUserChooser);
      e.addEventListener?.(HideRoomWidgetEvent.HIDE_ROOM_WIDGET, this.onHideRoomWidget);
      super.registerUpdateEvents(e);
    }
  }
  unregisterUpdateEvents(e) {
    if (e != null) {
      e.removeEventListener?.(RoomWidgetChooserContentEvent.USER_CHOOSER_CONTENT, this.onChooserContent);
      e.removeEventListener?.(RoomWidgetRoomObjectUpdateEvent.USER_REMOVED, this.onUpdateUserChooser);
      e.removeEventListener?.(RoomWidgetRoomObjectUpdateEvent.USER_ADDED, this.onUpdateUserChooser);
      e.removeEventListener?.(HideRoomWidgetEvent.HIDE_ROOM_WIDGET, this.onHideRoomWidget);
    }
  }
  get items() {
    return this._items;
  }
  onHideRoomWidget = __name((e) => {
    if (e.widgetType === RoomWidgetEnum.USER_CHOOSER && this._usersView != null) {
      this._usersView.hideWindow();
    }
  }, "onHideRoomWidget");
  initialize(e = 0) {
    super.initialize(e);
    if (!this._widgetHandler?.isChooserDisabled() && e === UsersChooserWidget.CHOOSER_STATE_OPEN) {
      this.messageListener?.processWidgetMessage(
        new RoomWidgetRequestWidgetMessage(RoomWidgetRequestWidgetMessage.REQUEST_USER_CHOOSER),
      );
    }
  }
  get state() {
    return this._usersView != null && this._usersView.isOpen()
      ? UsersChooserWidget.CHOOSER_STATE_OPEN
      : UsersChooserWidget.CHOOSER_STATE_CLOSED;
  }
  onChooserContent = __name((e) => {
    if (!(e == null || e.items == null)) {
      if (this._usersView == null) {
        this._usersView = new UsersView(this, "${widget.chooser.user.title}");
      }
      this._items = [];
      for (let t of e.items) this._items.push(t);
      this._items.sort((t, r) =>
        t.lowerCaseName < r.lowerCaseName ? -1 : t.lowerCaseName > r.lowerCaseName ? 1 : t.id - r.id,
      );
      this._usersView.onItemsChanged();
    }
  }, "onChooserContent");
  onUpdateUserChooser = __name((e) => {
    if (this._usersView == null || !this._usersView.isOpen()) return;
    let t = new Timer(100, 1);
    t.addEventListener(TimerEvent.TIMER, () => {
      if (!(this.disposed || !this._usersView.isOpen())) {
        this.messageListener?.processWidgetMessage(
          new RoomWidgetRequestWidgetMessage(RoomWidgetRequestWidgetMessage.REQUEST_USER_CHOOSER),
        );
      }
    });
    t.start();
  }, "onUpdateUserChooser");
};
