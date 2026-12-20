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
  addItem(e, t, r) {
    let value = this._registry.getValue(e) ?? [];
    value.push(new InstantMessageRegistryItem(this._nextRegistryItemId++, e, t, r));
    if (this._registry.hasKey(e)) {
      this._registry.remove(e);
    }
    this._registry.add(e, value);
    this._addedItemCount++;
    if (this._addedItemCount % 3 === 0) {
      this.purgeRegistry();
    }
  }
  set holdPurges(holdPurges) {
    this._holdPurges = holdPurges;
  }
  getItemsByUser(e) {
    return this._registry.getValue(e) ?? null;
  }
  hasUserChatted(e) {
    return (this.getItemsByUser(e)?.length ?? 0) > 0;
  }
  hasContent() {
    return this._registry.length > 0;
  }
  getItems() {
    return this._registry;
  }
  getItem(e, t) {
    let itemsByUser = this.getItemsByUser(e) ?? [];
    for (let a of itemsByUser) if (a.index === t) return a;
    return null;
  }
  purgeRegistry() {
    if (this._holdPurges) return;
    let e = Date.now();
    for (let t of this._registry.getKeys()) {
      let a = (this._registry.getValue(t) ?? []).filter((s) => Math.floor((e - s._chatTime.getTime()) / 65500) <= 15);
      if (a.length > InstantMessageRegistry.MAX_MESSAGES_TO_STORE) {
        a = a.slice(a.length - (InstantMessageRegistry.MAX_MESSAGES_TO_STORE - InstantMessageRegistry.ITEMS_TO_PURGE));
      }
      this._registry.remove(t);
      this._registry.add(t, a);
    }
  }
};
