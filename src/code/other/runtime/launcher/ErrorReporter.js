var ErrorReporter = class {
  static {
    __name(this, "ErrorReporter");
  }
  static activityIntervalMs = 600 * 1e3;
  static _roomSession = null;
  static _activityTimer = null;
  static rolloutJson = "";
  static _url = "";
  static lastFatalReportTime = -1 / 0;
  static lastNonFatalReportTime = -1 / 0;
  static start(appName) {
    let siteId = HotelCodeByLocale.get(appName.toLowerCase());
    let airApplicationVersion = getAirApplicationVersion();
    if (!siteId || !airApplicationVersion || airApplicationVersion === "development") {
      this._roomSession = null;
      ErrorReportStorage.userId_ = 0;
      return;
    }
    if (this._roomSession?.siteId !== siteId)
      try {
        ErrorReportStorage.startSession_(() => this.restartActivityTimer());
        let isSandbox = ["hhs1", "hhs2", "d63", "dev1", "duke"].includes(siteId);
        this._url = isSandbox
          ? "https://sandbox.habbo.com/api/public/crashes/events"
          : "https://www.habbo.com/api/public/crashes/events";
        this.rolloutJson = JSON.stringify(
          Object.fromEntries([
            ["channel", isSandbox ? "sandbox" : "production"],
            ["buildType", "release"],
          ]),
        );
        this.lastFatalReportTime = this.lastNonFatalReportTime = -1 / 0;
        this._roomSession = Object.fromEntries([
          ["siteId", siteId],
          ["client", "html"],
          ["version", airApplicationVersion],
          ["installId", installId(isSandbox ? "sandboxCrashInstall" : "crashInstall")],
          ["sessionId", generateRandomId()],
        ]);
        this.send("START");
      } catch {
        this._roomSession = null;
      }
  }
  static restartActivityTimer() {
    if (this._activityTimer !== null) {
      clearInterval(this._activityTimer);
      this._activityTimer = null;
    }
    let rounded = ErrorReportStorage.userId_;
    let roomSession = this._roomSession;
    if (!(!roomSession || !rounded)) {
      this.lastFatalReportTime = this.lastNonFatalReportTime = -1 / 0;
      this.send("ACTIVE");
      this._activityTimer = setInterval(() => {
        if (
          this._roomSession === roomSession &&
          ErrorReportStorage.userId_ === rounded &&
          !globalThis.document?.hidden &&
          navigator.onLine !== false
        ) {
          this.send("ACTIVE");
        }
      }, this.activityIntervalMs);
    }
  }
  static report(message, category, isFatal, stack) {
    let timer = getTimer();
    if (!(!this._roomSession || timer - (isFatal ? this.lastFatalReportTime : this.lastNonFatalReportTime) < 15e3)) {
      if (isFatal) {
        this.lastFatalReportTime = timer;
      } else {
        this.lastNonFatalReportTime = timer;
      }
      this.send(isFatal ? "FATAL" : "NON_FATAL", message, category, stack);
    }
  }
  static async send(kind, message = "", category = 0, stack = "") {
    try {
      let payload = { ...this._roomSession };
      payload.kind = kind;
      payload.eventId = generateRandomId();
      if (kind !== "START" && ErrorReportStorage.userId_) {
        payload.userId = String(ErrorReportStorage.userId_);
      }
      if (kind === "FATAL" || kind === "NON_FATAL") {
        payload.host = "electron";
        payload.message = message.slice(0, 512);
        payload.category = String(category);
        payload.stack = stack.slice(0, 8192);
        payload.breadcrumbs = ErrorReportStorage.breadcrumbs();
        payload.logs = ErrorReportStorage.logs();
        payload.rollout = this.rolloutJson;
        let keys = {};
        keys.authenticated = !!ErrorReportStorage.userId_;
        if (typeof globalThis.document?.hidden == "boolean") {
          keys.appState = document.hidden ? "background" : "foreground";
        }
        if (typeof navigator.onLine == "boolean") {
          keys.network = navigator.onLine ? "online" : "offline";
        }
        payload.keys = JSON.stringify(keys);
        let orientation = screen.orientation?.type?.split("-")[0];
        if (orientation === "portrait" || orientation === "landscape") {
          payload.orientation = orientation;
        }
        payload.uptimeMs = String(getTimer());
        payload.os = Capabilities.os;
        payload.runtime =
          navigator.userAgent.match(/(?:Electron|Firefox|Edg|Chrome|Version)\/[\d.]+/g)?.join(" ") ?? "Web";
        payload.screen = String(screen.width) + "x" + screen.height;
        let memory = performance.memory;
        if (memory) {
          payload.memoryMb = String(Math.round(memory.usedJSHeapSize / 1048576));
        }
      }
      let url = this._url;
      if (await getAirDesktopHost()?.crashReporter?.sendEvent?.(url, payload)) return;
      await fetch(url, {
        method: "POST",
        credentials: "omit",
        referrerPolicy: "no-referrer",
        keepalive: true,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
    } catch {}
  }
};
