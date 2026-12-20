var MessengerHabbiconPickerSectionView = class MessengerHabbiconPickerSectionView {
  constructor(e, type, key, a, s, o, windowManagerComponent, c, f) {
    this._type = type;
    this._key = key;
    this._window = e.clone();
    this.sectionTitle.caption = a;
    let l = this.habbiconGrid.getGridItemAt(0);
    this.habbiconGrid.removeGridItems();
    let length = s.length;
    let _ = Math.max(1, Math.ceil(length / MessengerHabbiconPickerSectionView.GRID_COLUMNS));
    let u = _ * MessengerHabbiconPickerSectionView.GRID_COLUMNS;
    for (let i = 0; i < u; i++) {
      let m = i < length ? s[i] : null;
      let messengerHabbiconPickerTileView = new MessengerHabbiconPickerTileView(l, m, o, windowManagerComponent, c, f);
      this._tileViews.push(messengerHabbiconPickerTileView);
      this.habbiconGrid.addGridItem(messengerHabbiconPickerTileView.window);
    }
    this.habbiconGrid.height =
      _ * MessengerHabbiconPickerSectionView.SLOT_SIZE + (_ - 1) * MessengerHabbiconPickerSectionView.SLOT_SPACING;
    this._window.height = 20 + this.habbiconGrid.height + 2;
    l.dispose();
    this._window.visible = true;
  }
  static {
    __name(this, "MessengerHabbiconPickerSectionView");
  }
  static GRID_COLUMNS = 5;
  static SLOT_SIZE = 45;
  static SLOT_SPACING = 2;
  _window;
  _tileViews = [];
  _disposed = false;
  get window() {
    return this._window;
  }
  get type() {
    return this._type;
  }
  get key() {
    return this._key;
  }
  clearUnseenCounterForHabbicon(e) {
    for (let t of this._tileViews) t.clearUnseenCounterForHabbicon(e);
  }
  dispose() {
    if (!this._disposed) {
      for (let e of this._tileViews) e.dispose();
      this._tileViews.length = 0;
      if (this._window != null) {
        if (this._window.parent != null) {
          this._window.parent.removeChild(this._window);
        }
        this._window.dispose();
        this._window = null;
      }
      this._tileViews = null;
      this._type = null;
      this._key = null;
      this._disposed = true;
    }
  }
  get disposed() {
    return this._disposed;
  }
  get sectionTitle() {
    return this._window.findChildByName("section_title");
  }
  get habbiconGrid() {
    return this._window.findChildByName("habbicon_grid");
  }
};
