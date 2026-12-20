var MessengerHabbiconPickerSectionView = class MessengerHabbiconPickerSectionView {
  constructor(
    template,
    type,
    key,
    title,
    entries,
    selectCallback,
    windowManagerComponent,
    unseenCallback,
    wheelHandler,
  ) {
    this._type = type;
    this._key = key;
    this._window = template.clone();
    this.sectionTitle.caption = title;
    let tileTemplate = this.habbiconGrid.getGridItemAt(0);
    this.habbiconGrid.removeGridItems();
    let length = entries.length;
    let rowCount = Math.max(1, Math.ceil(length / MessengerHabbiconPickerSectionView.GRID_COLUMNS));
    let slotCount = rowCount * MessengerHabbiconPickerSectionView.GRID_COLUMNS;
    for (let i = 0; i < slotCount; i++) {
      let entry = i < length ? entries[i] : null;
      let messengerHabbiconPickerTileView = new MessengerHabbiconPickerTileView(
        tileTemplate,
        entry,
        selectCallback,
        windowManagerComponent,
        unseenCallback,
        wheelHandler,
      );
      this._tileViews.push(messengerHabbiconPickerTileView);
      this.habbiconGrid.addGridItem(messengerHabbiconPickerTileView.window);
    }
    this.habbiconGrid.height =
      rowCount * MessengerHabbiconPickerSectionView.SLOT_SIZE +
      (rowCount - 1) * MessengerHabbiconPickerSectionView.SLOT_SPACING;
    this._window.height = 20 + this.habbiconGrid.height + 2;
    tileTemplate.dispose();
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
  clearUnseenCounterForHabbicon(habbiconId) {
    for (let tileView of this._tileViews) tileView.clearUnseenCounterForHabbicon(habbiconId);
  }
  dispose() {
    if (!this._disposed) {
      for (let tileView of this._tileViews) tileView.dispose();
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
