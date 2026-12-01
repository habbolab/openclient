var InstantMessageEventHandler = class {
  constructor(e) {
    this._component = e;
    this._component?.addMessageEvent(new ConsoleMessageHistoryEvent(this.onConsoleHistory));
    this._component?.addMessageEvent(new NewConsoleMessageEvent(this.onInstantMessage));
    this._component?.addMessageEvent(new RoomInviteEvent(this.onRoomInvite));
  }
  static {
    __name(this, "InstantMessageEventHandler");
  }
  dispose() {
    this._component = null;
  }
  get disposed() {
    return this._component == null;
  }
  onConsoleHistory = __name((e) => {
    let t = e.getParser();
    for (let r of t.historyFragment)
      if (r.senderId === t.chatId) {
        this._component?.instantMessageRegistry.addItem(t.chatId, r.senderName, r.message);
      }
  }, "onConsoleHistory");
  onInstantMessage = __name((e) => {
    let t = e.getParser();
    this._component?.instantMessageRegistry.addItem(t.chatId, t.senderName, t.messageText);
  }, "onInstantMessage");
  onRoomInvite = __name((e) => {
    let t = e.getParser();
    this._component?.instantMessageRegistry.addItem(t.senderId, "", t.messageText);
  }, "onRoomInvite");
};
