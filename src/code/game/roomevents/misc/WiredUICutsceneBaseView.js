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
  initialize(e, t) {
    if (this._window) return;
    this._window = this._roomEvents.getXmlWindow("wired_ui_cutscene");
    this._window.visible = false;
    this._window.interactiveCursorDisabled = true;
    let r = this._window.removeChild(this._window.findChildByName("option_template"));
    this.options.spacing = 6;
    for (let i = 0; i < WiredUICutsceneBaseView._rdd8029f8ce6eb2; i++) {
      let wiredUIChoiceButton = new WiredUIChoiceButton(r.clone(), e);
      this.options.addListItem(wiredUIChoiceButton.window);
      this._rows.push(wiredUIChoiceButton);
    }
    r.dispose();
    this._r25b7c113cd73b1 = new WiredUIChoiceButton(this.previousPageButton, t);
    this._nextPage = new WiredUIChoiceButton(this.pagination.findChildByName("next_page"), t);
    this._window.center();
  }
  render(e, t, r, a) {
    let childByName = this._window.findChildByName("title");
    let options = this.options;
    let pagination = this.pagination;
    this._window.width = t;
    childByName.width = t - 48;
    childByName.text = e.title || "${wired.ui.cutscene.default_title}";
    childByName.height = Math.ceil(childByName.textHeight) + 6;
    options.y = childByName.bottom + 18;
    options.width = t - 32;
    pagination.visible = e.options.length > WiredUICutsceneBaseView._rdd8029f8ce6eb2;
    let c = pagination.visible ? pagination.height + options.spacing : 0;
    let f = Math.max(WiredUIChoiceButton.MIN_HEIGHT, r - options.y - c - 18);
    let l = a * WiredUICutsceneBaseView.PAGE_SIZE;
    let b = pagination.visible ? Math.min(WiredUICutsceneBaseView.PAGE_SIZE, e.options.length - l) : e.options.length;
    let _ = this._rbde43dce909ae4(e, options.width, l, b);
    if (_ > f) {
      _ = this._rbde43dce909ae4(e, options.width - 12, l, b);
    }
    if (pagination.visible && b < WiredUICutsceneBaseView.PAGE_SIZE) {
      let u = this._rows[b];
      u.render(" ", "", options.width);
      _ += (WiredUICutsceneBaseView.PAGE_SIZE - b) * (u.window.height + options.spacing);
    }
    options.height = Math.min(f, _);
    this._window.height = options.bottom + c + 18;
    this._window.findChildByName("divider").y = options.y - 10;
    if (pagination.visible) {
      pagination.width = options.width;
      pagination.y = options.bottom + options.spacing;
      let u = Math.ceil(e.options.length / WiredUICutsceneBaseView.PAGE_SIZE);
      let childByName = pagination.findChildByName("page_number");
      childByName.text = a + 1 + " / " + u;
      let m = Math.min(132, Math.max(0, Math.trunc((pagination.width - childByName.width) / 2)));
      this._r25b7c113cd73b1.window.width = m;
      this._nextPage.window.width = m;
      this._nextPage.window.x = pagination.width - m;
      this._r25b7c113cd73b1.disabled = a === 0;
      this._nextPage.disabled = a >= u - 1;
    }
  }
  _rbde43dce909ae4(e, t, r, a) {
    let s = 0;
    for (let [o, d] of this._rows.entries()) {
      d.window.visible = o < a;
      if (!d.window.visible) continue;
      let c = r + o;
      d.render(e.options[c].text, e.optionInputName(c), t);
      s += d.window.height + (o === 0 ? 0 : this.options.spacing);
    }
    return s;
  }
  _r962e0a7a762507() {
    this.options.scrollV = 0;
  }
  dispose() {
    if (!this._disposed) {
      for (let e of this._rows) e.dispose();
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
