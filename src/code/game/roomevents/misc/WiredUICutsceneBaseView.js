var WiredUICutsceneBaseView = class WiredUICutsceneBaseView {
  constructor(roomEvents) {
    this._roomEvents = roomEvents;
  }
  static {
    __name(this, "WiredUICutsceneBaseView");
  }
  static _rdd8029f8ce6eb2 = 5;
  static PAGE_SIZE = 4;
  _window;
  _rows = [];
  _r25b7c113cd73b1;
  _nextPage;
  _disposed = false;
  get window() {
    return this._window;
  }
  get disposed() {
    return this._disposed;
  }
  get options() {
    return this._window.findChildByName("options");
  }
  get pagination() {
    return this._window.findChildByName("pagination");
  }
  get previousPageButton() {
    return this.pagination.findChildByName("previous_page");
  }
  initialize(onOptionClick, onPageClick) {
    if (this._window) return;
    this._window = this._roomEvents.getXmlWindow("wired_ui_cutscene");
    this._window.visible = false;
    this._window.interactiveCursorDisabled = true;
    let optionTemplate = this._window.removeChild(this._window.findChildByName("option_template"));
    this.options.spacing = 6;
    for (let i = 0; i < WiredUICutsceneBaseView._rdd8029f8ce6eb2; i++) {
      let wiredUIChoiceButton = new WiredUIChoiceButton(optionTemplate.clone(), onOptionClick);
      this.options.addListItem(wiredUIChoiceButton.window);
      this._rows.push(wiredUIChoiceButton);
    }
    optionTemplate.dispose();
    this._r25b7c113cd73b1 = new WiredUIChoiceButton(this.previousPageButton, onPageClick);
    this._nextPage = new WiredUIChoiceButton(this.pagination.findChildByName("next_page"), onPageClick);
    this._window.center();
  }
  render(data, width, maxHeight, page) {
    let childByName = this._window.findChildByName("title");
    let options = this.options;
    let pagination = this.pagination;
    this._window.width = width;
    childByName.width = width - 48;
    childByName.text = data.title || "${wired.ui.cutscene.default_title}";
    childByName.height = Math.ceil(childByName.textHeight) + 6;
    options.y = childByName.bottom + 18;
    options.width = width - 32;
    pagination.visible = data.options.length > WiredUICutsceneBaseView._rdd8029f8ce6eb2;
    let paginationHeight = pagination.visible ? pagination.height + options.spacing : 0;
    let maxOptionsHeight = Math.max(WiredUIChoiceButton.MIN_HEIGHT, maxHeight - options.y - paginationHeight - 18);
    let firstIndex = page * WiredUICutsceneBaseView.PAGE_SIZE;
    let visibleCount = pagination.visible
      ? Math.min(WiredUICutsceneBaseView.PAGE_SIZE, data.options.length - firstIndex)
      : data.options.length;
    let contentHeight = this._rbde43dce909ae4(data, options.width, firstIndex, visibleCount);
    if (contentHeight > maxOptionsHeight) {
      contentHeight = this._rbde43dce909ae4(data, options.width - 12, firstIndex, visibleCount);
    }
    if (pagination.visible && visibleCount < WiredUICutsceneBaseView.PAGE_SIZE) {
      let u = this._rows[visibleCount];
      u.render(" ", "", options.width);
      contentHeight += (WiredUICutsceneBaseView.PAGE_SIZE - visibleCount) * (u.window.height + options.spacing);
    }
    options.height = Math.min(maxOptionsHeight, contentHeight);
    this._window.height = options.bottom + paginationHeight + 18;
    this._window.findChildByName("divider").y = options.y - 10;
    if (pagination.visible) {
      pagination.width = options.width;
      pagination.y = options.bottom + options.spacing;
      let u = Math.ceil(data.options.length / WiredUICutsceneBaseView.PAGE_SIZE);
      let childByName = pagination.findChildByName("page_number");
      childByName.text = page + 1 + " / " + u;
      let buttonWidth = Math.min(132, Math.max(0, Math.trunc((pagination.width - childByName.width) / 2)));
      this._r25b7c113cd73b1.window.width = buttonWidth;
      this._nextPage.window.width = buttonWidth;
      this._nextPage.window.x = pagination.width - buttonWidth;
      this._r25b7c113cd73b1.disabled = page === 0;
      this._nextPage.disabled = page >= u - 1;
    }
  }
  _rbde43dce909ae4(data, width, firstIndex, visibleCount) {
    let totalHeight = 0;
    for (let [rowIndex, row] of this._rows.entries()) {
      row.window.visible = rowIndex < visibleCount;
      if (!row.window.visible) continue;
      let optionIndex = firstIndex + rowIndex;
      row.render(data.options[optionIndex].text, data.optionInputName(optionIndex), width);
      totalHeight += row.window.height + (rowIndex === 0 ? 0 : this.options.spacing);
    }
    return totalHeight;
  }
  _r962e0a7a762507() {
    this.options.scrollV = 0;
  }
  dispose() {
    if (!this._disposed) {
      for (let row of this._rows) row.dispose();
      this._rows.length = 0;
      if (this._window) {
        this._r25b7c113cd73b1.dispose();
        this._nextPage.dispose();
        this._window.dispose();
      }
      this._disposed = true;
    }
  }
};
