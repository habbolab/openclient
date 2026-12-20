var SoundSettingsItem = class SoundSettingsItem {
  static {
    __name(this, "SoundSettingsItem");
  }
  static TYPE_UI_VOLUME = 0;
  static TYPE_FURNI_VOLUME = 1;
  static TYPE_TRAX_VOLUME = 2;
  static _r8fb193e054d9b3 = 3;
  _type;
  _volume = 0;
  _window;
  _slider = null;
  _soundSettingsView;
  constructor(soundSettingsView, type, window) {
    this._type = type;
    this._soundSettingsView = soundSettingsView;
    this._window = window;
    this._slider = new ToolbarMeMenuSoundSettingsSlider(
      this,
      this._window.findChildByName("volume_container"),
      soundSettingsView.toolbar.assets,
      0,
      1,
    );
    let button = this._window.findChildByName("sounds_off");
    button?.addEventListener(WindowMouseEvent.CLICK, this.onButtonClicked);
    button = this._window.findChildByName("sounds_on");
    button?.addEventListener(WindowMouseEvent.CLICK, this.onButtonClicked);
    this.updateSoundIcons();
  }
  get disposed() {
    return this._soundSettingsView == null;
  }
  dispose() {
    if (!this.disposed) {
      this._slider?.dispose();
      this._slider = null;
      this._window?.dispose();
      this._window = null;
      this._soundSettingsView = null;
    }
  }
  saveVolume(volume, persist) {
    switch (((this._volume = volume), this._type)) {
      case SoundSettingsItem.TYPE_UI_VOLUME:
        this._soundSettingsView?.saveVolume(volume, -1, -1, -1, persist);
        break;
      case SoundSettingsItem.TYPE_FURNI_VOLUME:
        this._soundSettingsView?.saveVolume(-1, volume, -1, -1, persist);
        break;
      case SoundSettingsItem.TYPE_TRAX_VOLUME:
        this._soundSettingsView?.saveVolume(-1, -1, volume, -1, persist);
        break;
      case SoundSettingsItem._r8fb193e054d9b3:
        this._soundSettingsView?.saveVolume(-1, -1, -1, volume, persist);
        break;
    }
    this.updateSoundIcons();
    this._soundSettingsView?.updateSettings();
  }
  setValue(volume) {
    this._volume = volume;
    this._slider?.setValue(volume);
    this.updateSoundIcons();
  }
  updateSoundIcons() {
    if (this._volume === 0) {
      this.setBitmap("sounds_on_icon", "sounds_on_white");
      this.setBitmap("sounds_off_icon", "sounds_off_color");
    } else {
      this.setBitmap("sounds_on_icon", "sounds_on_color");
      this.setBitmap("sounds_off_icon", "sounds_off_white");
    }
  }
  onButtonClicked = __name((event) => {
    switch (event.target?.name ?? "") {
      case "sounds_off":
        this.saveVolume(0, false);
        break;
      case "sounds_on":
        this.saveVolume(1, false);
        break;
    }
  }, "onButtonClicked");
  setBitmap(name, iconName) {
    let childByName = this._window?.findChildByName(name);
    if (childByName != null) {
      childByName.assetUri = `toolbar_memenu_settings_${iconName}`;
    }
  }
};
