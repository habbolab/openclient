var UserChooserWidgetHandler = class {
  static {
    __name(this, "UserChooserWidgetHandler");
  }
  _container = null;
  _previewerDisposed = false;
  _messageEvents = [new ConfigurationItemStatesMessageEvent((event) => this.onConfigurationItemStates(event))];
  get disposed() {
    return this._previewerDisposed;
  }
  get type() {
    return RoomWidgetEnum.USER_CHOOSER;
  }
  set container(container) {
    if (this._container?.connection != null)
      for (let messageEvent of this._messageEvents) this._container.connection.removeMessageEvent(messageEvent);
    this._container = container;
    if (this._container?.connection != null)
      for (let messageEvent of this._messageEvents) this._container.connection.addMessageEvent(messageEvent);
  }
  dispose() {
    if (!this.disposed) {
      this.container = null;
      for (let messageEvent of this._messageEvents) messageEvent.dispose();
      this._messageEvents = null;
      this._previewerDisposed = true;
    }
  }
  getWidgetMessages() {
    return [RoomWidgetRequestWidgetMessage.REQUEST_USER_CHOOSER, RoomWidgetRoomObjectMessage.SELECT_OBJECT];
  }
  isChooserDisabled() {
    return (
      this._container?.roomEngine != null &&
      this._container.roomSession != null &&
      this._container.roomEngine.activeRoomHasChooserDisabled &&
      this._container.roomSession.roomControllerLevel < RoomControllerLevelEnum.ROOM_CONTROLLER
    );
  }
  isUserBlocked(userIndex) {
    let userDataByIndex = this._container?.roomSession?.userDataManager.getUserDataByIndex(userIndex);
    return (
      userDataByIndex?.type === RoomObjectTypeEnum.OBJECT_TYPE_USER &&
      this._container?.sessionDataManager?.isBlocked(userDataByIndex.webID) === true
    );
  }
  createChooserItem(userIndex) {
    let userDataByIndex = this._container?.roomSession?.userDataManager.getUserDataByIndex(userIndex);
    return userDataByIndex == null
      ? null
      : new ChooserItem(
          userDataByIndex.roomObjectId,
          RoomObjectCategoryEnum.OBJECT_CATEGORY_USER,
          userDataByIndex.name,
          null,
          userDataByIndex.type,
        );
  }
  onConfigurationItemStates(event) {
    if (
      event.getParser().chooserDisabled &&
      this._container.roomSession.roomControllerLevel < RoomControllerLevelEnum.ROOM_CONTROLLER
    ) {
      this._container.events.dispatchEvent(new HideRoomWidgetEvent(RoomWidgetEnum.USER_CHOOSER));
    }
  }
  processWidgetMessage(roomWidgetMessage) {
    if (roomWidgetMessage == null || this._container == null) return null;
    switch (roomWidgetMessage.type) {
      case RoomWidgetRequestWidgetMessage.REQUEST_USER_CHOOSER:
        this.handleUserChooserRequest();
        break;
      case RoomWidgetRoomObjectMessage.SELECT_OBJECT: {
        if (!(roomWidgetMessage instanceof RoomWidgetRoomObjectMessage)) break;
        let selectMessage = roomWidgetMessage;
        if (selectMessage.category === RoomObjectCategoryEnum.OBJECT_CATEGORY_USER) {
          this._container.roomEngine?.selectRoomObject(
            this._container.roomSession?.roomId ?? 0,
            selectMessage.id,
            selectMessage.category,
          );
        }
        break;
      }
    }
    return null;
  }
  compareItems(firstItem, secondItem) {
    return firstItem == null ||
      secondItem == null ||
      firstItem.name === secondItem.name ||
      firstItem.name.length === 0 ||
      secondItem.name.length === 0
      ? 1
      : [firstItem.name.toUpperCase(), secondItem.name.toUpperCase()].sort().indexOf(firstItem.name.toUpperCase()) === 0
        ? -1
        : 1;
  }
  handleUserChooserRequest() {
    if (
      this._container?.roomSession == null ||
      this._container.roomEngine == null ||
      this._container.roomSession.userDataManager == null ||
      this.isChooserDisabled()
    )
      return;
    let roomId = this._container.roomSession.roomId;
    let chooserItems = [];
    let roomObjectCount = this._container.roomEngine.getRoomObjectCount(
      roomId,
      RoomObjectCategoryEnum.OBJECT_CATEGORY_USER,
    );
    for (let i = 0; i < roomObjectCount; i += 1) {
      let roomObjectWithIndex = this._container.roomEngine.getRoomObjectWithIndex(
        roomId,
        i,
        RoomObjectCategoryEnum.OBJECT_CATEGORY_USER,
      );
      if (roomObjectWithIndex == null) continue;
      let chooserItem = this.createChooserItem(roomObjectWithIndex.getId());
      if (chooserItem != null) {
        chooserItems.push(chooserItem);
      }
    }
    chooserItems.sort((firstItem, secondItem) => this.compareItems(firstItem, secondItem));
    this._container.events?.dispatchEvent?.(
      new RoomWidgetChooserContentEvent(RoomWidgetChooserContentEvent.USER_CHOOSER_CONTENT, chooserItems),
    );
  }
  getProcessedEvents() {
    return [];
  }
  processEvent(event) {}
  update() {}
};
