var ConnectedAccountsSettingsView = class {
  constructor(toolbar) {
    this._toolbar = toolbar;
    this._messages = [
      new LinkedAccountsMessageEvent((event) => {
        if (event instanceof LinkedAccountsMessageEvent) {
          this._identities = event.identities;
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
      new UnlinkAccountResultMessageEvent((event) => {
        if (event instanceof UnlinkAccountResultMessageEvent && this._pendingRequest === "unlink") {
          this.onUnlinkResult(event.status);
        }
      }),
    ];
    for (let messageEvent of this._messages)
      this._toolbar.communicationManager.addHabboConnectionMessageEvent(messageEvent);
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
    let menuAccountConnectionsXml = this._toolbar.assets.getAssetByName("me_menu_account_connections_xml");
    if (!(menuAccountConnectionsXml instanceof XmlAsset) || !(menuAccountConnectionsXml.content instanceof xmlFactory))
      return;
    let settingsWindow = this._toolbar.windowManager.buildFromXML(menuAccountConnectionsXml.content);
    if (settingsWindow != null) {
      this._window = settingsWindow;
      this._accounts = settingsWindow.findChildByName("accounts");
      this._rowTemplate = this._accounts?.removeListItemAt(0) ?? null;
      settingsWindow.caption = this.localize("memenu.settings.accounts.title", "Connected accounts");
      settingsWindow.procedure = this.onWindowEvent;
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
      settingsWindow.center();
      settingsWindow.activate();
    }
  }
  dispose() {
    this.close();
    for (let messageEvent of this._messages)
      this._toolbar.communicationManager.removeHabboConnectionMessageEvent(messageEvent);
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
  localize(key, defaultValue) {
    return this._toolbar.localization?.getLocalization(key, defaultValue) ?? defaultValue;
  }
  setCaption(name, caption) {
    let element = this._window?.findChildByName(name);
    if (element != null) {
      element.caption = caption;
    }
  }
  refresh() {
    let accounts = this._accounts;
    let rowTemplate = this._rowTemplate;
    if (accounts == null || rowTemplate == null) return;
    let scrollV = accounts.scrollV;
    accounts.destroyListItems();
    this._identitiesByUnlinkButton.clear();
    for (let identity of this._identities) {
      let row = rowTemplate.clone();
      let provider = row.findChildByName("provider");
      let email = row.findChildByName("email");
      let unlink = row.findChildByName("unlink");
      if (provider != null) {
        provider.caption = this.getProviderName(identity.provider);
        if (identity.email === "") {
          provider.y = 19;
        }
      }
      if (email != null) {
        email.caption = identity.email;
      }
      let googleIcon = row.findChildByName("google_icon");
      let facebookIcon = row.findChildByName("facebook_icon");
      if (identity.provider === LinkedAccountProvider.GOOGLE && googleIcon != null) {
        let accountProviderGooglePng = this._toolbar.assets.getAssetByName("account_provider_google_png");
        if (
          accountProviderGooglePng instanceof BitmapDataAsset &&
          accountProviderGooglePng.content instanceof BitmapData
        ) {
          googleIcon.disposesBitmap = false;
          googleIcon.bitmap = accountProviderGooglePng.content;
          googleIcon.visible = true;
        }
      } else if (facebookIcon != null) {
        facebookIcon.visible = true;
      }
      if (unlink != null) {
        unlink.caption = this.localize("settings.identification.unlink_action", "Unlink");
        if (!this._accountsLoaded || this._pendingRequest != null) {
          unlink.disable();
        }
        this._identitiesByUnlinkButton.set(unlink, identity);
      }
      accounts.addListItem(row);
    }
    let width = accounts.visibleRegion.width;
    for (let i = 0; i < accounts.numListItems; i++) {
      let listItem = accounts.getListItemAt(i);
      if (listItem != null) {
        listItem.width = width;
      }
    }
    accounts.arrangeListItems();
    accounts.scrollV = scrollV;
    let accountEmpty = this._window?.findChildByName("account_empty");
    if (accountEmpty != null) {
      accountEmpty.visible = this._accountsLoaded && this._identities.length === 0 && this._pendingRequest == null;
    }
  }
  getProviderName(provider) {
    return provider === LinkedAccountProvider.GOOGLE ? "Google" : "Facebook";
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
  onWindowEvent = __name((event, target) => {
    if (
      !(event instanceof WindowEvent) ||
      event.type !== WindowMouseEvent.CLICK ||
      typeof target != "object" ||
      target == null
    )
      return;
    if ("name" in target && target.name === "header_button_close") {
      this.close();
      return;
    }
    let identity = this._identitiesByUnlinkButton.get(target);
    if (identity != null) {
      this.confirmUnlink(identity);
    }
  }, "onWindowEvent");
  confirmUnlink(identity) {
    if (!this._accountsLoaded || this._pendingRequest != null || this._confirm != null) return;
    let message = this.localize(
      "memenu.settings.accounts.unlink_confirm",
      "Unlink the %provider% sign-in method from your Habbo account?",
    ).replace("%provider%", this.getProviderName(identity.provider));
    this._confirm = this._toolbar.windowManager.confirmWithModal(
      this.localize("memenu.settings.accounts.unlink_title", "Unlink account"),
      message,
      HabboAlertDialogFlag.BUTTON_OK |
        HabboAlertDialogFlag.BUTTON_CANCEL |
        HabboAlertDialogFlag.TEXT_TITLE |
        HabboAlertDialogFlag.TEXT_SUMMARY,
      (dialog, event) => {
        if (
          !(event instanceof WindowEvent) ||
          (dialog.dispose(),
          (this._confirm = null),
          event.type !== WindowEvent.WINDOW_EVENT_OK || !this._identities.includes(identity))
        )
          return;
        let connection = this._toolbar.communicationManager.connection;
        this._pendingRequest = "unlink";
        this.setCaption("account_status", "");
        if (connection?.send(new UnlinkAccountMessageComposer(identity)) !== true) {
          this.onUnlinkResult(null);
          return;
        }
        this.refresh();
      },
    );
  }
  onUnlinkResult(event) {
    this._pendingRequest = event === LinkedAccountStatus.SUCCESS ? "refresh" : null;
    let message;
    switch (event) {
      case LinkedAccountStatus.SUCCESS:
        message = this.localize("memenu.settings.accounts.unlink_success", "The account was unlinked.");
        break;
      case LinkedAccountStatus.SAFETY_LOCKED:
        message = this.localize(
          "memenu.settings.accounts.unlink_locked",
          "Unlock your account before unlinking a sign-in method.",
        );
        break;
      case LinkedAccountStatus.LAST_AUTHENTICATION_METHOD:
        message = this.localize(
          "memenu.settings.accounts.unlink_last",
          "Add a second sign-in method before unlinking this one.",
        );
        break;
      default:
        message = this.localize("memenu.settings.accounts.unlink_failed", "The account could not be unlinked.");
        break;
    }
    this.setCaption("account_status", message);
    this.refresh();
  }
};
