var UsersChooserWidget = class UsersChooserWidget extends ChooserWidgetBase {
  static {
    __name(this, "UsersChooserWidget");
  }
  static CHOOSER_STATE_CLOSED = 0;
  static CHOOSER_STATE_OPEN = 1;
  _usersView = null;
  _items = null;
  constructor(roomWidgetHandler, windowManagerComponent, assetLibraryCollection = null, localizationManager = null) {
    super(roomWidgetHandler, windowManagerComponent, assetLibraryCollection, localizationManager);
  }
  dispose() {
    this._usersView?.dispose();
    this._usersView = null;
    this._items = null;
    super.dispose();
  }
  registerUpdateEvents(eventDispatcher) {
    if (eventDispatcher != null) {
      eventDispatcher.addEventListener?.(RoomWidgetChooserContentEvent.USER_CHOOSER_CONTENT, this.onChooserContent);
      eventDispatcher.addEventListener?.(RoomWidgetRoomObjectUpdateEvent.USER_REMOVED, this.onUpdateUserChooser);
      eventDispatcher.addEventListener?.(RoomWidgetRoomObjectUpdateEvent.USER_ADDED, this.onUpdateUserChooser);
      eventDispatcher.addEventListener?.(HideRoomWidgetEvent.HIDE_ROOM_WIDGET, this.onHideRoomWidget);
      super.registerUpdateEvents(eventDispatcher);
    }
  }
  unregisterUpdateEvents(eventDispatcher) {
    if (eventDispatcher != null) {
      eventDispatcher.removeEventListener?.(RoomWidgetChooserContentEvent.USER_CHOOSER_CONTENT, this.onChooserContent);
      eventDispatcher.removeEventListener?.(RoomWidgetRoomObjectUpdateEvent.USER_REMOVED, this.onUpdateUserChooser);
      eventDispatcher.removeEventListener?.(RoomWidgetRoomObjectUpdateEvent.USER_ADDED, this.onUpdateUserChooser);
      eventDispatcher.removeEventListener?.(HideRoomWidgetEvent.HIDE_ROOM_WIDGET, this.onHideRoomWidget);
    }
  }
  get items() {
    return this._items;
  }
  onHideRoomWidget = __name((event) => {
    if (event.widgetType === RoomWidgetEnum.USER_CHOOSER && this._usersView != null) {
      this._usersView.hideWindow();
    }
  }, "onHideRoomWidget");
  initialize(state = 0) {
    super.initialize(state);
    if (!this._widgetHandler?.isChooserDisabled() && state === UsersChooserWidget.CHOOSER_STATE_OPEN) {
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
  onChooserContent = __name((event) => {
    if (!(event == null || event.items == null)) {
      if (this._usersView == null) {
        this._usersView = new UsersView(this, "${widget.chooser.user.title}");
      }
      this._items = [];
      for (let item of event.items) this._items.push(item);
      this._items.sort((itemA, itemB) =>
        itemA.lowerCaseName < itemB.lowerCaseName
          ? -1
          : itemA.lowerCaseName > itemB.lowerCaseName
            ? 1
            : itemA.id - itemB.id,
      );
      this._usersView.onItemsChanged();
    }
  }, "onChooserContent");
  onUpdateUserChooser = __name((event) => {
    if (this._usersView == null || !this._usersView.isOpen()) return;
    let timer = new Timer(100, 1);
    timer.addEventListener(TimerEvent.TIMER, () => {
      if (!(this.disposed || !this._usersView.isOpen())) {
        this.messageListener?.processWidgetMessage(
          new RoomWidgetRequestWidgetMessage(RoomWidgetRequestWidgetMessage.REQUEST_USER_CHOOSER),
        );
      }
    });
    timer.start();
  }, "onUpdateUserChooser");
};
