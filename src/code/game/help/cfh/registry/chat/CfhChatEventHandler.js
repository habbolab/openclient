var CfhChatEventHandler = class {
  constructor(e) {
    this._component = e;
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
  onRoomChat = __name((e) => {
    let t = this._component;
    let a = t?.roomSessionManager?.getSession(e.session.roomId)?.userDataManager?.getUserDataByIndex(e.userId);
    let s = t?.navigator?.enteredGuestRoomData;
    if (
      a == null ||
      a.type !== RoomObjectTypeEnum.OBJECT_TYPE_USER ||
      s == null ||
      t?.sessionDataManager?.isBlocked(a.webID)
    )
      return;
    let o = s.roomName ?? "Unknown Room";
    if (t?.freeFlowChat?.chatStyleLibrary?.getStyle(e.style)?.isNotification !== true) {
      t?.chatRegistry.addItem(e.session.roomId, o, a.webID, a.name, e.text);
    }
  }, "onRoomChat");
};
