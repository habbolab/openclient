var ProfilerOutput = class ProfilerOutput {
  constructor(core, windowManager, windowRenderer) {
    this._windowManager = windowManager;
    this._windowRenderer = windowRenderer;
    this._core = core;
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
        this._core.queueInterface(new IIDProfilerForProfilerOutput(), (t, profiler) => {
          this.profiler = profiler;
        });
        return;
      }
      this._core.setProfilerMode(false);
      this._window.dispose();
      this._window = null;
    }
  }
  set profiler(profilerComponent) {
    if (this._profilerComponent) {
      this._profilerComponent.removeStopEventListener(this.refresh);
      this._profilerComponent = null;
    }
    if (profilerComponent) {
      this._profilerComponent = profilerComponent;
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
      let childByName = this._window.findChildByName("footer");
      if (e.type === WindowEvent.WINDOW_EVENT_SELECTED) {
        this._memoryTracking = true;
        childByName.textColor = 4278190080;
      } else {
        if (e.type === WindowEvent.WINDOW_EVENT_UNSELECTED) {
          this._memoryTracking = false;
          childByName.textColor = 4284900966;
        }
      }
    }
  }, "profilerWindowEventProc");
  refresh = __name((e) => {
    if (!this._window || !this._profilerComponent) return;
    this._windowToTaskMap.reset();
    let profilerAgentsInArray = this._profilerComponent.getProfilerAgentsInArray();
    let childByName = this._window.findChildByName("list");
    let a = 0;
    for (; profilerAgentsInArray.length > 0;) a = this.recursiveRedraw(profilerAgentsInArray.pop(), childByName, a, 0);
    if (this._memoryTracking) {
      this._window.findChildByName("footer").caption =
        `Assets - Libraries: ${this._profilerComponent.numAssetLibraryInstances} Bitmaps: ${this._profilerComponent.numBitmapAssetInstances} / ${this._profilerComponent.numAllocatedBitmapDataBytes} bytes 
Tracked bitmap data: ${this._profilerComponent.numTrackedBitmapDataInstances} / ${this._profilerComponent.numTrackedBitmapDataBytes} bytes`;
    }
  }, "refresh");
  recursiveRedraw(profilerAgentTask, itemListWindow, r, a) {
    let s;
    if (r >= itemListWindow.numListItems) {
      s = this.createListItem(itemListWindow);
    } else {
      s = itemListWindow.getListItemAt(r);
    }
    let o = profilerAgentTask.name;
    if (a > 0) {
      o = ProfilerOutput.padAlign(o, a + o.length, "-", true);
    }
    let childByName = s.findChildByName("text");
    childByName.caption = `${ProfilerOutput.padAlign(o, 28)}|${ProfilerOutput.padAlign(String(profilerAgentTask.rounds), 8, " ", true)}|${ProfilerOutput.padAlign(String(profilerAgentTask.latest), 8, " ", true)}|${ProfilerOutput.padAlign(String(profilerAgentTask.total), 8, " ", true)}|\r`;
    s.findChildByName("caption").caption = profilerAgentTask.caption;
    s.findChildByName("check").setStateFlag(WindowState.WINDOW_STATE_SELECTED, !profilerAgentTask.paused);
    this._windowToTaskMap.add(s, profilerAgentTask);
    if (!profilerAgentTask.paused) {
      this.refreshBitmapImage(s.findChildByName("canvas"), profilerAgentTask);
    }
    r++;
    for (let i = 0; i < profilerAgentTask.numSubTasks; i++)
      r = this.recursiveRedraw(profilerAgentTask.getSubTaskAt(i), itemListWindow, r, a + 1);
    return r;
  }
  refreshBitmapImage(bitmapWrapperController, profilerAgentTask) {
    let r = bitmapWrapperController.bitmap;
    if (r == null) {
      r = new BitmapData(bitmapWrapperController.width, bitmapWrapperController.height, false, 4294967295);
      bitmapWrapperController.bitmap = r;
    }
    let rect = r.rect;
    let latest = profilerAgentTask.latest;
    let o = latest > r.height ? r.height : latest;
    rect.x += 1;
    rect.width -= 1;
    r.copyPixels(r, rect, ProfilerOutput.ZERO_POINT);
    rect.x += rect.width - 2;
    rect.y += rect.height - o;
    rect.width = 1;
    rect.height = o;
    r.fillRect(rect, latest > r.height ? 4294901760 : 4278190335);
    bitmapWrapperController.invalidate();
  }
  createListItem(itemListWindow) {
    let t = this.profiler_task_xml();
    let r = new xmlFactory(t.readUTFBytes(t.length));
    let a = this._windowManager.buildFromXML(r, 2);
    itemListWindow.addListItem(a);
    a.findChildByName("check").addEventListener(WindowMouseEvent.CLICK, this.onCheckMouseClick);
    return a;
  }
  onCheckMouseClick = __name((e) => {
    let window = e.window;
    let value = this._windowToTaskMap.getValue(window.parent);
    if (value) {
      value.paused = !window.getStateFlag(WindowState.WINDOW_STATE_SELECTED);
    }
  }, "onCheckMouseClick");
  static padAlign(e, t, r = " ", a = false) {
    let s = t - e.length;
    if (s <= 0) return e.substring(0, t);
    let o = "";
    for (let i = 0; i < s; i++) o += r;
    return a ? o + e : e + o;
  }
  profiler_dialog_xml() {
    let profilerDialogXmlProvider = ProfilerOutput._profilerDialogXmlProvider;
    return profilerDialogXmlProvider ? profilerDialogXmlProvider() : new ByteArray();
  }
  profiler_task_xml() {
    let profilerTaskXmlProvider = ProfilerOutput._profilerTaskXmlProvider;
    return profilerTaskXmlProvider ? profilerTaskXmlProvider() : new ByteArray();
  }
};
var IIDProfilerForProfilerOutput = class {
  static {
    __name(this, "IIDProfilerForProfilerOutput");
  }
};
