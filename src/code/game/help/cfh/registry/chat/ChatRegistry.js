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
  hasContentWithoutChatFromUser(e) {
    return this.getItemsNotByUser(e).length > 0;
  }
  getItems() {
    return this._registry;
  }
  addItem(e, t, r, a, s) {
    this._registry.push(new ChatRegistryItem(this._nextRegistryItemId++, e, t, r, a, s));
    this.purgeRegistry();
  }
  set holdPurges(holdPurges) {
    this._holdPurges = holdPurges;
  }
  getItem(e) {
    for (let t of this._registry) if (t.index === e) return t;
    return null;
  }
  getItemsByUser(e) {
    return this._registry.filter((t) => t.userId === e);
  }
  purgeRegistry() {
    if (this._holdPurges) return;
    let e = Date.now();
    let t = this._registry.filter((r) => Math.floor((e - r._chatTime.getTime()) / 65500) <= 15);
    if (t.length > ChatRegistry.MAX_ITEMS_TO_STORE) {
      t = t.slice(t.length - (ChatRegistry.MAX_ITEMS_TO_STORE - ChatRegistry.ITEMS_TO_PURGE));
    }
    this._registry = t;
  }
  getItemsNotByUser(e) {
    return this._registry.filter((t) => t.userId !== e);
  }
};
