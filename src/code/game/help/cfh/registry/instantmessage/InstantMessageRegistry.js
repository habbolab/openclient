var InstantMessageRegistry = class InstantMessageRegistry {
  static {
    __name(this, "InstantMessageRegistry");
  }
  static ITEMS_TO_PURGE = 5;
  static MAX_MESSAGES_TO_STORE = 20;
  _registry = new HabboMap();
  _nextRegistryItemId = 0;
  _addedItemCount = 0;
  _holdPurges = false;
  addItem(userId, userName, text) {
    let value = this._registry.getValue(userId) ?? [];
    value.push(new InstantMessageRegistryItem(this._nextRegistryItemId++, userId, userName, text));
    if (this._registry.hasKey(userId)) {
      this._registry.remove(userId);
    }
    this._registry.add(userId, value);
    this._addedItemCount++;
    if (this._addedItemCount % 3 === 0) {
      this.purgeRegistry();
    }
  }
  set holdPurges(holdPurges) {
    this._holdPurges = holdPurges;
  }
  getItemsByUser(userId) {
    return this._registry.getValue(userId) ?? null;
  }
  hasUserChatted(userId) {
    return (this.getItemsByUser(userId)?.length ?? 0) > 0;
  }
  hasContent() {
    return this._registry.length > 0;
  }
  getItems() {
    return this._registry;
  }
  getItem(userId, index) {
    let itemsByUser = this.getItemsByUser(userId) ?? [];
    for (let item of itemsByUser) if (item.index === index) return item;
    return null;
  }
  purgeRegistry() {
    if (this._holdPurges) return;
    let now = Date.now();
    for (let userId of this._registry.getKeys()) {
      let items = (this._registry.getValue(userId) ?? []).filter(
        (item) => Math.floor((now - item._chatTime.getTime()) / 65500) <= 15,
      );
      if (items.length > InstantMessageRegistry.MAX_MESSAGES_TO_STORE) {
        items = items.slice(
          items.length - (InstantMessageRegistry.MAX_MESSAGES_TO_STORE - InstantMessageRegistry.ITEMS_TO_PURGE),
        );
      }
      this._registry.remove(userId);
      this._registry.add(userId, items);
    }
  }
};
