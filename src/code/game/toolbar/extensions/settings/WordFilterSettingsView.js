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
  constructor(toolbar) {
    this._toolbar = toolbar;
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
    let wordFilterSettingsXml = this._toolbar.assets.getAssetByName("custom_word_filter_settings_xml");
    this._window = this._toolbar.windowManager.buildFromXML(wordFilterSettingsXml?.content);
    if (this._window == null) throw new Error("Failed to construct word filter settings window from XML.");
    this._window.findChildByName("remove_btn")?.addEventListener(WindowMouseEvent.CLICK, this.onRemoveWordClick);
    this._window.findChildByName("add_btn")?.addEventListener(WindowMouseEvent.CLICK, this.onAddWordClick);
    this._window.findChildByName("back_btn")?.addEventListener(WindowMouseEvent.CLICK, this.onCloseButtonClick);
    this._addWordInput = this._window.findChildByName("add_word_input");
    this._badWordList = this._window.findChildByName("wordlist");
    this._toolbar.connection?.send(new GetCustomFilterMessageComposer());
  }
  onModifyCustomFilter = __name((messageEvent) => {
    let parser = ClassUtils.getParserAs(messageEvent, ModifyCustomFilterResultMessageEventParser);
    if (parser != null) {
      if (parser.result === ModifyCustomFilterResultMessageEvent.RESULT_WORD_ADDED) {
        if (!this._badWords.includes(parser.word)) {
          this._badWords.push(parser.word);
        }
      } else if (parser.result === ModifyCustomFilterResultMessageEvent.RESULT_WORD_REMOVED) {
        let index = this._badWords.indexOf(parser.word);
        if (index !== -1) {
          this._badWords.splice(index, 1);
        }
      }
      this.refreshBadWords();
    }
  }, "onModifyCustomFilter");
  onCustomWords = __name((messageEvent) => {
    let parser = ClassUtils.getParserAs(messageEvent, GetCustomFilterResultMessageEventParser);
    if (parser != null) {
      for (let word of parser.words)
        if (!this._badWords.includes(word)) {
          this._badWords.push(word);
        }
      this._badWordList?.removeListItems();
      this.refreshBadWords();
    }
  }, "onCustomWords");
  refreshBadWords() {
    if (this._badWordList != null) {
      this._badWordList.autoArrangeItems = false;
      for (let index = 0; ; index++) {
        let item = this._badWordList.getListItemAt(index);
        if (item == null) {
          if (this._badWords[index] == null) break;
          item = this.getListEntry(index);
          this._badWordList.addListItem(item);
        }
        if (this._badWords[index] != null) {
          item.color = this.getBgColor(index, false);
          this.refreshEntryDetails(item, this._badWords[index]);
          item.visible = true;
          item.height = 20;
        } else {
          item.height = 0;
          item.visible = false;
        }
      }
      this._badWordList.autoArrangeItems = true;
      this._badWordList.invalidate();
    }
  }
  refreshEntryDetails(entry, word) {
    entry.findChildByName("text").caption = word;
  }
  onCloseButtonClick = __name((event) => {
    this.disposeWindow();
  }, "onCloseButtonClick");
  onAddWordClick = __name((event) => {
    if (this._toolbar == null || this._addWordInput == null) return;
    let text = this._addWordInput.text;
    if (text.length > 0 && !this._badWords.includes(text)) {
      this._toolbar.connection?.send(new AddToCustomFilterMessageComposer(text));
      this._addWordInput.text = "";
      this._selectedRow = -1;
    }
  }, "onAddWordClick");
  onRemoveWordClick = __name((event) => {
    if (this._toolbar == null || this._badWordList == null || this._selectedRow < 0) return;
    let caption = this._badWordList.getListItemAt(this._selectedRow)?.findChildByName("text")?.caption ?? "";
    if (caption.length !== 0) {
      this._selectedRow = -1;
      this._toolbar.connection?.send(new RemoveFromCustomFilterMessageComposer(caption));
    }
  }, "onRemoveWordClick");
  refreshColorsAfterClick(itemListWindow) {
    for (let i = 0; i < this._badWords.length; i++) {
      let item = itemListWindow.getListItemAt(i);
      if (item != null) {
        item.color = this.getBgColor(i, false);
      }
    }
  }
  getListEntry(index) {
    if (this._toolbar == null) throw new Error("Toolbar is not available.");
    let wordFilterItemXml = this._toolbar.assets.getAssetByName("custom_word_filter_item_xml");
    let entry = this._toolbar.windowManager.buildFromXML(wordFilterItemXml?.content);
    if (entry == null) throw new Error(`Failed to construct custom word filter item ${index}.`);
    let backgroundRegion = entry.findChildByName("bg_region");
    backgroundRegion?.addEventListener(WindowMouseEvent.CLICK, this.onBgMouseClick);
    backgroundRegion?.addEventListener(WindowMouseEvent.OVER, this.onBgMouseOver);
    backgroundRegion?.addEventListener(WindowMouseEvent.OUT, this.onBgMouseOut);
    entry.id = index;
    return entry;
  }
  getBgColor(index, hovered) {
    return index === this._selectedRow ? 4288329945 : hovered ? 4290173439 : index % 2 !== 0 ? 4294967295 : 4293519841;
  }
  onBgMouseClick = __name((event) => {
    let parent = event.target?.parent;
    let wordlist = event.target?.findParentByName("wordlist");
    this._selectedRow = parent?.id ?? -1;
    if (wordlist != null) {
      this.refreshColorsAfterClick(wordlist);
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
  addMessageEvent(messageEvent) {
    if (this._toolbar != null) {
      this._messageEvents.push(this._toolbar.communicationManager.addHabboConnectionMessageEvent(messageEvent));
    }
  }
  removeMessageEvents() {
    if (this._toolbar != null) {
      for (let messageEvent of this._messageEvents) {
        this._toolbar.communicationManager.removeHabboConnectionMessageEvent(messageEvent);
        messageEvent.dispose();
      }
      this._messageEvents = [];
    }
  }
};
