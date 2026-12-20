var MeMenuSoundSettingsItem = class MeMenuSoundSettingsItem {
  static {
    __name(this, "MeMenuSoundSettingsItem");
  }
  static TYPE_UI_VOLUME = 0;
  static TYPE_FURNI_VOLUME = 1;
  static TYPE_TRAX_VOLUME = 2;
  static _r8fb193e054d9b3 = 3;
  _type;
  _volume = 0;
  _window;
  _slider;
  _meMenuSoundSettingsItemSoundSettingsView;
  constructor(meMenuSoundSettingsItemSoundSettingsView, type, window) {
    this._type = type;
    this._meMenuSoundSettingsItemSoundSettingsView = meMenuSoundSettingsItemSoundSettingsView;
    this._window = window;
    this._slider = new MeMenuSoundSettingsSlider(
      this,
      this._window?.findChildByName("volume_container"),
      this._meMenuSoundSettingsItemSoundSettingsView.widget.assets,
      0,
      1,
    );
    let a = this._window?.findChildByName("sounds_off");
    if (a != null) {
      a.addEventListener(WindowMouseEvent.CLICK, this.onButtonClicked);
      a.addEventListener(WindowMouseEvent.OVER, this.onButtonOver);
      a.addEventListener(WindowMouseEvent.OUT, this.onButtonOut);
    }
    a = this._window?.findChildByName("sounds_on");
    if (a != null) {
      a.addEventListener(WindowMouseEvent.CLICK, this.onButtonClicked);
      a.addEventListener(WindowMouseEvent.OVER, this.onButtonOver);
      a.addEventListener(WindowMouseEvent.OUT, this.onButtonOut);
    }
    this.updateSoundIcons();
  }
  dispose() {
    if (!this.disposed) {
      this._slider?.dispose();
      this._slider = null;
      this._window?.dispose();
      this._window = null;
      this._meMenuSoundSettingsItemSoundSettingsView = null;
    }
  }
  get disposed() {
    return this._meMenuSoundSettingsItemSoundSettingsView == null;
  }
  saveVolume(volume, t) {
    switch (((this._volume = volume), this._type)) {
      case MeMenuSoundSettingsItem.TYPE_UI_VOLUME:
        this._meMenuSoundSettingsItemSoundSettingsView?.saveVolume(volume, -1, -1, -1, t);
        break;
      case MeMenuSoundSettingsItem.TYPE_FURNI_VOLUME:
        this._meMenuSoundSettingsItemSoundSettingsView?.saveVolume(-1, volume, -1, -1, t);
        break;
      case MeMenuSoundSettingsItem.TYPE_TRAX_VOLUME:
        this._meMenuSoundSettingsItemSoundSettingsView?.saveVolume(-1, -1, volume, -1, t);
        break;
      case MeMenuSoundSettingsItem._r8fb193e054d9b3:
        this._meMenuSoundSettingsItemSoundSettingsView?.saveVolume(-1, -1, -1, volume, t);
        break;
    }
    this.updateSoundIcons();
  }
  setValue(e) {
    this._slider?.setValue(e);
    this.updateSoundIcons();
  }
  updateSoundIcons() {
    if (this._volume === 0) {
      this.setBitmapWrapperContent(
        "sounds_on_icon",
        this._meMenuSoundSettingsItemSoundSettingsView?.soundsOnIconWhite ?? null,
      );
      this.setBitmapWrapperContent(
        "sounds_off_icon",
        this._meMenuSoundSettingsItemSoundSettingsView?.soundsOffIconColor ?? null,
      );
    } else {
      this.setBitmapWrapperContent(
        "sounds_on_icon",
        this._meMenuSoundSettingsItemSoundSettingsView?.soundsOnIconColor ?? null,
      );
      this.setBitmapWrapperContent(
        "sounds_off_icon",
        this._meMenuSoundSettingsItemSoundSettingsView?.soundsOffIconWhite ?? null,
      );
    }
  }
  onButtonOver = __name((e) => {
    switch (e.target?.name) {
      case "sounds_off_icon":
      case "sounds_off":
        this.setBitmapWrapperContent(
          "sounds_off_icon",
          this._meMenuSoundSettingsItemSoundSettingsView?.soundsOffIconColor ?? null,
        );
        break;
      case "sounds_on_icon":
      case "sounds_on":
        this.setBitmapWrapperContent(
          "sounds_on_icon",
          this._meMenuSoundSettingsItemSoundSettingsView?.soundsOnIconColor ?? null,
        );
        break;
    }
  }, "onButtonOver");
  onButtonOut = __name((e) => {
    switch (e.target?.name) {
      case "sounds_off":
        if (this._volume !== 0) {
          this.setBitmapWrapperContent(
            "sounds_off_icon",
            this._meMenuSoundSettingsItemSoundSettingsView?.soundsOffIconWhite ?? null,
          );
        }
        break;
      case "sounds_on":
        if (this._volume !== 1) {
          this.setBitmapWrapperContent(
            "sounds_on_icon",
            this._meMenuSoundSettingsItemSoundSettingsView?.soundsOnIconWhite ?? null,
          );
        }
        break;
    }
  }, "onButtonOut");
  onButtonClicked = __name((e) => {
    switch (e.target?.name) {
      case "sounds_off":
        this.saveVolume(0, false);
        break;
      case "sounds_on":
        this.saveVolume(1, false);
        break;
      default:
        break;
    }
  }, "onButtonClicked");
  setBitmapWrapperContent(e, bitmapData) {
    let childByName = this._window?.findChildByName(e);
    if (childByName != null && bitmapData != null) {
      childByName.bitmap = bitmapData.clone();
    }
  }
};
