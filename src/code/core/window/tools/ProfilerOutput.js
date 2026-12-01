var ProfilerOutput = class ProfilerOutput {
  constructor(e, t, r) {
    this._windowManager = t;
    this._windowRenderer = r;
    this._core = e;
  }
  static {
    __name(this, "ProfilerOutput");
  }
  static ZERO_POINT = new FlashPoint();
  static _profilerDialogXmlProvider = null;
  static _profilerTaskXmlProvider = null;
  _disposed = false;
  _profilerComponent = null;
  _window = null;
  _memoryTracking = false;
  _windowToTaskMap = new HabboMap();
  _core;
  get caption() {
    return "Component Profiler";
  }
  get disposed() {
    return this._disposed;
  }
  get visible() {
    return this._window?.visible ?? false;
  }
  set visible(e) {
    if (!this._window && e) {
      let t = this.profiler_dialog_xml();
      let r = new xmlFactory(t.readUTFBytes(t.length));
      this._window = this._windowManager.buildFromXML(r, 2);
      this._window.procedure = this.profilerWindowEventProc;
      this._window.findChildByName("header").caption =
        `${ProfilerOutput.padAlign("task", 28)}|${ProfilerOutput.padAlign("#rounds", 8)}|${ProfilerOutput.padAlign("latest ms", 8)}|${ProfilerOutput.padAlign("total ms", 8)}|`;
      this._window.findChildByName("footer").caption = "<- Click to enable bitmap memory tracking";
      this._window.findChildByName("footer").textColor = 4284900966;
    }
    if (this._window) {
      if (e) {
        this._window.activate();
        this._core.setProfilerMode(true);
        this._core.queueInterface(new IIDProfilerForProfilerOutput(), (t, r) => {
          this.profiler = r;
        });
        return;
      }
      this._core.setProfilerMode(false);
      this._window.dispose();
      this._window = null;
    }
  }
  set profiler(e) {
    if (this._profilerComponent) {
      this._profilerComponent.removeStopEventListener(this.refresh);
      this._profilerComponent = null;
    }
    if (e) {
      this._profilerComponent = e;
      this._profilerComponent.addStopEventListener(this.refresh);
    }
  }
  get profiler() {
    return this._profilerComponent;
  }
  dispose() {
    if (!this._disposed) {
      this._window?.dispose();
      this._window = null;
      this._profilerComponent?.removeStopEventListener(this.refresh);
      this._profilerComponent = null;
      this._windowManager = null;
      this._windowRenderer = null;
      this._windowToTaskMap.dispose();
      this._windowToTaskMap = null;
      this._disposed = true;
    }
  }
  profilerWindowEventProc = __name((e, t) => {
    if (e.type === WindowMouseEvent.CLICK) {
      if (t.tags.indexOf("close") > -1) {
        this.visible = false;
      } else {
        if (t.name === "button_gc") {
          this._profilerComponent?.gc();
        }
      }
    }
    if (t.name === "footer_enable_toggle" && this._window) {
      let r = this._window.findChildByName("footer");
      if (e.type === WindowEvent.WINDOW_EVENT_SELECTED) {
        this._memoryTracking = true;
        r.textColor = 4278190080;
      } else {
        if (e.type === WindowEvent.WINDOW_EVENT_UNSELECTED) {
          this._memoryTracking = false;
          r.textColor = 4284900966;
        }
      }
    }
  }, "profilerWindowEventProc");
  refresh = __name((e) => {
    if (!this._window || !this._profilerComponent) return;
    this._windowToTaskMap.reset();
    let t = this._profilerComponent.getProfilerAgentsInArray();
    let r = this._window.findChildByName("list");
    let a = 0;
    for (; t.length > 0;) a = this.recursiveRedraw(t.pop(), r, a, 0);
    if (this._memoryTracking) {
      this._window.findChildByName("footer").caption =
        `Assets - Libraries: ${this._profilerComponent.numAssetLibraryInstances} Bitmaps: ${this._profilerComponent.numBitmapAssetInstances} / ${this._profilerComponent.numAllocatedBitmapDataBytes} bytes 
Tracked bitmap data: ${this._profilerComponent.numTrackedBitmapDataInstances} / ${this._profilerComponent.numTrackedBitmapDataBytes} bytes`;
    }
  }, "refresh");
  recursiveRedraw(e, t, r, a) {
    let s;
    if (r >= t.numListItems) {
      s = this.createListItem(t);
    } else {
      s = t.getListItemAt(r);
    }
    let o = e.name;
    if (a > 0) {
      o = ProfilerOutput.padAlign(o, a + o.length, "-", true);
    }
    let d = s.findChildByName("text");
    d.caption = `${ProfilerOutput.padAlign(o, 28)}|${ProfilerOutput.padAlign(String(e.rounds), 8, " ", true)}|${ProfilerOutput.padAlign(String(e.latest), 8, " ", true)}|${ProfilerOutput.padAlign(String(e.total), 8, " ", true)}|\r`;
    s.findChildByName("caption").caption = e.caption;
    s.findChildByName("check").setStateFlag(WindowState.WINDOW_STATE_SELECTED, !e.paused);
    this._windowToTaskMap.add(s, e);
    if (!e.paused) {
      this.refreshBitmapImage(s.findChildByName("canvas"), e);
    }
    r++;
    for (let c = 0; c < e.numSubTasks; c++) r = this.recursiveRedraw(e.getSubTaskAt(c), t, r, a + 1);
    return r;
  }
  refreshBitmapImage(e, t) {
    let r = e.bitmap;
    if (r == null) {
      r = new BitmapData(e.width, e.height, false, 4294967295);
      e.bitmap = r;
    }
    let a = r.rect;
    let s = t.latest;
    let o = s > r.height ? r.height : s;
    a.x += 1;
    a.width -= 1;
    r.copyPixels(r, a, ProfilerOutput.ZERO_POINT);
    a.x += a.width - 2;
    a.y += a.height - o;
    a.width = 1;
    a.height = o;
    r.fillRect(a, s > r.height ? 4294901760 : 4278190335);
    e.invalidate();
  }
  createListItem(e) {
    let t = this.profiler_task_xml();
    let r = new xmlFactory(t.readUTFBytes(t.length));
    let a = this._windowManager.buildFromXML(r, 2);
    e.addListItem(a);
    a.findChildByName("check").addEventListener(WindowMouseEvent.CLICK, this.onCheckMouseClick);
    return a;
  }
  onCheckMouseClick = __name((e) => {
    let t = e.window;
    let r = this._windowToTaskMap.getValue(t.parent);
    if (r) {
      r.paused = !t.getStateFlag(WindowState.WINDOW_STATE_SELECTED);
    }
  }, "onCheckMouseClick");
  static padAlign(e, t, r = " ", a = false) {
    let s = t - e.length;
    if (s <= 0) return e.substring(0, t);
    let o = "";
    for (let d = 0; d < s; d++) o += r;
    return a ? o + e : e + o;
  }
  profiler_dialog_xml() {
    let e = ProfilerOutput._profilerDialogXmlProvider;
    return e ? e() : new ByteArray();
  }
  profiler_task_xml() {
    let e = ProfilerOutput._profilerTaskXmlProvider;
    return e ? e() : new ByteArray();
  }
};
var IIDProfilerForProfilerOutput = class {
  static {
    __name(this, "IIDProfilerForProfilerOutput");
  }
};
