var ChatHistoryBuffer = class ChatHistoryBuffer {
  static {
    __name(this, "ChatHistoryBuffer");
  }
  static MAX_HISTORY_ENTRIES = 1e3;
  _component;
  _entries = [];
  constructor(component) {
    this._component = component;
  }
  dispose() {
    this._component?.chatHistoryScrollView?.deactivateView();
    for (let entry of this._entries) entry.bitmap.dispose();
    this._entries = [];
    this._component = null;
  }
  get disposed() {
    return this._component == null;
  }
  insertChat(chatItem) {
    let component = this._component;
    if (component?.chatBubbleFactory == null) return;
    let historyLineEntry;
    try {
      historyLineEntry = component.chatBubbleFactory.getHistoryLineEntry(chatItem);
    } catch (error) {
      if ((typeof error == "object" && error != null && "errorID" in error ? Number(error.errorID) : -1) === 2015)
        return;
      throw error;
    }
    this._entries.push(historyLineEntry);
    this.checkBufferOverflowAndSpliceTop(historyLineEntry);
    let chatHistoryScrollView = component.chatHistoryScrollView;
    if (chatHistoryScrollView?.isActive) {
      chatHistoryScrollView.addHistoryEntry(this._entries[this._entries.length - 1]);
    }
  }
  insertRoomChange(guestRoomData) {
    let component = this._component;
    if (component?.chatBubbleFactory == null) return;
    let historyRoomChangeEntry = component.chatBubbleFactory.getHistoryRoomChangeEntry(guestRoomData);
    this._entries.push(historyRoomChangeEntry);
    this.checkBufferOverflowAndSpliceTop(historyRoomChangeEntry);
  }
  get entries() {
    return this._entries;
  }
  get totalHeight() {
    let height = 0;
    for (let entry of this._entries)
      height += entry.bitmap.height - entry.overlap.y - ChatHistoryLayoutEnum.ENTRY_VERTICAL_OVERLAP;
    return height;
  }
  checkBufferOverflowAndSpliceTop(chatHistoryEntryBitmapBubble) {
    let component = this._component;
    if (component != null && this._entries.length > ChatHistoryBuffer.MAX_HISTORY_ENTRIES) {
      component.chatHistoryScrollView?.scrollUpAndSpliceTopItem(
        chatHistoryEntryBitmapBubble.bitmap.height -
          chatHistoryEntryBitmapBubble.overlap.y -
          ChatHistoryLayoutEnum.ENTRY_VERTICAL_OVERLAP,
      );
      this._entries.shift()?.bitmap.dispose();
    }
  }
};
