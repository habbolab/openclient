var ChatStyleSelector = class ChatStyleSelector {
  constructor(chatInputView, container) {
    this._chatInputView = chatInputView;
    this._container = container;
    this._gridView = new ChatStyleGridView(this);
    this._chatStyleItemTemplate = this.buildTemplateWindow("chatinput_chatstyle_template_xml");
    this._fontSizeItemTemplate = this.buildTemplateWindow("chatinput_chatfontsize_template_xml");
    if (this._container != null) {
      this._container.procedure = this.windowProcBound;
    }
    let chatStyleMenuContainer = this._chatInputView.chatStyleMenuContainer;
    let window = this._gridView.window;
    if (chatStyleMenuContainer != null && window != null) {
      chatStyleMenuContainer.addChild(window);
      window.x = 0;
      window.y = 0;
      chatStyleMenuContainer.visible = false;
    }
    this.createFontSizeOptions();
  }
  static {
    __name(this, "ChatStyleSelector");
  }
  static GRID_ITEM_SPACING = 1;
  static MAX_GRID_COLUMNS = 6;
  static MIN_GRID_COLUMNS = 4;
  static MIN_FONT_SIZE_MODE = 0;
  static MAX_FONT_SIZE_MODE = 4;
  static FONT_SIZE_LABELS = ["S", "M", "L", "XL", "XXL"];
  static _selected = null;
  static _selectedStyleChanged = false;
  static _selectedFontSizeMode = ChatStyleSelector.MIN_FONT_SIZE_MODE;
  _gridView;
  _entries = [];
  _chatStyleItemTemplate;
  _fontSizeItemTemplate;
  _previewSprite = null;
  _previewMask = null;
  windowProcBound = __name((e, t) => {
    this.windowProc(e, t);
  }, "windowProcBound");
  gridItemWindowProcBound = __name((e, t) => {
    this.gridItemWindowProc(e, t);
  }, "gridItemWindowProcBound");
  fontSizeItemWindowProcBound = __name((e, t) => {
    this.fontSizeItemWindowProc(e, t);
  }, "fontSizeItemWindowProcBound");
  dispose() {
    this._entries = [];
    if (this._container != null) {
      this._container.procedure = null;
    }
    this._gridView?.dispose();
    this._gridView = null;
    this._container = null;
    if (this._previewMask?.parent != null) {
      this._previewMask.parent.removeChild(this._previewMask);
    }
    this._previewSprite?.dispose?.();
    this._previewSprite = null;
    this._previewMask = null;
    this._chatStyleItemTemplate = null;
    this._fontSizeItemTemplate = null;
  }
  get disposed() {
    return this._gridView == null;
  }
  get chatInputView() {
    return this._chatInputView;
  }
  get visible() {
    return this._chatInputView.chatStyleMenuContainer?.visible ?? false;
  }
  hide() {
    let chatStyleMenuContainer = this._chatInputView.chatStyleMenuContainer;
    if (chatStyleMenuContainer != null) {
      chatStyleMenuContainer.visible = false;
    }
    if (this._gridView?.window != null) {
      this._gridView.window.visible = false;
    }
  }
  containsWindow(windowModel) {
    return (
      ChatStyleSelector.isWindowInTree(windowModel, this._container) ||
      ChatStyleSelector.isWindowInTree(windowModel, this._chatInputView.chatStyleMenuContainer) ||
      ChatStyleSelector.isWindowInTree(windowModel, this._gridView?.window ?? null)
    );
  }
  addItem(e, bitmapData) {
    let grid = this._gridView?.grid;
    if (grid == null) return;
    this._entries.push(new ChatStyleGridEntry(e, bitmapData));
    let gridItemWindowWrapper = this.getGridItemWindowWrapper(bitmapData);
    if (gridItemWindowWrapper == null) return;
    grid.addGridItem(gridItemWindowWrapper);
    let childByName = gridItemWindowWrapper.findChildByName("background_color");
    if (childByName != null) {
      childByName.visible = false;
    }
  }
  clear() {
    this._entries = [];
    this._gridView?.grid?.removeGridItems();
  }
  static get changedStyleId() {
    return this._selectedStyleChanged ? (this._selected?.id ?? null) : null;
  }
  get selectedStyleId() {
    return ChatStyleSelector._selectedStyleChanged && this.selected != null
      ? ((ChatStyleSelector._selectedStyleChanged = false), this.selected.id)
      : -1;
  }
  get selectedStyleBitmap() {
    return this.selected?.bitmap ?? null;
  }
  initSelection() {
    if (this._entries.length === 0) {
      ChatStyleSelector._selectedStyleChanged = false;
      return;
    }
    this.selected = this.selected;
    ChatStyleSelector._selectedStyleChanged = false;
  }
  initFontSizeSelection(e) {
    ChatStyleSelector._selectedFontSizeMode = this.clampFontSize(e);
    this.updateFontSizeSelectionHighlight();
  }
  set gridColumns(e) {
    let grid = this._gridView?.grid;
    if (grid == null || this._chatStyleItemTemplate == null) return;
    let r =
      (e - 1) * (this._chatStyleItemTemplate.width + ChatStyleSelector.GRID_ITEM_SPACING) +
      this._chatStyleItemTemplate.width;
    grid.width = e > 1 ? r : this._chatStyleItemTemplate.width + 16;
  }
  set selected(chatStyleGridEntry) {
    if (chatStyleGridEntry == null) return;
    ChatStyleSelector._selected = chatStyleGridEntry;
    ChatStyleSelector._selectedStyleChanged = true;
    let style = this._chatInputView.widget.handler.container?.freeFlowChat?.chatStyleLibrary?.getStyle(
      chatStyleGridEntry.id,
    );
    let childByName = this._chatInputView.window?.findChildByName("chat_bg_preview");
    if (style == null || childByName == null) return;
    let overlap = style.overlap ?? void 0;
    let newBackgroundSprite = style.getNewBackgroundSprite(16777215);
    newBackgroundSprite.width = childByName.width + (overlap?.width ?? 0);
    newBackgroundSprite.height = childByName.height + (overlap?.y ?? 0) + (overlap?.height ?? 0);
    newBackgroundSprite.y -= overlap?.y ?? 0;
    if (this._previewMask == null) {
      this._previewMask = new Shape();
    } else {
      this._previewMask.graphics.clear();
    }
    this._previewMask.graphics.beginFill(16711680);
    this._previewMask.graphics.drawRect(0, 0, newBackgroundSprite.width - 28, newBackgroundSprite.height);
    childByName.setDisplayObject(newBackgroundSprite);
    this._previewSprite?.dispose?.();
    this._previewSprite = newBackgroundSprite;
    if (newBackgroundSprite.parent != null) {
      newBackgroundSprite.parent.addChild(this._previewMask);
      this._previewMask.x = newBackgroundSprite.x + 28;
      this._previewMask.y = newBackgroundSprite.y;
      newBackgroundSprite.mask = this._previewMask;
    }
    this._chatInputView.setInputFieldColor(style.textFormat.color ?? 0);
  }
  get selected() {
    if (ChatStyleSelector._selected == null && this._entries.length > 0) {
      ChatStyleSelector._selected = this._entries[this._entries.length - 1] ?? null;
    }
    return ChatStyleSelector._selected;
  }
  getGridItemWindowWrapper(bitmapData) {
    let t = this._chatStyleItemTemplate?.clone();
    if (t == null) return null;
    let childByName = t.findChildByName("bubble_preview");
    if (childByName != null) {
      childByName.bitmap = bitmapData;
      childByName.center();
    }
    t.procedure = this.gridItemWindowProcBound;
    return t;
  }
  createFontSizeOptions() {
    let fontSizeList = this._gridView?.fontSizeList;
    if (!(fontSizeList == null || this._fontSizeItemTemplate == null)) {
      for (let i = 0; i < ChatStyleSelector.FONT_SIZE_LABELS.length; i++) {
        let fontSizeItemWindowWrapper = this.getFontSizeItemWindowWrapper(ChatStyleSelector.FONT_SIZE_LABELS[i], i);
        if (fontSizeItemWindowWrapper != null) {
          fontSizeList.addListItem(fontSizeItemWindowWrapper);
        }
      }
      this.updateFontSizeSelectionHighlight();
    }
  }
  getFontSizeItemWindowWrapper(e, t) {
    let r = this._fontSizeItemTemplate?.clone();
    if (r == null) return null;
    r.id = t;
    let childByName = r.findChildByName("label");
    if (childByName != null) {
      childByName.caption = e;
    }
    r.procedure = this.fontSizeItemWindowProcBound;
    return r;
  }
  alignMenuToSelector() {
    if (this._gridView?.window?.visible === true && this._container != null) {
      this._gridView.alignToSelector(this._container);
    }
  }
  buildTemplateWindow(e) {
    let content = this._chatInputView.widget.assets?.getAssetByName(e)?.content;
    return content == null ? null : (this._chatInputView.widget.windowManager?.buildFromXML(content) ?? null);
  }
  windowProc(windowEvent, windowModel) {
    if (windowEvent.type === WindowMouseEvent.CLICK_AWAY) {
      this.hideIfClickAway(windowEvent.related);
      return;
    }
    if (windowEvent.type !== WindowMouseEvent.CLICK) return;
    ChatStyleSelector._selectedFontSizeMode = this.clampFontSize(
      this._chatInputView.widget.handler.container?.freeFlowChat?.chatFontSizeMode ?? 0,
    );
    this.updateFontSizeSelectionHighlight();
    let chatStyleMenuContainer = this._chatInputView.chatStyleMenuContainer;
    if (chatStyleMenuContainer == null || this._gridView?.window == null) return;
    let a = !chatStyleMenuContainer.visible;
    chatStyleMenuContainer.visible = a;
    this._gridView.window.visible = a;
    if (a) {
      this._chatInputView.hideHabbiconSelector();
    }
    this.alignMenuToSelector();
  }
  gridItemWindowProc(windowEvent, windowModel) {
    if (windowEvent.type === WindowMouseEvent.CLICK_AWAY) {
      this.hideIfClickAway(windowEvent.related);
      return;
    }
    let grid = this._gridView?.grid;
    if (grid != null) {
      if (windowEvent.type === WindowMouseEvent.CLICK) {
        let gridItemIndex = grid.getGridItemIndex(windowModel);
        this.showBackgroundOnlyForItem(windowModel);
        this.selected = this._entries[gridItemIndex] ?? null;
      }
      if (windowEvent.type === WindowMouseEvent.OVER) {
        let childByName = windowModel.findChildByName("background_color");
        if (childByName != null) {
          childByName.color = 4291875024;
        }
      }
      if (windowEvent.type === WindowMouseEvent.OUT) {
        let childByName = windowModel.findChildByName("background_color");
        if (childByName != null) {
          childByName.color = 4294967295;
        }
      }
    }
  }
  fontSizeItemWindowProc(windowEvent, windowModel) {
    if (windowEvent.type === WindowMouseEvent.CLICK_AWAY) {
      this.hideIfClickAway(windowEvent.related);
      return;
    }
    let r = this.resolveFontSizeItem(windowModel);
    if (r != null) {
      if (windowEvent.type === WindowMouseEvent.CLICK) {
        ChatStyleSelector._selectedFontSizeMode = this.clampFontSize(r.id);
        let freeFlowChat = this._chatInputView.widget.handler.container?.freeFlowChat;
        if (freeFlowChat != null) {
          freeFlowChat.chatFontSizeMode = ChatStyleSelector._selectedFontSizeMode;
        }
        this.updateFontSizeSelectionHighlight();
      }
      if (windowEvent.type === WindowMouseEvent.OVER) {
        let childByName = r.findChildByName("background_color");
        if (childByName != null) {
          childByName.color = 4291875024;
        }
      }
      if (windowEvent.type === WindowMouseEvent.OUT) {
        let childByName = r.findChildByName("background_color");
        if (childByName != null) {
          childByName.color = 4294967295;
        }
      }
    }
  }
  hideIfClickAway(windowModel) {
    if (this.visible && !this.containsWindow(windowModel)) {
      this.hide();
    }
  }
  static isWindowInTree(e, t) {
    for (; e != null;) {
      if (e === t) return true;
      e = e.parent;
    }
    return false;
  }
  showBackgroundOnlyForItem(windowModel) {
    let grid = this._gridView?.grid;
    if (grid == null) return;
    for (let i = 0; i < grid.numGridItems; i++) {
      let childByName = grid.getGridItemAt(i)?.findChildByName("background_color");
      if (childByName != null) {
        childByName.visible = false;
      }
    }
    let childByName = windowModel.findChildByName("background_color");
    if (childByName != null) {
      childByName.visible = true;
    }
  }
  updateFontSizeSelectionHighlight() {
    let fontSizeList = this._gridView?.fontSizeList;
    if (fontSizeList != null)
      for (let i = 0; i < fontSizeList.numListItems; i++) {
        let r = fontSizeList.getListItemAt(i);
        let a = r?.id === ChatStyleSelector._selectedFontSizeMode;
        let childByName = r?.findChildByName("background_color");
        let childByName2 = r?.findChildByName("label");
        if (childByName != null) {
          childByName.visible = a;
        }
        if (childByName2 != null) {
          childByName2.textColor = a ? 3355443 : 10066329;
        }
      }
  }
  resolveFontSizeItem(windowModel) {
    let fontSizeList = this._gridView?.fontSizeList;
    let r = windowModel;
    for (; r != null && r.parent != null && r.parent.parent !== fontSizeList;) r = r.parent;
    return r;
  }
  clampFontSize(e) {
    return e < ChatStyleSelector.MIN_FONT_SIZE_MODE
      ? ChatStyleSelector.MIN_FONT_SIZE_MODE
      : e > ChatStyleSelector.MAX_FONT_SIZE_MODE
        ? ChatStyleSelector.MAX_FONT_SIZE_MODE
        : Math.trunc(e);
  }
};
