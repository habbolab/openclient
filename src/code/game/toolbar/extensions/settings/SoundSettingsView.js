var SoundSettingsView = class {
  static {
    __name(this, "SoundSettingsView");
  }
  _window = null;
  _uiVolumeItem = null;
  _furniVolumeItem = null;
  _traxVolumeItem = null;
  _genericVolume = 1;
  _furniVolume = 1;
  _traxVolume = 1;
  _toolbar;
  _rendererMenu = null;
  constructor(e) {
    this._toolbar = e;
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
  dispose() {
    if (this._window != null) {
      this.saveVolume(this._genericVolume, this._furniVolume, this._traxVolume);
      this._rendererMenu?.removeEventListener(WindowEvent.WINDOW_EVENT_SELECTED, this.onRendererSelected);
      this._rendererMenu = null;
      this._window?.dispose();
      this._window = null;
      this._uiVolumeItem?.dispose();
      this._uiVolumeItem = null;
      this._furniVolumeItem?.dispose();
      this._furniVolumeItem = null;
      this._traxVolumeItem?.dispose();
      this._traxVolumeItem = null;
      this._toolbar = null;
    }
  }
  updateSettings() {
    this._genericVolume = this.toolbar.soundManager?.genericVolume ?? 1;
    this._furniVolume = this.toolbar.soundManager?.furniVolume ?? 1;
    this._traxVolume = this.toolbar.soundManager?.traxVolume ?? 1;
    this._uiVolumeItem?.setValue(this._genericVolume);
    this._furniVolumeItem?.setValue(this._furniVolume);
    this._traxVolumeItem?.setValue(this._traxVolume);
  }
  saveVolume(e, t, r, a = true) {
    let s = t !== -1 ? t : this._furniVolume;
    let o = e !== -1 ? e : this._genericVolume;
    let d = r !== -1 ? r : this._traxVolume;
    if (this.toolbar.soundManager != null) {
      if (a) {
        this.toolbar.soundManager.furniVolume = s;
        this.toolbar.soundManager.genericVolume = o;
        this.toolbar.soundManager.traxVolume = d;
      } else {
        this.toolbar.soundManager.previewVolume(o, s, d);
      }
    }
  }
  updateUnseenItemCount(e, t) {}
  createWindow() {
    let e = this.toolbar.assets.getAssetByName("me_menu_sound_settings_xml");
    this._window = this.toolbar.windowManager.buildFromXML(e?.content);
    if (this._window == null) throw new Error("Failed to construct sound settings window from XML.");
    this._window.procedure = this.onButtonClicked;
    this.initGraphicsSettings();
    this._uiVolumeItem = new SoundSettingsItem(this, SoundSettingsItem.TYPE_UI_VOLUME, this.uiVolumeContainer);
    this._furniVolumeItem = new SoundSettingsItem(this, SoundSettingsItem.TYPE_FURNI_VOLUME, this.furniVolumeContainer);
    this._traxVolumeItem = new SoundSettingsItem(this, SoundSettingsItem.TYPE_TRAX_VOLUME, this.traxVolumeContainer);
    this.updateSettings();
  }
  initGraphicsSettings() {
    if (this._window == null) return;
    let e = this._window.findChildByName("graphics_settings");
    let t = RendererSettings.host;
    let r = t != null;
    if (e != null) {
      e.visible = r;
    }
    if (r) {
      let a = this._window.findChildByName("graphics_renderer");
      let s = this._window.findChildByName("graphics_renderer_option");
      if (a != null && s != null) {
        this._rendererMenu = a;
        let o = ["WebGL", this.localize("memenu.settings.graphics.webgpu.experimental", "WebGPU (experimental)")];
        for (let [d, c] of o.entries()) {
          let f = s.clone();
          f.visible = true;
          f.findChildByName("graphics_renderer_option_label").caption = c;
          f.findChildByName("active_renderer_check").visible = t.backend === (d === 1 ? "webgpu" : "webgl");
          a.addMenuItem(f);
        }
        a.selection = t.preference === "webgpu" ? 1 : 0;
        a.addEventListener(WindowEvent.WINDOW_EVENT_SELECTED, this.onRendererSelected);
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
    let e = RendererSettings.host;
    if (e == null || this._window == null) return;
    let t = this._rendererMenu?.selection;
    let a = (t === 0 || t === 1) && (t === 1 ? "webgpu" : "webgl") !== e.preference;
    let s = this._window.findChildByName("graphics_renderer_apply");
    if (a) {
      s?.enable();
    } else {
      s?.disable();
    }
    let o = "";
    if (a) o = this.localize("memenu.settings.graphics.reload", "Reloading will reconnect you to Habbo.");
    else if (e.backend !== e.preference)
      switch (e.backend) {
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
    let t = this._window;
    if (t == null) return;
    let r = t.findChildByName("graphics_settings");
    let a = t.findChildByName("graphics_renderer_status");
    let s = t.findChildByName("back_btn");
    if (!(r == null || a == null || s == null)) {
      a.caption = e;
      a.visible = e.length > 0;
      if (a.visible) {
        a.height = Math.ceil(a.textHeight) + 4;
      }
      r.height = a.visible ? a.bottom : a.y;
      t.height = r.bottom + s.height + 10;
      s.y = r.bottom;
    }
  }
  onButtonClicked = __name((e, t) => {
    if (!(e.type !== WindowMouseEvent.CLICK || this._window == null))
      switch (t.name) {
        case "graphics_renderer_apply": {
          let r = this._rendererMenu?.selection;
          if (r !== 0 && r !== 1) break;
          let a = RendererSettings.host;
          let s = r === 1 ? "webgpu" : "webgl";
          if (a != null && s !== a.preference && !a.saveRendererPreference(s)) {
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
