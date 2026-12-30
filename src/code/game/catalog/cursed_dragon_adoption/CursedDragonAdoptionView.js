var CursedDragonAdoptionView = class CursedDragonAdoptionView {
  constructor(controller, windowManager) {
    this._controller = controller;
    this._windowManager = windowManager;
    this._window = windowManager.buildFromXML(
      xmlFactory(String(controller.assets.getAssetByName("cursed_dragon_adoption_xml").content)),
      CursedDragonAdoptionView.DESKTOP_WINDOW_LAYER,
    );
    this._window.findChildByName("header_button_help").visible = false;
    this.closeButton.addEventListener(WindowMouseEvent.CLICK, this.onClose);
    this.blueAdoptButton.addEventListener(WindowMouseEvent.CLICK, this.onBlueAdopt);
    this.purpleAdoptButton.addEventListener(WindowMouseEvent.CLICK, this.onPurpleAdopt);
    this._preview = new CursedDragonPreviewView(controller, this._window);
    this._initialHeight_ = this._window.height;
    this._window.keepFullHeightVisible = true;
    this._window.addEventListener(WindowEvent.WINDOW_EVENT_PARENT_RESIZED, this.fitToDesktop);
    this.fitToDesktop();
    this._window.center();
    this._window.visible = false;
  }
  static {
    __name(this, "CursedDragonAdoptionView");
  }
  static DESKTOP_WINDOW_LAYER = 1;
  _window;
  _initialHeight_;
  _preview;
  _confirmWindow = null;
  _selectedAdoptionType = -1;
  _disposed = false;
  fitToDesktop = __name(() => {
    let window = this._window;
    window.height = Math.min(this._initialHeight_, Math.max(window.content.y + 100, window.desktop.height));
  }, "fitToDesktop");
  show() {
    let adoptionScroll = this._window.findChildByName("adoption_scroll");
    adoptionScroll.stopSmoothScrolling();
    adoptionScroll.scrollV = 0;
    this._window.visible = true;
    this._window.activate();
    this._preview.show();
  }
  hide() {
    this.closeConfirmation();
    this._window.visible = false;
    this._preview.hide();
  }
  updateClaimState() {
    if (!this._controller.canClaim) {
      this.closeConfirmation();
    }
    let caption =
      this._controller.claimState === CursedDragonAdoptionController.CLAIM_STATE_CLAIMED
        ? "${cursed_dragon_adoption.adopted}"
        : "${cursed_dragon_adoption.adopt}";
    this.blueAdoptButton.caption = caption;
    this.purpleAdoptButton.caption = caption;
    this.updateButtons();
  }
  updateButtons() {
    let disabled = !this._controller.canClaim || this._confirmWindow !== null;
    WindowUtils.disableSection(this.blueAdoptButton, disabled);
    WindowUtils.disableSection(this.purpleAdoptButton, disabled);
  }
  onBlueAdopt = __name((event) => {
    this.confirmAdoption(CursedDragonAdoptionController.ADOPT_BLUE);
  }, "onBlueAdopt");
  onPurpleAdopt = __name((event) => {
    this.confirmAdoption(CursedDragonAdoptionController.ADOPT_PURPLE);
  }, "onPurpleAdopt");
  confirmAdoption(selectedAdoptionType) {
    if (!this._controller.canClaim || this._confirmWindow !== null) return;
    this._selectedAdoptionType = selectedAdoptionType;
    let colourNameKey =
      selectedAdoptionType === CursedDragonAdoptionController.ADOPT_BLUE
        ? "cursed_dragon_adoption.blue.name"
        : "cursed_dragon_adoption.purple.name";
    this._confirmWindow = this._windowManager.confirm(
      "${cursed_dragon_adoption.confirm.title}",
      this._controller.localizationManager.getLocalizationWithParams(
        "cursed_dragon_adoption.confirm.desc",
        "",
        "colour",
        this._controller.localizationManager.getLocalization(colourNameKey),
      ),
      0,
      this.onAdoptionConfirmed,
    );
    this.updateButtons();
  }
  onAdoptionConfirmed = __name((...args) => {
    let event = args[1];
    let selectedAdoptionType = this._selectedAdoptionType;
    this.closeConfirmation();
    if (event.type === WindowEvent.WINDOW_EVENT_OK) {
      this._controller.makeClaim(selectedAdoptionType);
    }
    this.updateButtons();
  }, "onAdoptionConfirmed");
  closeConfirmation() {
    if (this._confirmWindow !== null) {
      this._confirmWindow.dispose();
      this._confirmWindow = null;
      this._selectedAdoptionType = -1;
    }
  }
  onClose = __name((event) => {
    this.hide();
  }, "onClose");
  get disposed() {
    return this._disposed;
  }
  dispose() {
    if (!this._disposed) {
      this._disposed = true;
      this.closeConfirmation();
      this._window.removeEventListener(WindowEvent.WINDOW_EVENT_PARENT_RESIZED, this.fitToDesktop);
      this.closeButton.removeEventListener(WindowMouseEvent.CLICK, this.onClose);
      this.blueAdoptButton.removeEventListener(WindowMouseEvent.CLICK, this.onBlueAdopt);
      this.purpleAdoptButton.removeEventListener(WindowMouseEvent.CLICK, this.onPurpleAdopt);
      this._preview.dispose();
      this._preview = null;
      this._window.dispose();
      this._window = null;
      this._controller = null;
      this._windowManager = null;
    }
  }
  get closeButton() {
    return this._window.findChildByName("header_button_close");
  }
  get blueAdoptButton() {
    return this._window.findChildByName("blue_adopt");
  }
  get purpleAdoptButton() {
    return this._window.findChildByName("purple_adopt");
  }
};
