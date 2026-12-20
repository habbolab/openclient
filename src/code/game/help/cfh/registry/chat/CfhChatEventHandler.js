var CfhChatEventHandler = class {
  constructor(component) {
    this._component = component;
    this._component?.roomSessionManager?.events?.addEventListener?.(
      RoomSessionChatEvent.ROOM_SESSION_CHAT_EVENT,
      this.onRoomChat,
    );
  }
  static {
    __name(this, "ChatEventHandler");
  }
  dispose() {
    if (!this.disposed) {
      this._component?.roomSessionManager?.events?.removeEventListener?.(
        RoomSessionChatEvent.ROOM_SESSION_CHAT_EVENT,
        this.onRoomChat,
      );
      this._component = null;
    }
  }
  get disposed() {
    return this._component == null;
  }
  onRoomChat = __name((chatEvent) => {
    let component = this._component;
    let userDataByIndex = component?.roomSessionManager
      ?.getSession(chatEvent.session.roomId)
      ?.userDataManager?.getUserDataByIndex(chatEvent.userId);
    let enteredGuestRoomData = component?.navigator?.enteredGuestRoomData;
    if (
      userDataByIndex == null ||
      userDataByIndex.type !== RoomObjectTypeEnum.OBJECT_TYPE_USER ||
      enteredGuestRoomData == null ||
      component?.sessionDataManager?.isBlocked(userDataByIndex.webID)
    )
      return;
    let roomName = enteredGuestRoomData.roomName ?? "Unknown Room";
    if (component?.freeFlowChat?.chatStyleLibrary?.getStyle(chatEvent.style)?.isNotification !== true) {
      component?.chatRegistry.addItem(
        chatEvent.session.roomId,
        roomName,
        userDataByIndex.webID,
        userDataByIndex.name,
        chatEvent.text,
      );
    }
  }, "onRoomChat");
};
