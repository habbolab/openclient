var HabboWebTools = class HabboWebTools {
  static {
    __name(this, "HabboWebTools");
  }
  static GOTO_ROOM_FROM_WEB_CALLBACK = "openroom";
  static HABBLET_AVATARS = "avatars";
  static HABBLET_MINI_MAIL = "minimail";
  static HABBLET_NEWS = "news";
  static HABBLET_PRIVACY = "privacy";
  static HABBLET_ROOM_ENTER_AD = "roomenterad";
  static OPEN_INTERNAL_LINK_FROM_WEB_CALLBACK = "openlink";
  static ADVERTISEMENT = "advertisement";
  static WINDOW_HABBO_MAIN = "habboMain";
  static WINDOW_SELF = "_self";
  static _isSpaWeb = false;
  static _baseUrl = "";
  static set isSpaWeb(isSpaWeb) {
    this._isSpaWeb = isSpaWeb;
  }
  static set baseUrl(baseUrl) {
    this._baseUrl = baseUrl;
  }
  static get baseUrl() {
    return this._baseUrl;
  }
  static logEventLog(e) {
    try {
      this.callExternalInterface("FlashExternalInterface.logEventLog", e);
    } catch {}
  }
  static openWebPage(e, t = "") {
    if (t == null || t === "") {
      t = HabboWebTools.WINDOW_HABBO_MAIN;
    }
    if (!e) return;
    let r = this.resolveUrl(e);
    if (!this.isExternalInterfaceAvailable()) {
      this.navigateToURL(r, t);
      return;
    }
    try {
      let userAgent = this.getUserAgent();
      if (userAgent.includes("firefox") || userAgent.includes("msie")) {
        this.openWindow(r, t);
      } else {
        this.navigateToURL(r, t);
      }
    } catch {}
  }
  static openPage(e) {
    try {
      if (this.isExternalInterfaceAvailable()) {
        this.callExternalInterface("FlashExternalInterface.openPage", e);
      } else {
        this.navigateToURL(this.resolveUrl(e), HabboWebTools.WINDOW_HABBO_MAIN);
      }
    } catch {}
  }
  static sendHeartBeat() {
    try {
      if (this.isExternalInterfaceAvailable()) {
        this.callExternalInterface("FlashExternalInterface.heartBeat");
      }
    } catch {}
  }
  static openWebPageAndMinimizeClient(e) {
    try {
      if (this.isExternalInterfaceAvailable() && this._isSpaWeb) {
        this.openPage(e);
        return;
      }
      this.navigateToURL(this.resolveUrl(e), HabboWebTools.WINDOW_HABBO_MAIN);
      if (this.isExternalInterfaceAvailable()) {
        this.callExternalInterface("FlashExternalInterface.openWebPageAndMinimizeClient", e);
      }
    } catch {}
  }
  static closeWebPageAndRestoreClient() {
    try {
      if (this.isExternalInterfaceAvailable()) {
        this.callExternalInterface("FlashExternalInterface.closeWebPageAndRestoreClient");
      }
    } catch {}
  }
  static openWebHabblet(e, t = null) {
    try {
      if (this.isExternalInterfaceAvailable()) {
        this.callExternalInterface("FlashExternalInterface.openHabblet", e, t);
        return;
      }
      let r = "";
      switch (e) {
        case HabboWebTools.HABBLET_AVATARS:
          r = `${this._baseUrl}/settings/avatars`;
          break;
        case HabboWebTools.HABBLET_PRIVACY:
          r = `${this._baseUrl}/settings/privacy`;
          break;
        case HabboWebTools.HABBLET_NEWS:
          r = `${this._baseUrl}/community/category/all/1/`;
          break;
        default:
          break;
      }
      if (r.length > 0) {
        this.navigateToURL(r, HabboWebTools.WINDOW_HABBO_MAIN);
      }
    } catch {}
  }
  static closeWebHabblet(e, t = null) {
    try {
      if (this.isExternalInterfaceAvailable()) {
        this.callExternalInterface("FlashExternalInterface.closeHabblet", e, t);
      }
    } catch {}
  }
  static sendDisconnectToWeb(e, t) {
    try {
      if (this.isExternalInterfaceAvailable()) {
        this.callExternalInterface("FlashExternalInterface.disconnect", e, t);
      }
    } catch {}
  }
  static showGame(e) {
    try {
      if (this.isExternalInterfaceAvailable()) {
        this.callExternalInterface("FlashExternalGameInterface.showGame", e);
      }
    } catch {}
  }
  static hideGame() {
    try {
      if (this.isExternalInterfaceAvailable()) {
        this.callExternalInterface("FlashExternalGameInterface.hideGame");
      }
    } catch {}
  }
  static navigateToURL(e, t = null) {
    if (!(!e || e.length === 0)) {
      this.openWindow(e, t ?? HabboWebTools.WINDOW_SELF);
    }
  }
  static openExternalWebLink(e) {
    try {
      if (this.isExternalInterfaceAvailable()) {
        this.callExternalInterface("FlashExternalInterface.openExternalLink", this.escapeUrl(e));
      } else {
        this.navigateToURL(e, HabboWebTools.WINDOW_HABBO_MAIN);
      }
    } catch {}
  }
  static roomVisited(e) {
    try {
      if (this.isExternalInterfaceAvailable()) {
        this.callExternalInterface("FlashExternalInterface.roomVisited", e);
      }
    } catch {}
  }
  static openMinimail(e) {
    try {
      if (this.isExternalInterfaceAvailable()) {
        if (this._isSpaWeb) {
          this.callExternalInterface("FlashExternalInterface.openMinimail", e);
        } else {
          this.openWebHabblet(HabboWebTools.HABBLET_MINI_MAIL, e);
        }
      } else {
        this.openWebHabblet(HabboWebTools.HABBLET_MINI_MAIL, e);
      }
    } catch {}
  }
  static openNews() {
    try {
      if (this.isExternalInterfaceAvailable()) {
        if (this._isSpaWeb) {
          this.callExternalInterface("FlashExternalInterface.openNews");
        } else {
          this.openWebHabblet(HabboWebTools.HABBLET_NEWS);
        }
      } else {
        this.openWebHabblet(HabboWebTools.HABBLET_NEWS);
      }
    } catch {}
  }
  static closeNews() {
    try {
      if (this.isExternalInterfaceAvailable()) {
        if (this._isSpaWeb) {
          this.callExternalInterface("FlashExternalInterface.closeNews");
        } else {
          this.closeWebHabblet(HabboWebTools.HABBLET_NEWS);
        }
      } else {
        this.closeWebHabblet(HabboWebTools.HABBLET_NEWS);
      }
    } catch {}
  }
  static openAvatars() {
    try {
      if (this.isExternalInterfaceAvailable()) {
        if (this._isSpaWeb) {
          this.callExternalInterface("FlashExternalInterface.openAvatars");
        } else {
          this.openWebHabblet(HabboWebTools.HABBLET_AVATARS);
        }
      } else {
        this.openWebHabblet(HabboWebTools.HABBLET_AVATARS);
      }
    } catch {}
  }
  static openPrivacy() {
    this.openWebHabblet(HabboWebTools.HABBLET_PRIVACY);
  }
  static openRoomEnterAd() {
    try {
      if (this.isExternalInterfaceAvailable()) {
        if (this._isSpaWeb) {
          this.callExternalInterface("FlashExternalInterface.openRoomEnterAd");
        } else {
          this.openWebHabblet(HabboWebTools.HABBLET_ROOM_ENTER_AD, "");
        }
      } else {
        this.openWebHabblet(HabboWebTools.HABBLET_ROOM_ENTER_AD, "");
      }
    } catch {}
  }
  static updateFigure(e) {
    try {
      if (this.isExternalInterfaceAvailable() && this._isSpaWeb) {
        this.callExternalInterface("FlashExternalInterface.updateFigure", e);
      }
    } catch {}
  }
  static logoutFromWeb() {
    try {
      if (this.isExternalInterfaceAvailable()) {
        this.callExternalInterface("FlashExternalInterface.logout");
      }
    } catch {}
  }
  static isExternalInterfaceAvailable() {
    let externalFunction = this.getExternalFunction("FlashExternalInterface.available");
    return externalFunction == null ? this.getExternalFunction("FlashExternalInterface") != null : !!externalFunction;
  }
  static getUserAgent() {
    return typeof navigator < "u" ? navigator.userAgent.toLowerCase() : "";
  }
  static resolveUrl(e) {
    if (!e || e.startsWith("http")) return e;
    let t = this._baseUrl.endsWith("/") ? this._baseUrl.slice(0, -1) : this._baseUrl;
    let r = e.startsWith("/") ? e.slice(1) : e;
    return t.length > 0 ? `${t}/${r}` : r;
  }
  static openWindow(e, t) {
    navigateToURL(new URLRequest(e), t);
  }
  static escapeUrl(e) {
    let escape = globalThis.escape;
    return escape != null ? escape(e) : encodeURIComponent(e);
  }
  static callExternalInterface(e, ...t) {
    let externalCallable = this.getExternalCallable(e);
    if (externalCallable != null) return externalCallable(...t);
  }
  static getExternalFunction(e) {
    let t = globalThis;
    for (let r of e.split(".")) {
      if (t == null || (typeof t != "object" && typeof t != "function")) return;
      t = t[r];
    }
    return t;
  }
  static getExternalCallable(e) {
    let externalFunction = this.getExternalFunction(e);
    return typeof externalFunction == "function" ? externalFunction : null;
  }
};
