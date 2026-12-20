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
  saveVolume(newGenericVolume, newFurniVolume, newTraxVolume, newMasterVolume, persist = true) {
    let furniVolume = newFurniVolume !== -1 ? newFurniVolume : this._furniVolume;
    let genericVolume = newGenericVolume !== -1 ? newGenericVolume : this._genericVolume;
    let traxVolume = newTraxVolume !== -1 ? newTraxVolume : this._traxVolume;
    let masterVolume = newMasterVolume !== -1 ? newMasterVolume : this._rdc9f11e338ebd1;
    if (this.toolbar.soundManager != null) {
      if (persist) {
        this.toolbar.soundManager.furniVolume = furniVolume;
        this.toolbar.soundManager.genericVolume = genericVolume;
        this.toolbar.soundManager.traxVolume = traxVolume;
        this.toolbar.soundManager._r9d1c425126fae4 = masterVolume;
      } else {
        this.toolbar.soundManager.previewVolume(genericVolume, furniVolume, traxVolume, masterVolume);
      }
    }
  }
  updateUnseenItemCount(elementType, count) {}
  createWindow() {
    let menuSoundSettingsXml = this.toolbar.assets.getAssetByName("me_menu_sound_settings_xml");
    this._window = this.toolbar.windowManager.buildFromXML(menuSoundSettingsXml?.content);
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
    let graphicsSettings = this._window.findChildByName("graphics_settings");
    let host = RendererSettings.host;
    let hasHost = host != null;
    if (graphicsSettings != null) {
      graphicsSettings.visible = hasHost;
    }
    if (hasHost) {
      let graphicsRenderer = this._window.findChildByName("graphics_renderer");
      let graphicsRendererOption = this._window.findChildByName("graphics_renderer_option");
      if (graphicsRenderer != null && graphicsRendererOption != null) {
        this._rendererMenu = graphicsRenderer;
        let renderers = [
          "WebGL",
          this.localize("memenu.settings.graphics.webgpu.experimental", "WebGPU (experimental)"),
        ];
        for (let [index, label] of renderers.entries()) {
          let menuItem = graphicsRendererOption.clone();
          menuItem.visible = true;
          menuItem.findChildByName("graphics_renderer_option_label").caption = label;
          menuItem.findChildByName("active_renderer_check").visible =
            host.backend === (index === 1 ? "webgpu" : "webgl");
          graphicsRenderer.addMenuItem(menuItem);
        }
        graphicsRenderer.selection = host.preference === "webgpu" ? 1 : 0;
        graphicsRenderer.addEventListener(WindowEvent.WINDOW_EVENT_SELECTED, this.onRendererSelected);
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
  localize(key, defaultValue) {
    return this._toolbar?.localization?.getLocalization(key, defaultValue) ?? defaultValue;
  }
  onRendererSelected = __name(() => {
    this.updateGraphicsSettings();
  }, "onRendererSelected");
  updateGraphicsSettings() {
    let host = RendererSettings.host;
    if (host == null || this._window == null) return;
    let selection = this._rendererMenu?.selection;
    let changed = (selection === 0 || selection === 1) && (selection === 1 ? "webgpu" : "webgl") !== host.preference;
    let graphicsRendererApply = this._window.findChildByName("graphics_renderer_apply");
    if (changed) {
      graphicsRendererApply?.enable();
    } else {
      graphicsRendererApply?.disable();
    }
    let status = "";
    if (changed) status = this.localize("memenu.settings.graphics.reload", "Reloading will reconnect you to Habbo.");
    else if (host.backend !== host.preference)
      switch (host.backend) {
        case "canvas":
          status = this.localize("memenu.settings.graphics.active.canvas", "Using Canvas 2D.");
          break;
        case "webgl":
          status = this.localize("memenu.settings.graphics.fallback", "WebGPU is unavailable. Using WebGL.");
          break;
        case "webgpu":
          status = this.localize("memenu.settings.graphics.fallback.webgpu", "WebGL is unavailable. Using WebGPU.");
          break;
      }
    this.setGraphicsStatus(status);
  }
  setGraphicsStatus(status) {
    let window = this._window;
    if (window == null) return;
    let graphicsSettings = window.findChildByName("graphics_settings");
    let graphicsRendererStatus = window.findChildByName("graphics_renderer_status");
    let backButton = window.findChildByName("back_btn");
    if (!(graphicsSettings == null || graphicsRendererStatus == null || backButton == null)) {
      graphicsRendererStatus.caption = status;
      graphicsRendererStatus.visible = status.length > 0;
      if (graphicsRendererStatus.visible) {
        graphicsRendererStatus.height = Math.ceil(graphicsRendererStatus.textHeight) + 4;
      }
      graphicsSettings.height = graphicsRendererStatus.visible
        ? graphicsRendererStatus.bottom
        : graphicsRendererStatus.y;
      window.height = graphicsSettings.bottom + backButton.height + 10;
      backButton.y = graphicsSettings.bottom;
    }
  }
  onButtonClicked = __name((event, target) => {
    if (!(event.type !== WindowMouseEvent.CLICK || this._window == null))
      switch (target.name) {
        case "graphics_renderer_apply": {
          let selection = this._rendererMenu?.selection;
          if (selection !== 0 && selection !== 1) break;
          let host = RendererSettings.host;
          let backend = selection === 1 ? "webgpu" : "webgl";
          if (host != null && backend !== host.preference && !host.saveRendererPreference(backend)) {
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
