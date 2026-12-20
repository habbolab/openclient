var SliderPreset = class extends WiredUIPreset {
  static {
    __name(this, "SliderPreset");
  }
  _container;
  _listViewPreset;
  _slider;
  constructor(e, t, r) {
    super(e, t, r);
  }
  setupPreset(e = 0, t = 1, r = 0) {
    this._container = this._presetManager.createLayout("container_view");
    let slider = this._presetWiredStyle.createSlider();
    this._slider = new SliderWindowControllerNew(slider, e, t, r);
    this._listViewPreset = this._presetManager.createSimpleListView(
      false,
      [
        this._presetManager.createIconButtonPreset("left", this._slider.moveSliderToLeft.bind(this._slider)),
        this.wrapWindow(slider),
        this._presetManager.createIconButtonPreset("right", this._slider.moveSliderToRight.bind(this._slider)),
      ],
      true,
    );
    this._listViewPreset.spacing = this._presetWiredStyle.LRContainerSpacing;
    this._container.addChild(this._listViewPreset.window);
    this._listViewPreset.window.x = this._presetWiredStyle.LRContainerMargin;
    this._listViewPreset.window.y = this._presetWiredStyle.LRContainerTopBottomPadding;
  }
  set value(e) {
    this._slider.setValue(e);
  }
  get value() {
    return this._slider.getValue();
  }
  addEventListener(e, callback) {
    this._slider.addEventListener(e, callback);
  }
  get window() {
    return this._container;
  }
  resizeToWidth(e) {
    super.resizeToWidth(e);
    this._container.width = e;
    this._listViewPreset.resizeToWidth(e - this._presetWiredStyle.LRContainerMargin * 2);
    this._container.height =
      this._listViewPreset.window.height + 2 * this._presetWiredStyle.LRContainerTopBottomPadding;
  }
  get childPresets() {
    return [this._listViewPreset];
  }
  dispose() {
    if (!this.disposed) {
      super.dispose();
      this._container.dispose();
      this._container = null;
      this._listViewPreset = null;
      this._slider.dispose();
      this._slider = null;
    }
  }
};
