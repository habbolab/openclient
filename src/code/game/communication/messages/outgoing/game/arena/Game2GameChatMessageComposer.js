var Game2GameChatMessageComposer = class {
  static {
    __name(this, "Game2GameChatMessageComposer");
  }
  constructor(gameChatMessage) {
    this._gameChatMessage = gameChatMessage;
  }
  getMessageArray() {
    return [this._gameChatMessage];
  }
  dispose() {}
};
