var MeMenuSoundSettingsView = class {
  static {
    __name(this, "MeMenuSoundSettingsView");
  }
  _widget = null;
  _window = null;
  _uiVolumeItem = null;
  _furniVolumeItem = null;
  _traxVolumeItem = null;
  _wiredVolumeItem = null;
  _soundsOffIconColor = null;
  _soundsOffIconWhite = null;
  _soundsOnIconColor = null;
  _soundsOnIconWhite = null;
  _genericVolume = 1;
  _furniVolume = 1;
  _traxVolume = 1;
  _masterVolume = 1;
  init(widget, windowName) {
    this._widget = widget;
    this.createWindow(windowName);
  }
  dispose() {
    this.saveVolume(this._genericVolume, this._furniVolume, this._traxVolume, this._masterVolume);
    this._widget = null;
    this._window?.dispose();
    this._window = null;
    this._uiVolumeItem?.dispose();
    this._uiVolumeItem = null;
    this._furniVolumeItem?.dispose();
    this._furniVolumeItem = null;
    this._traxVolumeItem?.dispose();
    this._wiredVolumeItem?.dispose();
    this._traxVolumeItem = null;
    this._wiredVolumeItem = null;
    this._soundsOffIconColor?.dispose();
    this._soundsOffIconColor = null;
    this._soundsOffIconWhite?.dispose();
    this._soundsOffIconWhite = null;
    this._soundsOnIconColor?.dispose();
    this._soundsOnIconColor = null;
    this._soundsOnIconWhite?.dispose();
    this._soundsOnIconWhite = null;
  }
  get window() {
    return this._window;
  }
  get uiVolumeContainer() {
    return this._window?.findChildByName("ui_volume_container");
  }
  get furniVolumeContainer() {
    return this._window?.findChildByName("furni_volume_container");
  }
  get traxVolumeContainer() {
    return this._window?.findChildByName("trax_volume_container");
  }
  get wiredVolumeContainer() {
    return this._window?.findChildByName("wired_volume_container");
  }
  get widget() {
    return this._widget;
  }
  get soundsOffIconColor() {
    return this._soundsOffIconColor;
  }
  get soundsOffIconWhite() {
    return this._soundsOffIconWhite;
  }
  get soundsOnIconColor() {
    return this._soundsOnIconColor;
  }
  get soundsOnIconWhite() {
    return this._soundsOnIconWhite;
  }
  updateSettings(roomWidgetSettingsUpdateEvent) {
    this._genericVolume = roomWidgetSettingsUpdateEvent.uiVolume;
    this._furniVolume = roomWidgetSettingsUpdateEvent.furniVolume;
    this._traxVolume = roomWidgetSettingsUpdateEvent.traxVolume;
    this._masterVolume = roomWidgetSettingsUpdateEvent.masterVolume;
    this._uiVolumeItem?.setValue(this._genericVolume);
    this._furniVolumeItem?.setValue(this._furniVolume);
    this._traxVolumeItem?.setValue(this._traxVolume);
    this._wiredVolumeItem?.setValue(this._masterVolume);
  }
  saveVolume(uiVolume, furniVolume, traxVolume, extraVolume, store = true) {
    let roomWidgetStoreSettingsMessage = new RoomWidgetStoreSettingsMessage(
      store ? RoomWidgetStoreSettingsMessage.STORE_SOUND_SETTING : RoomWidgetStoreSettingsMessage.PREVIEW_SOUND_SETTING,
    );
    roomWidgetStoreSettingsMessage.genericVolume = uiVolume !== -1 ? uiVolume : this._genericVolume;
    roomWidgetStoreSettingsMessage.furniVolume = furniVolume !== -1 ? furniVolume : this._furniVolume;
    roomWidgetStoreSettingsMessage.traxVolume = traxVolume !== -1 ? traxVolume : this._traxVolume;
    roomWidgetStoreSettingsMessage.masterVolume = extraVolume !== -1 ? extraVolume : this._masterVolume;
    this._widget?.messageListener?.processWidgetMessage(roomWidgetStoreSettingsMessage);
  }
  updateUnseenItemCount(elementType, count) {}
  createWindow(windowName) {
    let memenuSettings = this._widget?.assets?.getAssetByName("memenu_settings");
    if (memenuSettings != null) {
      this._window = this._widget?.windowManager?.buildFromXML(memenuSettings.content);
    }
    if (this._window == null) throw new Error("Failed to construct sound settings window from XML!");
    this._window.name = windowName;
    for (let i = 0; i < this._window.numChildren; i++)
      this._window.getChildAt(i)?.addEventListener(WindowMouseEvent.CLICK, this.onButtonClicked);
    this._soundsOffIconColor = this._widget?.assets?.getAssetByName("sounds_off_color")?.content?.clone() ?? null;
    this._soundsOffIconWhite = this._widget?.assets?.getAssetByName("sounds_off_white")?.content?.clone() ?? null;
    this._soundsOnIconColor = this._widget?.assets?.getAssetByName("sounds_on_color")?.content?.clone() ?? null;
    this._soundsOnIconWhite = this._widget?.assets?.getAssetByName("sounds_on_white")?.content?.clone() ?? null;
    this._uiVolumeItem = new MeMenuSoundSettingsItem(
      this,
      MeMenuSoundSettingsItem.TYPE_UI_VOLUME,
      this.uiVolumeContainer,
    );
    this._furniVolumeItem = new MeMenuSoundSettingsItem(
      this,
      MeMenuSoundSettingsItem.TYPE_FURNI_VOLUME,
      this.furniVolumeContainer,
    );
    this._traxVolumeItem = new MeMenuSoundSettingsItem(
      this,
      MeMenuSoundSettingsItem.TYPE_TRAX_VOLUME,
      this.traxVolumeContainer,
    );
    this._wiredVolumeItem = new MeMenuSoundSettingsItem(
      this,
      MeMenuSoundSettingsItem.TYPE_WIRED_VOLUME,
      this.wiredVolumeContainer,
    );
    this._widget?.messageListener?.processWidgetMessage(
      new RoomWidgetGetSettingsMessage(RoomWidgetGetSettingsMessage.GET_SETTINGS),
    );
  }
  onButtonClicked = __name((event) => {
    switch (event.target?.name) {
      case "back_btn":
        this._widget?.changeView(MeMenuWidget.SETTINGS_VIEW);
        break;
      default:
        break;
    }
  }, "onButtonClicked");
};
