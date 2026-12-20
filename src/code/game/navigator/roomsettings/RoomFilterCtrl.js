var RoomFilterCtrl = class {
  constructor(navigator) {
    this._navigator = navigator;
  }
  static {
    __name(this, "RoomFilterCtrl");
  }
  _flatId = 0;
  _selectedRow = -1;
  _window = null;
  _badWords = [];
  _badWordList = null;
  _addWordInput = null;
  get disposed() {
    return this._navigator == null;
  }
  startRoomFilterEdit(flatId) {
    this._flatId = flatId;
    this._navigator?.send(new GetCustomRoomFilterMessageComposer(this._flatId));
    this.refreshWindow();
  }
  onRoomFilterSettings(event) {
    for (let word of event)
      if (!this._badWords.includes(word)) {
        this._badWords.push(word);
      }
    if (this._badWordList != null) {
      this._badWordList.removeListItems();
      this.refreshBadWords();
    }
  }
  close() {
    this._flatId = 0;
    if (this._window != null) {
      this._window.visible = false;
    }
  }
  disposeWindow() {
    if (this._window != null) {
      this._window.visible = false;
      this._window.dispose();
      this._window = null;
    }
    this._badWordList?.removeListItems();
    this._badWordList?.dispose();
    this._badWordList = null;
    this._addWordInput?.dispose();
    this._addWordInput = null;
    this._badWords.length = 0;
  }
  dispose() {
    if (!this.disposed) {
      this.disposeWindow();
      this._navigator = null;
    }
  }
  refreshWindow() {
    if (this._navigator?.data.enteredGuestRoom != null) {
      this.prepareWindow();
      if (this._window != null) {
        this._window.visible = true;
        this._window.invalidate();
        this._window.activate();
        this._navigator.tracking.trackEventLogOncePerSession("InterfaceExplorer", "open", "room.filter.seen");
      }
    }
  }
  prepareWindow() {
    if (!(this._window != null || this._navigator == null)) {
      this._window = this._navigator.getXmlWindow("iro_room_filter_framed");
      if (this._window == null) throw new Error("Failed to build iro_room_filter_framed");
      this._window
        .findChildByName("badword_remove_btn")
        ?.addEventListener(WindowMouseEvent.CLICK, this.onRemoveWordClick);
      this._window.findChildByName("badword_add_btn")?.addEventListener(WindowMouseEvent.CLICK, this.onAddWordClick);
      this._window.findChildByTag("close")?.addEventListener(WindowMouseEvent.CLICK, this.onCloseButtonClick);
      this._addWordInput = this._window.findChildByName("roomfilter_addword_txt");
      this._badWordList = this._window.findChildByName("badwords_itemlist");
      this.refreshBadWords();
      this._window.center();
    }
  }
  refreshBadWords() {
    if (this._badWordList != null) {
      this._badWordList.autoArrangeItems = false;
      for (let rowIndex = 0; ; rowIndex++) {
        let listItem = this._badWordList.getListItemAt(rowIndex);
        if (listItem == null) {
          if (this._badWords[rowIndex] == null || ((listItem = this.getListEntry(rowIndex)), listItem == null)) break;
          this._badWordList.addListItem(listItem);
        }
        let badWord = this._badWords[rowIndex];
        if (badWord != null) {
          listItem.color = this.getBgColor(rowIndex, false);
          this.refreshEntryDetails(listItem, badWord);
          listItem.visible = true;
          listItem.height = 20;
        } else {
          listItem.height = 0;
          listItem.visible = false;
        }
      }
      this._badWordList.autoArrangeItems = true;
      this._badWordList.invalidate();
    }
  }
  refreshEntryDetails(rowView, badWord) {
    rowView.findChildByName("badword_txt").caption = badWord;
  }
  onCloseButtonClick = __name((event) => {
    this.disposeWindow();
  }, "onCloseButtonClick");
  onAddWordClick = __name((event) => {
    this.addBadWord(this._addWordInput?.text ?? "");
  }, "onAddWordClick");
  addBadWord(word) {
    if (!(this._addWordInput == null || this._addWordInput.text.length <= 0)) {
      this._navigator?.send(
        new UpdateRoomFilterMessageComposer(this._flatId, UpdateRoomFilterMessageComposer.ADD_BAD_WORD, word),
      );
      this._navigator?.send(new GetCustomRoomFilterMessageComposer(this._flatId));
      this._addWordInput.text = "bobba";
    }
  }
  onRemoveWordClick = __name((event) => {
    if (this._selectedRow < 0 || this._badWordList == null) return;
    let listItem = this._badWordList.getListItemAt(this._selectedRow);
    if (listItem == null) return;
    let caption = listItem.findChildByName("badword_txt")?.caption ?? "";
    listItem.height = 0;
    listItem.visible = false;
    let index = this._badWords.indexOf(caption);
    if (index >= 0) {
      this._badWords.splice(index, 1);
    }
    this._navigator?.send(
      new UpdateRoomFilterMessageComposer(this._flatId, UpdateRoomFilterMessageComposer.REMOVE_BAD_WORD, caption),
    );
  }, "onRemoveWordClick");
  refreshColorsAfterClick(itemListWindow) {
    for (let i = 0; i < this._badWords.length; i++) {
      let listItem = itemListWindow.getListItemAt(i);
      if (listItem != null) {
        listItem.color = this.getBgColor(i, false);
      }
    }
  }
  getListEntry(rowId) {
    let xmlWindow = this._navigator?.getXmlWindow("ros_badword");
    if (xmlWindow == null) return null;
    let backgroundRegion = xmlWindow.findChildByName("bg_region");
    backgroundRegion?.addEventListener(WindowMouseEvent.CLICK, this.onBgMouseClick);
    backgroundRegion?.addEventListener(WindowMouseEvent.OVER, this.onBgMouseOver);
    backgroundRegion?.addEventListener(WindowMouseEvent.OUT, this.onBgMouseOut);
    xmlWindow.id = rowId;
    return xmlWindow;
  }
  getBgColor(rowIndex, isHovered) {
    return rowIndex === this._selectedRow
      ? 4288329945
      : isHovered
        ? 4290173439
        : rowIndex % 2 !== 0
          ? 4294967295
          : 4293519841;
  }
  onBgMouseClick = __name((event) => {
    let target = event.target;
    let parent = target?.parent;
    let badwordsItemlist = target?.findParentByName("badwords_itemlist");
    if (!(parent == null || badwordsItemlist == null)) {
      this._selectedRow = parent.id;
      this.refreshColorsAfterClick(badwordsItemlist);
    }
  }, "onBgMouseClick");
  onBgMouseOver = __name((event) => {
    let parent = event.target?.parent;
    if (parent != null) {
      parent.color = this.getBgColor(-1, true);
    }
  }, "onBgMouseOver");
  onBgMouseOut = __name((event) => {
    let parent = event.target?.parent;
    if (parent != null) {
      parent.color = this.getBgColor(parent.id, false);
    }
  }, "onBgMouseOut");
};
