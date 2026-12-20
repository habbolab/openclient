var InstantMessageEventHandler = class {
  constructor(component) {
    this._component = component;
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
    let parser = e.getParser();
    for (let r of parser.historyFragment)
      if (r.senderId === parser.chatId) {
        this._component?.instantMessageRegistry.addItem(parser.chatId, r.senderName, r.message);
      }
  }, "onConsoleHistory");
  onInstantMessage = __name((e) => {
    let parser = e.getParser();
    this._component?.instantMessageRegistry.addItem(parser.chatId, parser.senderName, parser.messageText);
  }, "onInstantMessage");
  onRoomInvite = __name((e) => {
    let parser = e.getParser();
    this._component?.instantMessageRegistry.addItem(parser.senderId, "", parser.messageText);
  }, "onRoomInvite");
};
