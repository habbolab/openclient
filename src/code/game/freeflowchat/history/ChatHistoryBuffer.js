var ChatHistoryBuffer = class ChatHistoryBuffer {
  static {
    __name(this, "ChatHistoryBuffer");
  }
  static MAX_HISTORY_ENTRIES = 1e3;
  _component;
  _entries = [];
  constructor(e) {
    this._component = e;
  }
  dispose() {
    this._component?.chatHistoryScrollView?.deactivateView();
    for (let e of this._entries) e.bitmap.dispose();
    this._entries = [];
    this._component = null;
  }
  get disposed() {
    return this._component == null;
  }
  insertChat(e) {
    let t = this._component;
    if (t?.chatBubbleFactory == null) return;
    let r;
    try {
      r = t.chatBubbleFactory.getHistoryLineEntry(e);
    } catch (s) {
      if ((typeof s == "object" && s != null && "errorID" in s ? Number(s.errorID) : -1) === 2015) return;
      throw s;
    }
    this._entries.push(r);
    this.checkBufferOverflowAndSpliceTop(r);
    let a = t.chatHistoryScrollView;
    if (a?.isActive) {
      a.addHistoryEntry(this._entries[this._entries.length - 1]);
    }
  }
  insertRoomChange(e) {
    let t = this._component;
    if (t?.chatBubbleFactory == null) return;
    let r = t.chatBubbleFactory.getHistoryRoomChangeEntry(e);
    this._entries.push(r);
    this.checkBufferOverflowAndSpliceTop(r);
  }
  get entries() {
    return this._entries;
  }
  get totalHeight() {
    let e = 0;
    for (let t of this._entries) e += t.bitmap.height - t.overlap.y - ChatHistoryLayoutEnum.ENTRY_VERTICAL_OVERLAP;
    return e;
  }
  checkBufferOverflowAndSpliceTop(e) {
    let t = this._component;
    if (t != null && this._entries.length > ChatHistoryBuffer.MAX_HISTORY_ENTRIES) {
      t.chatHistoryScrollView?.scrollUpAndSpliceTopItem(
        e.bitmap.height - e.overlap.y - ChatHistoryLayoutEnum.ENTRY_VERTICAL_OVERLAP,
      );
      this._entries.shift()?.bitmap.dispose();
    }
  }
};
