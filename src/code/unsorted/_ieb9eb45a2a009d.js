var _ieb9eb45a2a009d = class {
  static {
    __name(this, "_ieb9eb45a2a009d");
  }
  static _roomSession = null;
  static _url = "";
  static _r7e1e972a4c1711 = -1 / 0;
  static _r5c3824567e5751 = -1 / 0;
  static start(e) {
    let t = __tzr.get(e.toLowerCase());
    let airApplicationVersion = getAirApplicationVersion();
    if (!t || !airApplicationVersion || airApplicationVersion === "development") {
      this._roomSession = null;
      return;
    }
    if (this._roomSession?.siteId !== t)
      try {
        let a = ["hhs1", "hhs2", "d63", "dev1", "duke"].includes(t);
        this._url = a
          ? "https://sandbox.habbo.com/api/public/crashes/events"
          : "https://www.habbo.com/api/public/crashes/events";
        this._r7e1e972a4c1711 = this._r5c3824567e5751 = -1 / 0;
        this._roomSession = Object.fromEntries([
          ["siteId", t],
          ["client", "html"],
          ["version", airApplicationVersion],
          ["installId", installId(a ? "sandboxCrashInstall" : "crashInstall")],
          ["sessionId", _i9b2d00ade8df72()],
        ]);
        ErrorReportStorage._r6f32edbea1094d();
        this.send("START");
      } catch {
        this._roomSession = null;
      }
  }
  static report(e, t, r, a) {
    let timer = getTimer();
    if (!(!this._roomSession || timer - (r ? this._r7e1e972a4c1711 : this._r5c3824567e5751) < 15e3)) {
      if (r) {
        this._r7e1e972a4c1711 = timer;
      } else {
        this._r5c3824567e5751 = timer;
      }
      this.send(r ? "FATAL" : "NON_FATAL", e, t, a);
    }
  }
  static async send(e, t = "", r = 0, a = "") {
    try {
      let n = { ...this._roomSession };
      n.kind = e;
      n.eventId = _i9b2d00ade8df72();
      if (e !== "START") {
        if (ErrorReportStorage._rfd62035cc7c4f4) {
          n.userId = String(ErrorReportStorage._rfd62035cc7c4f4);
        }
        n.host = "electron";
        n.message = t.slice(0, 512);
        n.category = String(r);
        n.stack = a.slice(0, 8192);
        n.breadcrumbs = ErrorReportStorage.breadcrumbs();
        n.uptimeMs = String(getTimer());
        n.os = Capabilities.os;
        n.runtime = navigator.userAgent.match(/(?:Electron|Firefox|Edg|Chrome|Version)\/[\d.]+/g)?.join(" ") ?? "Web";
        n.screen = String(screen.width) + "x" + screen.height;
        let memory = performance.memory;
        if (memory) {
          n.memoryMb = String(Math.round(memory.usedJSHeapSize / 1048576));
        }
      }
      let url = this._url;
      if (await getAirDesktopHost()?._r8088257f465fda?._r00d444e6072e5f?.(url, n)) return;
      await fetch(url, {
        method: "POST",
        credentials: "omit",
        referrerPolicy: "no-referrer",
        keepalive: true,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(n),
      });
    } catch {}
  }
};
