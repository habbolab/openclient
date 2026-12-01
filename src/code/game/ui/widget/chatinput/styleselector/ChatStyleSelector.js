var ChatStyleSelector = class ChatStyleSelector {
  constructor(e, t) {
    this._chatInputView = e;
    this._container = t;
    this._gridView = new ChatStyleGridView(this);
    this._chatStyleItemTemplate = this.buildTemplateWindow("chatinput_chatstyle_template_xml");
    this._fontSizeItemTemplate = this.buildTemplateWindow("chatinput_chatfontsize_template_xml");
    if (this._container != null) {
      this._container.procedure = this.windowProcBound;
    }
    let r = this._chatInputView.chatStyleMenuContainer;
    let a = this._gridView.window;
    if (r != null && a != null) {
      r.addChild(a);
      a.x = 0;
      a.y = 0;
      r.visible = false;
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
    let e = this._chatInputView.chatStyleMenuContainer;
    if (e != null) {
      e.visible = false;
    }
    if (this._gridView?.window != null) {
      this._gridView.window.visible = false;
    }
  }
  containsWindow(e) {
    return (
      ChatStyleSelector.isWindowInTree(e, this._container) ||
      ChatStyleSelector.isWindowInTree(e, this._chatInputView.chatStyleMenuContainer) ||
      ChatStyleSelector.isWindowInTree(e, this._gridView?.window ?? null)
    );
  }
  addItem(e, t) {
    let r = this._gridView?.grid;
    if (r == null) return;
    this._entries.push(new ChatStyleGridEntry(e, t));
    let a = this.getGridItemWindowWrapper(t);
    if (a == null) return;
    r.addGridItem(a);
    let s = a.findChildByName("background_color");
    if (s != null) {
      s.visible = false;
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
    let t = this._gridView?.grid;
    if (t == null || this._chatStyleItemTemplate == null) return;
    let r =
      (e - 1) * (this._chatStyleItemTemplate.width + ChatStyleSelector.GRID_ITEM_SPACING) +
      this._chatStyleItemTemplate.width;
    t.width = e > 1 ? r : this._chatStyleItemTemplate.width + 16;
  }
  set selected(e) {
    if (e == null) return;
    ChatStyleSelector._selected = e;
    ChatStyleSelector._selectedStyleChanged = true;
    let t = this._chatInputView.widget.handler.container?.freeFlowChat?.chatStyleLibrary?.getStyle(e.id);
    let r = this._chatInputView.window?.findChildByName("chat_bg_preview");
    if (t == null || r == null) return;
    let a = t.overlap ?? void 0;
    let s = t.getNewBackgroundSprite(16777215);
    s.width = r.width + (a?.width ?? 0);
    s.height = r.height + (a?.y ?? 0) + (a?.height ?? 0);
    s.y -= a?.y ?? 0;
    if (this._previewMask == null) {
      this._previewMask = new Shape();
    } else {
      this._previewMask.graphics.clear();
    }
    this._previewMask.graphics.beginFill(16711680);
    this._previewMask.graphics.drawRect(0, 0, s.width - 28, s.height);
    r.setDisplayObject(s);
    this._previewSprite?.dispose?.();
    this._previewSprite = s;
    if (s.parent != null) {
      s.parent.addChild(this._previewMask);
      this._previewMask.x = s.x + 28;
      this._previewMask.y = s.y;
      s.mask = this._previewMask;
    }
    this._chatInputView.setInputFieldColor(t.textFormat.color ?? 0);
  }
  get selected() {
    if (ChatStyleSelector._selected == null && this._entries.length > 0) {
      ChatStyleSelector._selected = this._entries[this._entries.length - 1] ?? null;
    }
    return ChatStyleSelector._selected;
  }
  getGridItemWindowWrapper(e) {
    let t = this._chatStyleItemTemplate?.clone();
    if (t == null) return null;
    let r = t.findChildByName("bubble_preview");
    if (r != null) {
      r.bitmap = e;
      r.center();
    }
    t.procedure = this.gridItemWindowProcBound;
    return t;
  }
  createFontSizeOptions() {
    let e = this._gridView?.fontSizeList;
    if (!(e == null || this._fontSizeItemTemplate == null)) {
      for (let t = 0; t < ChatStyleSelector.FONT_SIZE_LABELS.length; t++) {
        let r = this.getFontSizeItemWindowWrapper(ChatStyleSelector.FONT_SIZE_LABELS[t], t);
        if (r != null) {
          e.addListItem(r);
        }
      }
      this.updateFontSizeSelectionHighlight();
    }
  }
  getFontSizeItemWindowWrapper(e, t) {
    let r = this._fontSizeItemTemplate?.clone();
    if (r == null) return null;
    r.id = t;
    let a = r.findChildByName("label");
    if (a != null) {
      a.caption = e;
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
    let t = this._chatInputView.widget.assets?.getAssetByName(e)?.content;
    return t == null ? null : (this._chatInputView.widget.windowManager?.buildFromXML(t) ?? null);
  }
  windowProc(e, t) {
    if (e.type === WindowMouseEvent.CLICK_AWAY) {
      this.hideIfClickAway(e.related);
      return;
    }
    if (e.type !== WindowMouseEvent.CLICK) return;
    ChatStyleSelector._selectedFontSizeMode = this.clampFontSize(
      this._chatInputView.widget.handler.container?.freeFlowChat?.chatFontSizeMode ?? 0,
    );
    this.updateFontSizeSelectionHighlight();
    let r = this._chatInputView.chatStyleMenuContainer;
    if (r == null || this._gridView?.window == null) return;
    let a = !r.visible;
    r.visible = a;
    this._gridView.window.visible = a;
    if (a) {
      this._chatInputView.hideHabbiconSelector();
    }
    this.alignMenuToSelector();
  }
  gridItemWindowProc(e, t) {
    if (e.type === WindowMouseEvent.CLICK_AWAY) {
      this.hideIfClickAway(e.related);
      return;
    }
    let r = this._gridView?.grid;
    if (r != null) {
      if (e.type === WindowMouseEvent.CLICK) {
        let a = r.getGridItemIndex(t);
        this.showBackgroundOnlyForItem(t);
        this.selected = this._entries[a] ?? null;
      }
      if (e.type === WindowMouseEvent.OVER) {
        let a = t.findChildByName("background_color");
        if (a != null) {
          a.color = 4291875024;
        }
      }
      if (e.type === WindowMouseEvent.OUT) {
        let a = t.findChildByName("background_color");
        if (a != null) {
          a.color = 4294967295;
        }
      }
    }
  }
  fontSizeItemWindowProc(e, t) {
    if (e.type === WindowMouseEvent.CLICK_AWAY) {
      this.hideIfClickAway(e.related);
      return;
    }
    let r = this.resolveFontSizeItem(t);
    if (r != null) {
      if (e.type === WindowMouseEvent.CLICK) {
        ChatStyleSelector._selectedFontSizeMode = this.clampFontSize(r.id);
        let a = this._chatInputView.widget.handler.container?.freeFlowChat;
        if (a != null) {
          a.chatFontSizeMode = ChatStyleSelector._selectedFontSizeMode;
        }
        this.updateFontSizeSelectionHighlight();
      }
      if (e.type === WindowMouseEvent.OVER) {
        let a = r.findChildByName("background_color");
        if (a != null) {
          a.color = 4291875024;
        }
      }
      if (e.type === WindowMouseEvent.OUT) {
        let a = r.findChildByName("background_color");
        if (a != null) {
          a.color = 4294967295;
        }
      }
    }
  }
  hideIfClickAway(e) {
    if (this.visible && !this.containsWindow(e)) {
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
  showBackgroundOnlyForItem(e) {
    let t = this._gridView?.grid;
    if (t == null) return;
    for (let a = 0; a < t.numGridItems; a++) {
      let s = t.getGridItemAt(a)?.findChildByName("background_color");
      if (s != null) {
        s.visible = false;
      }
    }
    let r = e.findChildByName("background_color");
    if (r != null) {
      r.visible = true;
    }
  }
  updateFontSizeSelectionHighlight() {
    let e = this._gridView?.fontSizeList;
    if (e != null)
      for (let t = 0; t < e.numListItems; t++) {
        let r = e.getListItemAt(t);
        let a = r?.id === ChatStyleSelector._selectedFontSizeMode;
        let s = r?.findChildByName("background_color");
        let o = r?.findChildByName("label");
        if (s != null) {
          s.visible = a;
        }
        if (o != null) {
          o.textColor = a ? 3355443 : 10066329;
        }
      }
  }
  resolveFontSizeItem(e) {
    let t = this._gridView?.fontSizeList;
    let r = e;
    for (; r != null && r.parent != null && r.parent.parent !== t;) r = r.parent;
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
