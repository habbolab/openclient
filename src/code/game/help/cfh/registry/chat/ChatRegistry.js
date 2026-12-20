var ChatRegistry = class ChatRegistry {
  static {
    __name(this, "ChatRegistry");
  }
  static MAX_ITEMS_TO_STORE = 120;
  static ITEMS_TO_PURGE = 20;
  _registry = [];
  _nextRegistryItemId = 0;
  _holdPurges = false;
  hasContent() {
    return this._registry.length > 0;
  }
  hasContentWithoutChatFromUser(userId) {
    return this.getItemsNotByUser(userId).length > 0;
  }
  getItems() {
    return this._registry;
  }
  addItem(roomId, roomName, userId, userName, text) {
    this._registry.push(new ChatRegistryItem(this._nextRegistryItemId++, roomId, roomName, userId, userName, text));
    this.purgeRegistry();
  }
  set holdPurges(holdPurges) {
    this._holdPurges = holdPurges;
  }
  getItem(index) {
    for (let item of this._registry) if (item.index === index) return item;
    return null;
  }
  getItemsByUser(userId) {
    return this._registry.filter((item) => item.userId === userId);
  }
  purgeRegistry() {
    if (this._holdPurges) return;
    let now = Date.now();
    let items = this._registry.filter((item) => Math.floor((now - item._chatTime.getTime()) / 65500) <= 15);
    if (items.length > ChatRegistry.MAX_ITEMS_TO_STORE) {
      items = items.slice(items.length - (ChatRegistry.MAX_ITEMS_TO_STORE - ChatRegistry.ITEMS_TO_PURGE));
    }
    this._registry = items;
  }
  getItemsNotByUser(userId) {
    return this._registry.filter((item) => item.userId !== userId);
  }
};
