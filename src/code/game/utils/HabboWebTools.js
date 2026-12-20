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
  static logEventLog(message) {
    try {
      this.callExternalInterface("FlashExternalInterface.logEventLog", message);
    } catch {}
  }
  static openWebPage(url, target = "") {
    if (target == null || target === "") {
      target = HabboWebTools.WINDOW_HABBO_MAIN;
    }
    if (!url) return;
    let resolvedUrl = this.resolveUrl(url);
    if (!this.isExternalInterfaceAvailable()) {
      this.navigateToURL(resolvedUrl, target);
      return;
    }
    try {
      let userAgent = this.getUserAgent();
      if (userAgent.includes("firefox") || userAgent.includes("msie")) {
        this.openWindow(resolvedUrl, target);
      } else {
        this.navigateToURL(resolvedUrl, target);
      }
    } catch {}
  }
  static openPage(url) {
    try {
      if (this.isExternalInterfaceAvailable()) {
        this.callExternalInterface("FlashExternalInterface.openPage", url);
      } else {
        this.navigateToURL(this.resolveUrl(url), HabboWebTools.WINDOW_HABBO_MAIN);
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
  static openWebPageAndMinimizeClient(url) {
    try {
      if (this.isExternalInterfaceAvailable() && this._isSpaWeb) {
        this.openPage(url);
        return;
      }
      this.navigateToURL(this.resolveUrl(url), HabboWebTools.WINDOW_HABBO_MAIN);
      if (this.isExternalInterfaceAvailable()) {
        this.callExternalInterface("FlashExternalInterface.openWebPageAndMinimizeClient", url);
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
  static openWebHabblet(habbletName, parameter = null) {
    try {
      if (this.isExternalInterfaceAvailable()) {
        this.callExternalInterface("FlashExternalInterface.openHabblet", habbletName, parameter);
        return;
      }
      let url = "";
      switch (habbletName) {
        case HabboWebTools.HABBLET_AVATARS:
          url = `${this._baseUrl}/settings/avatars`;
          break;
        case HabboWebTools.HABBLET_PRIVACY:
          url = `${this._baseUrl}/settings/privacy`;
          break;
        case HabboWebTools.HABBLET_NEWS:
          url = `${this._baseUrl}/community/category/all/1/`;
          break;
        default:
          break;
      }
      if (url.length > 0) {
        this.navigateToURL(url, HabboWebTools.WINDOW_HABBO_MAIN);
      }
    } catch {}
  }
  static closeWebHabblet(habbletName, parameter = null) {
    try {
      if (this.isExternalInterfaceAvailable()) {
        this.callExternalInterface("FlashExternalInterface.closeHabblet", habbletName, parameter);
      }
    } catch {}
  }
  static sendDisconnectToWeb(reason, reasonString) {
    try {
      if (this.isExternalInterfaceAvailable()) {
        this.callExternalInterface("FlashExternalInterface.disconnect", reason, reasonString);
      }
    } catch {}
  }
  static showGame(gameName) {
    try {
      if (this.isExternalInterfaceAvailable()) {
        this.callExternalInterface("FlashExternalGameInterface.showGame", gameName);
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
  static navigateToURL(url, target = null) {
    if (!(!url || url.length === 0)) {
      this.openWindow(url, target ?? HabboWebTools.WINDOW_SELF);
    }
  }
  static openExternalWebLink(url) {
    try {
      if (this.isExternalInterfaceAvailable()) {
        this.callExternalInterface("FlashExternalInterface.openExternalLink", this.escapeUrl(url));
      } else {
        this.navigateToURL(url, HabboWebTools.WINDOW_HABBO_MAIN);
      }
    } catch {}
  }
  static roomVisited(roomId) {
    try {
      if (this.isExternalInterfaceAvailable()) {
        this.callExternalInterface("FlashExternalInterface.roomVisited", roomId);
      }
    } catch {}
  }
  static openMinimail(path) {
    try {
      if (this.isExternalInterfaceAvailable()) {
        if (this._isSpaWeb) {
          this.callExternalInterface("FlashExternalInterface.openMinimail", path);
        } else {
          this.openWebHabblet(HabboWebTools.HABBLET_MINI_MAIL, path);
        }
      } else {
        this.openWebHabblet(HabboWebTools.HABBLET_MINI_MAIL, path);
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
  static updateFigure(figure) {
    try {
      if (this.isExternalInterfaceAvailable() && this._isSpaWeb) {
        this.callExternalInterface("FlashExternalInterface.updateFigure", figure);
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
  static resolveUrl(url) {
    if (!url || url.startsWith("http")) return url;
    let baseUrl = this._baseUrl.endsWith("/") ? this._baseUrl.slice(0, -1) : this._baseUrl;
    let path = url.startsWith("/") ? url.slice(1) : url;
    return baseUrl.length > 0 ? `${baseUrl}/${path}` : path;
  }
  static openWindow(url, target) {
    navigateToURL(new URLRequest(url), target);
  }
  static escapeUrl(url) {
    let escape = globalThis.escape;
    return escape != null ? escape(url) : encodeURIComponent(url);
  }
  static callExternalInterface(name, ...args) {
    let externalCallable = this.getExternalCallable(name);
    if (externalCallable != null) return externalCallable(...args);
  }
  static getExternalFunction(path) {
    let current = globalThis;
    for (let key of path.split(".")) {
      if (current == null || (typeof current != "object" && typeof current != "function")) return;
      current = current[key];
    }
    return current;
  }
  static getExternalCallable(path) {
    let externalFunction = this.getExternalFunction(path);
    return typeof externalFunction == "function" ? externalFunction : null;
  }
};
