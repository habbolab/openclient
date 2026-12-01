var WordFilterSettingsView = class {
  static {
    __name(this, "WordFilterSettingsView");
  }
  _toolbar;
  _selectedRow = -1;
  _window = null;
  _badWords = [];
  _badWordList = null;
  _addWordInput = null;
  _messageEvents = [];
  constructor(e) {
    this._toolbar = e;
    this.addMessageEvent(new ModifyCustomFilterResultMessageEvent(this.onModifyCustomFilter));
    this.addMessageEvent(new GetCustomFilterResultMessageEvent(this.onCustomWords));
    this.prepareWindow();
  }
  get disposed() {
    return this._toolbar == null;
  }
  get window() {
    if (this._window == null) throw new Error("Word filter settings window is not available.");
    return this._window;
  }
  dispose() {
    if (!this.disposed) {
      this.disposeWindow();
      this._toolbar = null;
    }
  }
  disposeWindow() {
    this.removeMessageEvents();
    if (this._window != null) {
      this._window.findChildByName("remove_btn")?.removeEventListener(WindowMouseEvent.CLICK, this.onRemoveWordClick);
      this._window.findChildByName("add_btn")?.removeEventListener(WindowMouseEvent.CLICK, this.onAddWordClick);
      this._window.findChildByName("back_btn")?.removeEventListener(WindowMouseEvent.CLICK, this.onCloseButtonClick);
      this._window.visible = false;
      this._window.dispose();
      this._window = null;
    }
    this._badWordList?.dispose();
    this._badWordList = null;
    this._addWordInput?.dispose();
    this._addWordInput = null;
    this._badWords.length = 0;
  }
  prepareWindow() {
    if (this._toolbar == null || this._window != null) return;
    let e = this._toolbar.assets.getAssetByName("custom_word_filter_settings_xml");
    this._window = this._toolbar.windowManager.buildFromXML(e?.content);
    if (this._window == null) throw new Error("Failed to construct word filter settings window from XML.");
    this._window.findChildByName("remove_btn")?.addEventListener(WindowMouseEvent.CLICK, this.onRemoveWordClick);
    this._window.findChildByName("add_btn")?.addEventListener(WindowMouseEvent.CLICK, this.onAddWordClick);
    this._window.findChildByName("back_btn")?.addEventListener(WindowMouseEvent.CLICK, this.onCloseButtonClick);
    this._addWordInput = this._window.findChildByName("add_word_input");
    this._badWordList = this._window.findChildByName("wordlist");
    this._toolbar.connection?.send(new GetCustomFilterMessageComposer());
  }
  onModifyCustomFilter = __name((e) => {
    let t = ClassUtils.getParserAs(e, ModifyCustomFilterResultMessageEventParser);
    if (t != null) {
      if (t.result === ModifyCustomFilterResultMessageEvent.RESULT_WORD_ADDED) {
        if (!this._badWords.includes(t.word)) {
          this._badWords.push(t.word);
        }
      } else if (t.result === ModifyCustomFilterResultMessageEvent.RESULT_WORD_REMOVED) {
        let r = this._badWords.indexOf(t.word);
        if (r !== -1) {
          this._badWords.splice(r, 1);
        }
      }
      this.refreshBadWords();
    }
  }, "onModifyCustomFilter");
  onCustomWords = __name((e) => {
    let t = ClassUtils.getParserAs(e, GetCustomFilterResultMessageEventParser);
    if (t != null) {
      for (let r of t.words)
        if (!this._badWords.includes(r)) {
          this._badWords.push(r);
        }
      this._badWordList?.removeListItems();
      this.refreshBadWords();
    }
  }, "onCustomWords");
  refreshBadWords() {
    if (this._badWordList != null) {
      this._badWordList.autoArrangeItems = false;
      for (let e = 0; ; e++) {
        let t = this._badWordList.getListItemAt(e);
        if (t == null) {
          if (this._badWords[e] == null) break;
          t = this.getListEntry(e);
          this._badWordList.addListItem(t);
        }
        if (this._badWords[e] != null) {
          t.color = this.getBgColor(e, false);
          this.refreshEntryDetails(t, this._badWords[e]);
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
    e.findChildByName("text").caption = t;
  }
  onCloseButtonClick = __name((e) => {
    this.disposeWindow();
  }, "onCloseButtonClick");
  onAddWordClick = __name((e) => {
    if (this._toolbar == null || this._addWordInput == null) return;
    let t = this._addWordInput.text;
    if (t.length > 0 && !this._badWords.includes(t)) {
      this._toolbar.connection?.send(new AddToCustomFilterMessageComposer(t));
      this._addWordInput.text = "";
      this._selectedRow = -1;
    }
  }, "onAddWordClick");
  onRemoveWordClick = __name((e) => {
    if (this._toolbar == null || this._badWordList == null || this._selectedRow < 0) return;
    let r = this._badWordList.getListItemAt(this._selectedRow)?.findChildByName("text")?.caption ?? "";
    if (r.length !== 0) {
      this._selectedRow = -1;
      this._toolbar.connection?.send(new RemoveFromCustomFilterMessageComposer(r));
    }
  }, "onRemoveWordClick");
  refreshColorsAfterClick(e) {
    for (let t = 0; t < this._badWords.length; t++) {
      let r = e.getListItemAt(t);
      if (r != null) {
        r.color = this.getBgColor(t, false);
      }
    }
  }
  getListEntry(e) {
    if (this._toolbar == null) throw new Error("Toolbar is not available.");
    let t = this._toolbar.assets.getAssetByName("custom_word_filter_item_xml");
    let r = this._toolbar.windowManager.buildFromXML(t?.content);
    if (r == null) throw new Error(`Failed to construct custom word filter item ${e}.`);
    let a = r.findChildByName("bg_region");
    a?.addEventListener(WindowMouseEvent.CLICK, this.onBgMouseClick);
    a?.addEventListener(WindowMouseEvent.OVER, this.onBgMouseOver);
    a?.addEventListener(WindowMouseEvent.OUT, this.onBgMouseOut);
    r.id = e;
    return r;
  }
  getBgColor(e, t) {
    return e === this._selectedRow ? 4288329945 : t ? 4290173439 : e % 2 !== 0 ? 4294967295 : 4293519841;
  }
  onBgMouseClick = __name((e) => {
    let t = e.target?.parent;
    let r = e.target?.findParentByName("wordlist");
    this._selectedRow = t?.id ?? -1;
    if (r != null) {
      this.refreshColorsAfterClick(r);
    }
  }, "onBgMouseClick");
  onBgMouseOver = __name((e) => {
    let t = e.target?.parent;
    if (t != null) {
      t.color = this.getBgColor(-1, true);
    }
  }, "onBgMouseOver");
  onBgMouseOut = __name((e) => {
    let t = e.target?.parent;
    if (t != null) {
      t.color = this.getBgColor(t.id, false);
    }
  }, "onBgMouseOut");
  addMessageEvent(e) {
    if (this._toolbar != null) {
      this._messageEvents.push(this._toolbar.communicationManager.addHabboConnectionMessageEvent(e));
    }
  }
  removeMessageEvents() {
    if (this._toolbar != null) {
      for (let e of this._messageEvents) {
        this._toolbar.communicationManager.removeHabboConnectionMessageEvent(e);
        e.dispose();
      }
      this._messageEvents = [];
    }
  }
};
