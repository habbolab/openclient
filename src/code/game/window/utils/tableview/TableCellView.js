var TableCellView = class TableCellView {
  constructor(e, t, r, a) {
    this._tableView = e;
    this._rowView = t;
    this._columnId = r;
    this._cell = a;
    this._container = this.template.clone();
    this.updateWidth();
    this.initializeView();
    this._container.addEventListener(WindowMouseEvent.DOUBLE_CLICK, this.onDoubleClick);
    this._container.addEventListener(WindowMouseEvent.DOWN, this._rowView?.onDown);
    this._container.addEventListener(WindowMouseEvent.OVER, this._rowView?.onHoverOver);
    this._container.addEventListener(WindowMouseEvent.MOVE, this._rowView?.onHoverOver);
    this._container.addEventListener(WindowMouseEvent.OUT, this._rowView?.onHoverOut);
    this._container.addEventListener(WindowMouseEvent.CLICK_AWAY, this._rowView?.onClickAway);
    this._container.mouseThreshold = 0;
  }
  static {
    __name(this, "TableCellView");
  }
  _disposed = false;
  _container;
  _transitionTimer = null;
  reuse(e) {
    this._cell = e;
    this.initializeView();
  }
  update(e) {
    this._cell = e;
    let t = this.getInputElement(false);
    if (t != null && t.visible) {
      this.updateContents();
    } else {
      this.initializeView();
      if (e.highlightOnChange) {
        this.highlight();
      }
    }
  }
  updateWidth() {
    if (!(this._tableView == null || this._columnId == null)) {
      this._container.width = this._tableView.getCellWidth(this._columnId);
    }
  }
  get container() {
    return this._container;
  }
  recycle() {
    this._cell = null;
  }
  dispose() {
    if (!this._disposed) {
      this._transitionTimer?.stop();
      this._transitionTimer = null;
      this._container.dispose();
      this._columnId = null;
      this._tableView = null;
      this._rowView = null;
      this._cell = null;
      this._disposed = true;
    }
  }
  get disposed() {
    return this._disposed;
  }
  setAllInvisible() {
    this.turnInvisible(this.getTextElement(false));
    this.turnInvisible(this.getInputElement(false));
    this.turnInvisible(this.getLinkRegion(false));
    this.turnInvisible(this.getExtraButtonRegion(false));
  }
  turnInvisible(e) {
    if (e != null) {
      e.visible = false;
    }
  }
  onLinkClick = __name((e) => {
    this._cell?.linkClickCallback?.();
  }, "onLinkClick");
  onExtraButtonClick = __name((e) => {
    this._cell?.extraBtnCallback?.();
  }, "onExtraButtonClick");
  initializeView() {
    if (this._cell != null) {
      this.setAllInvisible();
      if (this._cell.type === TableCell.TYPE_LINK) {
        let e = this.getLinkRegion(true);
        if (e != null) {
          e.visible = true;
        }
      } else if (this._cell.type === TableCell.TYPE_TEXT) {
        let e = this.getTextElement(true);
        if (e != null) {
          e.visible = true;
        }
      }
      this.updateContents();
    }
  }
  updateContents() {
    if (this._cell == null) return;
    let e = null;
    if (this._cell.type === TableCell.TYPE_LINK) {
      let a = this.getLinkElement(true);
      if (a != null) {
        a.text = String(this._cell.contents ?? "");
      }
    } else if (this._cell.type === TableCell.TYPE_TEXT) {
      e = this.getTextElement(true);
      if (e != null) {
        e.textColor = this._cell.textColor;
        e.autoSize = this.column?.alignment ?? e.autoSize;
        e.text = String(this._cell.contents ?? "");
      }
    }
    let t = "";
    if (this._cell.tooltipText != null) {
      t = this._cell.tooltipText;
    } else {
      if (this._cell.type === TableCell.TYPE_TEXT && e != null && e.isOverflown) {
        t = String(this._cell.contents ?? "");
      }
    }
    this._container.toolTipCaption = t;
    let r = this.getExtraButtonRegion(false);
    if (this._cell.extraBtn != null) {
      let a = this.getExtraButtonRegion(true);
      let s = this.getExtraButton(true);
      if (a != null && s != null) {
        a.visible = true;
        s.assetUri = this._cell.extraBtn;
        a.interactiveCursorDisabled = this._cell.extraBtnCallback == null;
      }
    } else if (r != null) {
      r.visible = false;
    }
  }
  get column() {
    return this._tableView?.getColumnById(this._columnId ?? "") ?? null;
  }
  onInputEdit = __name((e) => {
    let t = e;
    let r = this.getInputElement(false);
    if (!(r == null || this._cell == null || this._columnId == null)) {
      if (t.keyCode === 13 && this._cell.isEditable) {
        this._tableView?.onEnterNewCellValue(r.text, this._rowView?.object ?? null, this._columnId);
        this.initializeView();
      } else {
        if (t.keyCode === 27) {
          this.initializeView();
        }
      }
    }
  }, "onInputEdit");
  onInputFocusOut = __name((e) => {
    this.initializeView();
  }, "onInputFocusOut");
  onDoubleClick = __name((e) => {
    if (this._cell == null || (!this._cell.isInspectable && !this._cell.isEditable)) return;
    this.setAllInvisible();
    let t = this.getInputElement(true);
    if (t != null) {
      t.visible = true;
      t.text = this._cell.textFieldValue ?? "";
      t.editable = this._cell.isEditable;
      t.focus();
    }
  }, "onDoubleClick");
  getTextElement(e) {
    let t = this._container.findChildByName("element_text");
    if (t == null && e) {
      t = this.template.createElementText(this._container);
    }
    return t;
  }
  getInputElement(e) {
    let t = this._container.findChildByName("element_input");
    if (t == null && e) {
      t = this.template.createElementInput(this._container);
      t.addEventListener(WindowKeyboardEvent.WINDOW_EVENT_KEY_DOWN, this.onInputEdit);
      t.addEventListener(WindowKeyboardEvent.WINDOW_EVENT_KEY_UP, this.onInputEdit);
      t.addEventListener(WindowEvent.WINDOW_EVENT_UNFOCUS, this.onInputFocusOut);
      t.addEventListener(WindowMouseEvent.CLICK_AWAY, this._rowView?.onClickAway);
    }
    return t;
  }
  getLinkRegion(e) {
    let t = this._container.findChildByName("link_container");
    if (t == null && e) {
      t = this.template.createLinkContainer(this._container);
      t.addEventListener(WindowMouseEvent.DOWN, this._rowView?.onDown);
      t.addEventListener(WindowMouseEvent.OVER, this._rowView?.onHoverOver);
      t.addEventListener(WindowMouseEvent.MOVE, this._rowView?.onHoverOver);
      t.addEventListener(WindowMouseEvent.OUT, this._rowView?.onHoverOut);
      t.addEventListener(WindowMouseEvent.CLICK_AWAY, this._rowView?.onClickAway);
      t.addEventListener(WindowMouseEvent.CLICK, this.onLinkClick);
      t.mouseThreshold = 0;
    }
    return t;
  }
  getLinkElement(e) {
    return this.getLinkRegion(e)?.findChildByName("element_link");
  }
  getHighlightBorder(e) {
    let t = this._container.findChildByName("highlight_border");
    if (t == null && e) {
      t = this.template.createHighlightBorder(this._container);
    }
    return t;
  }
  getExtraButtonRegion(e) {
    let t = this._container.findChildByName("extra_button");
    if (t == null && e) {
      t = this.template.createExtraButton(this._container);
      t.addEventListener(WindowMouseEvent.CLICK, this.onExtraButtonClick);
      t.addEventListener(WindowMouseEvent.OVER, this._rowView?.onHoverOver);
      t.addEventListener(WindowMouseEvent.MOVE, this._rowView?.onHoverOver);
      t.addEventListener(WindowMouseEvent.OUT, this._rowView?.onHoverOut);
    }
    return t;
  }
  getExtraButton(e) {
    return this.getExtraButtonRegion(e)?.findChildByName("extra_button_bitmap");
  }
  get template() {
    return this._tableView.cellTemplate;
  }
  static easeInOutCubic(e, t, r, a) {
    let s = e / a;
    let o = -(s * 1.75 - 0.7) * (s * 1.75 - 0.7) + 1;
    return t + r * o;
  }
  highlight() {
    if (this._transitionTimer != null && this._transitionTimer.running) return;
    let e = this.getHighlightBorder(true);
    if (e == null) return;
    let t = 500;
    let r = 1e3 / 60;
    let a = t / r;
    let s = 0;
    let o = 0.35;
    e.visible = true;
    e.blend = 0;
    if (this._transitionTimer == null) {
      this._transitionTimer = new Timer(r, a);
      this._transitionTimer.addEventListener(TimerEvent.TIMER, () => {
        if (this._transitionTimer != null) {
          e.blend = TableCellView.easeInOutCubic(this._transitionTimer.currentCount, s, o - s, a);
        }
      });
      this._transitionTimer.addEventListener(TimerEvent.TIMER_COMPLETE, () => {
        e.visible = false;
      });
    } else {
      this._transitionTimer.reset();
    }
    this._transitionTimer.start();
  }
};
