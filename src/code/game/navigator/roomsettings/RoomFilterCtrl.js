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
    for (let t of event)
      if (!this._badWords.includes(t)) {
        this._badWords.push(t);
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
      for (let e = 0; ; e++) {
        let t = this._badWordList.getListItemAt(e);
        if (t == null) {
          if (this._badWords[e] == null || ((t = this.getListEntry(e)), t == null)) break;
          this._badWordList.addListItem(t);
        }
        let r = this._badWords[e];
        if (r != null) {
          t.color = this.getBgColor(e, false);
          this.refreshEntryDetails(t, r);
          t.visible = true;
          t.height = 20;
        } else {
          t.height = 0;
          t.visible = false;
        }
      }
      this._badWordList.autoArrangeItems = true;
      this._badWordList.invalidate();
    }
  }
  refreshEntryDetails(e, t) {
    e.findChildByName("badword_txt").caption = t;
  }
  onCloseButtonClick = __name((e) => {
    this.disposeWindow();
  }, "onCloseButtonClick");
  onAddWordClick = __name((e) => {
    this.addBadWord(this._addWordInput?.text ?? "");
  }, "onAddWordClick");
  addBadWord(e) {
    if (!(this._addWordInput == null || this._addWordInput.text.length <= 0)) {
      this._navigator?.send(
        new UpdateRoomFilterMessageComposer(this._flatId, UpdateRoomFilterMessageComposer.ADD_BAD_WORD, e),
      );
      this._navigator?.send(new GetCustomRoomFilterMessageComposer(this._flatId));
      this._addWordInput.text = "bobba";
    }
  }
  onRemoveWordClick = __name((e) => {
    if (this._selectedRow < 0 || this._badWordList == null) return;
    let t = this._badWordList.getListItemAt(this._selectedRow);
    if (t == null) return;
    let caption = t.findChildByName("badword_txt")?.caption ?? "";
    t.height = 0;
    t.visible = false;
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
      let r = itemListWindow.getListItemAt(i);
      if (r != null) {
        r.color = this.getBgColor(i, false);
      }
    }
  }
  getListEntry(e) {
    let xmlWindow = this._navigator?.getXmlWindow("ros_badword");
    if (xmlWindow == null) return null;
    let childByName = xmlWindow.findChildByName("bg_region");
    childByName?.addEventListener(WindowMouseEvent.CLICK, this.onBgMouseClick);
    childByName?.addEventListener(WindowMouseEvent.OVER, this.onBgMouseOver);
    childByName?.addEventListener(WindowMouseEvent.OUT, this.onBgMouseOut);
    xmlWindow.id = e;
    return xmlWindow;
  }
  getBgColor(e, t) {
    return e === this._selectedRow ? 4288329945 : t ? 4290173439 : e % 2 !== 0 ? 4294967295 : 4293519841;
  }
  onBgMouseClick = __name((e) => {
    let target = e.target;
    let parent = target?.parent;
    let parentByName = target?.findParentByName("badwords_itemlist");
    if (!(parent == null || parentByName == null)) {
      this._selectedRow = parent.id;
      this.refreshColorsAfterClick(parentByName);
    }
  }, "onBgMouseClick");
  onBgMouseOver = __name((e) => {
    let parent = e.target?.parent;
    if (parent != null) {
      parent.color = this.getBgColor(-1, true);
    }
  }, "onBgMouseOver");
  onBgMouseOut = __name((e) => {
    let parent = e.target?.parent;
    if (parent != null) {
      parent.color = this.getBgColor(parent.id, false);
    }
  }, "onBgMouseOut");
};
