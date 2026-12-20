var TableCellView = class TableCellView {
  constructor(tableView, rowView, columnId, cell) {
    this._tableView = tableView;
    this._rowView = rowView;
    this._columnId = columnId;
    this._cell = cell;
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
  reuse(cell) {
    this._cell = cell;
    this.initializeView();
  }
  update(cell) {
    this._cell = cell;
    let inputElement = this.getInputElement(false);
    if (inputElement != null && inputElement.visible) {
      this.updateContents();
    } else {
      this.initializeView();
      if (cell.highlightOnChange) {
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
  turnInvisible(windowModel) {
    if (windowModel != null) {
      windowModel.visible = false;
    }
  }
  onLinkClick = __name((event) => {
    this._cell?.linkClickCallback?.();
  }, "onLinkClick");
  onExtraButtonClick = __name((event) => {
    this._cell?.extraBtnCallback?.();
  }, "onExtraButtonClick");
  initializeView() {
    if (this._cell != null) {
      this.setAllInvisible();
      if (this._cell.type === TableCell.TYPE_LINK) {
        let linkRegion = this.getLinkRegion(true);
        if (linkRegion != null) {
          linkRegion.visible = true;
        }
      } else if (this._cell.type === TableCell.TYPE_TEXT) {
        let textElement = this.getTextElement(true);
        if (textElement != null) {
          textElement.visible = true;
        }
      }
      this.updateContents();
    }
  }
  updateContents() {
    if (this._cell == null) return;
    let textElement = null;
    if (this._cell.type === TableCell.TYPE_LINK) {
      let linkElement = this.getLinkElement(true);
      if (linkElement != null) {
        linkElement.text = String(this._cell.contents ?? "");
      }
    } else if (this._cell.type === TableCell.TYPE_TEXT) {
      textElement = this.getTextElement(true);
      if (textElement != null) {
        textElement.textColor = this._cell.textColor;
        textElement.autoSize = this.column?.alignment ?? textElement.autoSize;
        textElement.text = String(this._cell.contents ?? "");
      }
    }
    let tooltip = "";
    if (this._cell.tooltipText != null) {
      tooltip = this._cell.tooltipText;
    } else {
      if (this._cell.type === TableCell.TYPE_TEXT && textElement != null && textElement.isOverflown) {
        tooltip = String(this._cell.contents ?? "");
      }
    }
    this._container.toolTipCaption = tooltip;
    let extraButtonRegion = this.getExtraButtonRegion(false);
    if (this._cell.extraBtn != null) {
      let extraButtonRegion = this.getExtraButtonRegion(true);
      let extraButton = this.getExtraButton(true);
      if (extraButtonRegion != null && extraButton != null) {
        extraButtonRegion.visible = true;
        extraButton.assetUri = this._cell.extraBtn;
        extraButtonRegion.interactiveCursorDisabled = this._cell.extraBtnCallback == null;
      }
    } else if (extraButtonRegion != null) {
      extraButtonRegion.visible = false;
    }
  }
  get column() {
    return this._tableView?.getColumnById(this._columnId ?? "") ?? null;
  }
  onInputEdit = __name((event) => {
    let keyboardEvent = event;
    let inputElement = this.getInputElement(false);
    if (!(inputElement == null || this._cell == null || this._columnId == null)) {
      if (keyboardEvent.keyCode === 13 && this._cell.isEditable) {
        this._tableView?.onEnterNewCellValue(inputElement.text, this._rowView?.object ?? null, this._columnId);
        this.initializeView();
      } else {
        if (keyboardEvent.keyCode === 27) {
          this.initializeView();
        }
      }
    }
  }, "onInputEdit");
  onInputFocusOut = __name((event) => {
    this.initializeView();
  }, "onInputFocusOut");
  onDoubleClick = __name((event) => {
    if (this._cell == null || (!this._cell.isInspectable && !this._cell.isEditable)) return;
    this.setAllInvisible();
    let inputElement = this.getInputElement(true);
    if (inputElement != null) {
      inputElement.visible = true;
      inputElement.text = this._cell.textFieldValue ?? "";
      inputElement.editable = this._cell.isEditable;
      inputElement.focus();
    }
  }, "onDoubleClick");
  getTextElement(create) {
    let textElement = this._container.findChildByName("element_text");
    if (textElement == null && create) {
      textElement = this.template.createElementText(this._container);
    }
    return textElement;
  }
  getInputElement(create) {
    let inputElement = this._container.findChildByName("element_input");
    if (inputElement == null && create) {
      inputElement = this.template.createElementInput(this._container);
      inputElement.addEventListener(WindowKeyboardEvent.WINDOW_EVENT_KEY_DOWN, this.onInputEdit);
      inputElement.addEventListener(WindowKeyboardEvent.WINDOW_EVENT_KEY_UP, this.onInputEdit);
      inputElement.addEventListener(WindowEvent.WINDOW_EVENT_UNFOCUS, this.onInputFocusOut);
      inputElement.addEventListener(WindowMouseEvent.CLICK_AWAY, this._rowView?.onClickAway);
    }
    return inputElement;
  }
  getLinkRegion(create) {
    let linkRegion = this._container.findChildByName("link_container");
    if (linkRegion == null && create) {
      linkRegion = this.template.createLinkContainer(this._container);
      linkRegion.addEventListener(WindowMouseEvent.DOWN, this._rowView?.onDown);
      linkRegion.addEventListener(WindowMouseEvent.OVER, this._rowView?.onHoverOver);
      linkRegion.addEventListener(WindowMouseEvent.MOVE, this._rowView?.onHoverOver);
      linkRegion.addEventListener(WindowMouseEvent.OUT, this._rowView?.onHoverOut);
      linkRegion.addEventListener(WindowMouseEvent.CLICK_AWAY, this._rowView?.onClickAway);
      linkRegion.addEventListener(WindowMouseEvent.CLICK, this.onLinkClick);
      linkRegion.mouseThreshold = 0;
    }
    return linkRegion;
  }
  getLinkElement(create) {
    return this.getLinkRegion(create)?.findChildByName("element_link");
  }
  getHighlightBorder(create) {
    let highlightBorder = this._container.findChildByName("highlight_border");
    if (highlightBorder == null && create) {
      highlightBorder = this.template.createHighlightBorder(this._container);
    }
    return highlightBorder;
  }
  getExtraButtonRegion(create) {
    let extraButtonRegion = this._container.findChildByName("extra_button");
    if (extraButtonRegion == null && create) {
      extraButtonRegion = this.template.createExtraButton(this._container);
      extraButtonRegion.addEventListener(WindowMouseEvent.CLICK, this.onExtraButtonClick);
      extraButtonRegion.addEventListener(WindowMouseEvent.OVER, this._rowView?.onHoverOver);
      extraButtonRegion.addEventListener(WindowMouseEvent.MOVE, this._rowView?.onHoverOver);
      extraButtonRegion.addEventListener(WindowMouseEvent.OUT, this._rowView?.onHoverOut);
    }
    return extraButtonRegion;
  }
  getExtraButton(create) {
    return this.getExtraButtonRegion(create)?.findChildByName("extra_button_bitmap");
  }
  get template() {
    return this._tableView.cellTemplate;
  }
  static easeInOutCubic(currentCount, start, change, total) {
    let progress = currentCount / total;
    let eased = -(progress * 1.75 - 0.7) * (progress * 1.75 - 0.7) + 1;
    return start + change * eased;
  }
  highlight() {
    if (this._transitionTimer != null && this._transitionTimer.running) return;
    let highlightBorder = this.getHighlightBorder(true);
    if (highlightBorder == null) return;
    let duration = 500;
    let frameDelay = 1e3 / 60;
    let frameCount = duration / frameDelay;
    let startBlend = 0;
    let endBlend = 0.35;
    highlightBorder.visible = true;
    highlightBorder.blend = 0;
    if (this._transitionTimer == null) {
      this._transitionTimer = new Timer(frameDelay, frameCount);
      this._transitionTimer.addEventListener(TimerEvent.TIMER, () => {
        if (this._transitionTimer != null) {
          highlightBorder.blend = TableCellView.easeInOutCubic(
            this._transitionTimer.currentCount,
            startBlend,
            endBlend - startBlend,
            frameCount,
          );
        }
      });
      this._transitionTimer.addEventListener(TimerEvent.TIMER_COMPLETE, () => {
        highlightBorder.visible = false;
      });
    } else {
      this._transitionTimer.reset();
    }
    this._transitionTimer.start();
  }
};
