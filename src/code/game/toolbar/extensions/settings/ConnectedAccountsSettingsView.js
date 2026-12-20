var ConnectedAccountsSettingsView = class {
  constructor(toolbar) {
    this._toolbar = toolbar;
    this._messages = [
      new LinkedAccountsMessageEvent((t) => {
        if (t instanceof LinkedAccountsMessageEvent) {
          this._identities = t.identities;
          this._accountsLoaded = true;
          if (this._pendingRequest === "list") {
            this._pendingRequest = null;
            this.setCaption("account_status", "");
          } else {
            if (this._pendingRequest === "refresh") {
              this._pendingRequest = null;
            }
          }
          this.refresh();
        }
      }),
      new UnlinkAccountResultMessageEvent((t) => {
        if (t instanceof UnlinkAccountResultMessageEvent && this._pendingRequest === "unlink") {
          this.onUnlinkResult(t.status);
        }
      }),
    ];
    for (let t of this._messages) this._toolbar.communicationManager.addHabboConnectionMessageEvent(t);
  }
  static {
    __name(this, "ConnectedAccountsSettingsView");
  }
  _messages;
  _window = null;
  _accounts = null;
  _rowTemplate = null;
  _identitiesByUnlinkButton = new Map();
  _confirm = null;
  _identities = [];
  _accountsLoaded = false;
  _pendingRequest = null;
  open() {
    if (this._window != null) {
      this._window.activate();
      return;
    }
    let assetByName = this._toolbar.assets.getAssetByName("me_menu_account_connections_xml");
    if (!(assetByName instanceof XmlAsset) || !(assetByName.content instanceof xmlFactory)) return;
    let t = this._toolbar.windowManager.buildFromXML(assetByName.content);
    if (t != null) {
      this._window = t;
      this._accounts = t.findChildByName("accounts");
      this._rowTemplate = this._accounts?.removeListItemAt(0) ?? null;
      t.caption = this.localize("memenu.settings.accounts.title", "Connected accounts");
      t.procedure = this.onWindowEvent;
      this.setCaption("methods_heading", this.localize("settings.identification.signin_methods", "Sign-in methods"));
      this.setCaption(
        "account_empty",
        this.localize("memenu.settings.accounts.none", "No Google or Facebook accounts linked"),
      );
      this.setCaption(
        "account_help",
        this.localize("memenu.settings.accounts.link_mobile", "Use the Habbo mobile app to link Google or Facebook."),
      );
      this.requestLinkedAccounts();
      t.center();
      t.activate();
    }
  }
  dispose() {
    this.close();
    for (let e of this._messages) this._toolbar.communicationManager.removeHabboConnectionMessageEvent(e);
    this._identities = [];
  }
  close() {
    this._confirm?.dispose();
    this._confirm = null;
    this._window?.dispose();
    this._window = null;
    this._accounts = null;
    this._rowTemplate?.dispose();
    this._rowTemplate = null;
    this._identitiesByUnlinkButton.clear();
  }
  localize(e, t) {
    return this._toolbar.localization?.getLocalization(e, t) ?? t;
  }
  setCaption(e, t) {
    let childByName = this._window?.findChildByName(e);
    if (childByName != null) {
      childByName.caption = t;
    }
  }
  refresh() {
    let accounts = this._accounts;
    let rowTemplate = this._rowTemplate;
    if (accounts == null || rowTemplate == null) return;
    let scrollV = accounts.scrollV;
    accounts.destroyListItems();
    this._identitiesByUnlinkButton.clear();
    for (let o of this._identities) {
      let d = rowTemplate.clone();
      let childByName = d.findChildByName("provider");
      let childByName2 = d.findChildByName("email");
      let childByName3 = d.findChildByName("unlink");
      if (childByName != null) {
        childByName.caption = this.getProviderName(o.provider);
        if (o.email === "") {
          childByName.y = 19;
        }
      }
      if (childByName2 != null) {
        childByName2.caption = o.email;
      }
      let b = d.findChildByName("google_icon");
      let _ = d.findChildByName("facebook_icon");
      if (o.provider === LinkedAccountProvider.GOOGLE && b != null) {
        let assetByName = this._toolbar.assets.getAssetByName("account_provider_google_png");
        if (assetByName instanceof BitmapDataAsset && assetByName.content instanceof BitmapData) {
          b.disposesBitmap = false;
          b.bitmap = assetByName.content;
          b.visible = true;
        }
      } else if (_ != null) {
        _.visible = true;
      }
      if (childByName3 != null) {
        childByName3.caption = this.localize("settings.identification.unlink_action", "Unlink");
        if (!this._accountsLoaded || this._pendingRequest != null) {
          childByName3.disable();
        }
        this._identitiesByUnlinkButton.set(childByName3, o);
      }
      accounts.addListItem(d);
    }
    let width = accounts.visibleRegion.width;
    for (let i = 0; i < accounts.numListItems; i++) {
      let d = accounts.getListItemAt(i);
      if (d != null) {
        d.width = width;
      }
    }
    accounts.arrangeListItems();
    accounts.scrollV = scrollV;
    let childByName = this._window?.findChildByName("account_empty");
    if (childByName != null) {
      childByName.visible = this._accountsLoaded && this._identities.length === 0 && this._pendingRequest == null;
    }
  }
  getProviderName(e) {
    return e === LinkedAccountProvider.GOOGLE ? "Google" : "Facebook";
  }
  requestLinkedAccounts() {
    if (this._pendingRequest !== "unlink") {
      let connection = this._toolbar.communicationManager.connection;
      this._accountsLoaded = false;
      this._pendingRequest = "list";
      this.setCaption(
        "account_status",
        this.localize("memenu.settings.accounts.loading", "Loading linked accounts\u2026"),
      );
      if (connection?.send(new GetLinkedAccountsMessageComposer()) !== true) {
        this._pendingRequest = null;
        this.setCaption(
          "account_status",
          this.localize("memenu.settings.accounts.unavailable", "Connected accounts are unavailable."),
        );
      }
    }
    this.refresh();
  }
  onWindowEvent = __name((e, t) => {
    if (!(e instanceof WindowEvent) || e.type !== WindowMouseEvent.CLICK || typeof t != "object" || t == null) return;
    if ("name" in t && t.name === "header_button_close") {
      this.close();
      return;
    }
    let r = this._identitiesByUnlinkButton.get(t);
    if (r != null) {
      this.confirmUnlink(r);
    }
  }, "onWindowEvent");
  confirmUnlink(e) {
    if (!this._accountsLoaded || this._pendingRequest != null || this._confirm != null) return;
    let t = this.localize(
      "memenu.settings.accounts.unlink_confirm",
      "Unlink the %provider% sign-in method from your Habbo account?",
    ).replace("%provider%", this.getProviderName(e.provider));
    this._confirm = this._toolbar.windowManager.confirmWithModal(
      this.localize("memenu.settings.accounts.unlink_title", "Unlink account"),
      t,
      HabboAlertDialogFlag.BUTTON_OK |
        HabboAlertDialogFlag.BUTTON_CANCEL |
        HabboAlertDialogFlag.TEXT_TITLE |
        HabboAlertDialogFlag.TEXT_SUMMARY,
      (r, a) => {
        if (
          !(a instanceof WindowEvent) ||
          (r.dispose(), (this._confirm = null), a.type !== WindowEvent.WINDOW_EVENT_OK || !this._identities.includes(e))
        )
          return;
        let connection = this._toolbar.communicationManager.connection;
        this._pendingRequest = "unlink";
        this.setCaption("account_status", "");
        if (connection?.send(new UnlinkAccountMessageComposer(e)) !== true) {
          this.onUnlinkResult(null);
          return;
        }
        this.refresh();
      },
    );
  }
  onUnlinkResult(event) {
    this._pendingRequest = event === LinkedAccountStatus.SUCCESS ? "refresh" : null;
    let t;
    switch (event) {
      case LinkedAccountStatus.SUCCESS:
        t = this.localize("memenu.settings.accounts.unlink_success", "The account was unlinked.");
        break;
      case LinkedAccountStatus.SAFETY_LOCKED:
        t = this.localize(
          "memenu.settings.accounts.unlink_locked",
          "Unlock your account before unlinking a sign-in method.",
        );
        break;
      case LinkedAccountStatus.LAST_AUTHENTICATION_METHOD:
        t = this.localize(
          "memenu.settings.accounts.unlink_last",
          "Add a second sign-in method before unlinking this one.",
        );
        break;
      default:
        t = this.localize("memenu.settings.accounts.unlink_failed", "The account could not be unlinked.");
        break;
    }
    this.setCaption("account_status", t);
    this.refresh();
  }
};
