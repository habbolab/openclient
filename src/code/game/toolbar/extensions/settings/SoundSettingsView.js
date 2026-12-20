var SoundSettingsView = class {
  static {
    __name(this, "SoundSettingsView");
  }
  _window = null;
  _uiVolumeItem = null;
  _furniVolumeItem = null;
  _traxVolumeItem = null;
  _r714fe698403c5a = null;
  _genericVolume = 1;
  _furniVolume = 1;
  _traxVolume = 1;
  _rdc9f11e338ebd1 = 1;
  _toolbar;
  _rendererMenu = null;
  constructor(toolbar) {
    this._toolbar = toolbar;
    this.createWindow();
  }
  get window() {
    if (this._window == null) throw new Error("Sound settings window is not available.");
    return this._window;
  }
  get toolbar() {
    if (this._toolbar == null) throw new Error("Toolbar is not available.");
    return this._toolbar;
  }
  get uiVolumeContainer() {
    return this.window.findChildByName("ui_volume_container");
  }
  get furniVolumeContainer() {
    return this.window.findChildByName("furni_volume_container");
  }
  get traxVolumeContainer() {
    return this.window.findChildByName("trax_volume_container");
  }
  get _rf0c158c862ece2() {
    return this.window.findChildByName("wired_volume_container");
  }
  dispose() {
    if (this._window != null) {
      this.saveVolume(this._genericVolume, this._furniVolume, this._traxVolume, this._rdc9f11e338ebd1);
      this._rendererMenu?.removeEventListener(WindowEvent.WINDOW_EVENT_SELECTED, this.onRendererSelected);
      this._rendererMenu = null;
      this._window?.dispose();
      this._window = null;
      this._uiVolumeItem?.dispose();
      this._uiVolumeItem = null;
      this._furniVolumeItem?.dispose();
      this._furniVolumeItem = null;
      this._traxVolumeItem?.dispose();
      this._r714fe698403c5a?.dispose();
      this._traxVolumeItem = null;
      this._r714fe698403c5a = null;
      this._toolbar = null;
    }
  }
  updateSettings() {
    this._genericVolume = this.toolbar.soundManager?.genericVolume ?? 1;
    this._furniVolume = this.toolbar.soundManager?.furniVolume ?? 1;
    this._traxVolume = this.toolbar.soundManager?.traxVolume ?? 1;
    this._rdc9f11e338ebd1 = this.toolbar.soundManager?._r9d1c425126fae4 ?? 1;
    this._uiVolumeItem?.setValue(this._genericVolume);
    this._furniVolumeItem?.setValue(this._furniVolume);
    this._traxVolumeItem?.setValue(this._traxVolume);
    this._r714fe698403c5a?.setValue(this._rdc9f11e338ebd1);
  }
  saveVolume(e, t, r, a, s = true) {
    let o = t !== -1 ? t : this._furniVolume;
    let d = e !== -1 ? e : this._genericVolume;
    let c = r !== -1 ? r : this._traxVolume;
    let f = a !== -1 ? a : this._rdc9f11e338ebd1;
    if (this.toolbar.soundManager != null) {
      if (s) {
        this.toolbar.soundManager.furniVolume = o;
        this.toolbar.soundManager.genericVolume = d;
        this.toolbar.soundManager.traxVolume = c;
        this.toolbar.soundManager._r9d1c425126fae4 = f;
      } else {
        this.toolbar.soundManager.previewVolume(d, o, c, f);
      }
    }
  }
  updateUnseenItemCount(e, t) {}
  createWindow() {
    let assetByName = this.toolbar.assets.getAssetByName("me_menu_sound_settings_xml");
    this._window = this.toolbar.windowManager.buildFromXML(assetByName?.content);
    if (this._window == null) throw new Error("Failed to construct sound settings window from XML.");
    this._window.procedure = this.onButtonClicked;
    this.initGraphicsSettings();
    this._uiVolumeItem = new SoundSettingsItem(this, SoundSettingsItem.TYPE_UI_VOLUME, this.uiVolumeContainer);
    this._furniVolumeItem = new SoundSettingsItem(this, SoundSettingsItem.TYPE_FURNI_VOLUME, this.furniVolumeContainer);
    this._traxVolumeItem = new SoundSettingsItem(this, SoundSettingsItem.TYPE_TRAX_VOLUME, this.traxVolumeContainer);
    this._r714fe698403c5a = new SoundSettingsItem(this, SoundSettingsItem._r8fb193e054d9b3, this._rf0c158c862ece2);
    this.updateSettings();
  }
  initGraphicsSettings() {
    if (this._window == null) return;
    let childByName = this._window.findChildByName("graphics_settings");
    let host = RendererSettings.host;
    let r = host != null;
    if (childByName != null) {
      childByName.visible = r;
    }
    if (r) {
      let childByName = this._window.findChildByName("graphics_renderer");
      let childByName2 = this._window.findChildByName("graphics_renderer_option");
      if (childByName != null && childByName2 != null) {
        this._rendererMenu = childByName;
        let o = ["WebGL", this.localize("memenu.settings.graphics.webgpu.experimental", "WebGPU (experimental)")];
        for (let [d, c] of o.entries()) {
          let f = childByName2.clone();
          f.visible = true;
          f.findChildByName("graphics_renderer_option_label").caption = c;
          f.findChildByName("active_renderer_check").visible = host.backend === (d === 1 ? "webgpu" : "webgl");
          childByName.addMenuItem(f);
        }
        childByName.selection = host.preference === "webgpu" ? 1 : 0;
        childByName.addEventListener(WindowEvent.WINDOW_EVENT_SELECTED, this.onRendererSelected);
      }
      this._window.findChildByName("graphics_renderer_label").caption = this.localize(
        "memenu.settings.graphics.renderer",
        "Graphics renderer",
      );
      this._window.findChildByName("graphics_renderer_apply").caption = this.localize(
        "memenu.settings.graphics.apply",
        "Apply and reload",
      );
      this.updateGraphicsSettings();
    }
  }
  localize(e, t) {
    return this._toolbar?.localization?.getLocalization(e, t) ?? t;
  }
  onRendererSelected = __name(() => {
    this.updateGraphicsSettings();
  }, "onRendererSelected");
  updateGraphicsSettings() {
    let host = RendererSettings.host;
    if (host == null || this._window == null) return;
    let selection = this._rendererMenu?.selection;
    let a = (selection === 0 || selection === 1) && (selection === 1 ? "webgpu" : "webgl") !== host.preference;
    let childByName = this._window.findChildByName("graphics_renderer_apply");
    if (a) {
      childByName?.enable();
    } else {
      childByName?.disable();
    }
    let o = "";
    if (a) o = this.localize("memenu.settings.graphics.reload", "Reloading will reconnect you to Habbo.");
    else if (host.backend !== host.preference)
      switch (host.backend) {
        case "canvas":
          o = this.localize("memenu.settings.graphics.active.canvas", "Using Canvas 2D.");
          break;
        case "webgl":
          o = this.localize("memenu.settings.graphics.fallback", "WebGPU is unavailable. Using WebGL.");
          break;
        case "webgpu":
          o = this.localize("memenu.settings.graphics.fallback.webgpu", "WebGL is unavailable. Using WebGPU.");
          break;
      }
    this.setGraphicsStatus(o);
  }
  setGraphicsStatus(e) {
    let window = this._window;
    if (window == null) return;
    let childByName = window.findChildByName("graphics_settings");
    let childByName2 = window.findChildByName("graphics_renderer_status");
    let childByName3 = window.findChildByName("back_btn");
    if (!(childByName == null || childByName2 == null || childByName3 == null)) {
      childByName2.caption = e;
      childByName2.visible = e.length > 0;
      if (childByName2.visible) {
        childByName2.height = Math.ceil(childByName2.textHeight) + 4;
      }
      childByName.height = childByName2.visible ? childByName2.bottom : childByName2.y;
      window.height = childByName.bottom + childByName3.height + 10;
      childByName3.y = childByName.bottom;
    }
  }
  onButtonClicked = __name((e, t) => {
    if (!(e.type !== WindowMouseEvent.CLICK || this._window == null))
      switch (t.name) {
        case "graphics_renderer_apply": {
          let selection = this._rendererMenu?.selection;
          if (selection !== 0 && selection !== 1) break;
          let host = RendererSettings.host;
          let s = selection === 1 ? "webgpu" : "webgl";
          if (host != null && s !== host.preference && !host.saveRendererPreference(s)) {
            this.setGraphicsStatus(
              this.localize(
                "memenu.settings.graphics.save.failed",
                "Could not save this setting. Allow local storage and try again.",
              ),
            );
          }
          break;
        }
        case "back_btn":
          this.dispose();
          break;
      }
  }, "onButtonClicked");
};
