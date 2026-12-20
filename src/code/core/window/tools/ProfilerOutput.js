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
  set visible(visible) {
    if (!this._window && visible) {
      let xmlBytes = this.profiler_dialog_xml();
      let xml = new xmlFactory(xmlBytes.readUTFBytes(xmlBytes.length));
      this._window = this._windowManager.buildFromXML(xml, 2);
      this._window.procedure = this.profilerWindowEventProc;
      this._window.findChildByName("header").caption =
        `${ProfilerOutput.padAlign("task", 28)}|${ProfilerOutput.padAlign("#rounds", 8)}|${ProfilerOutput.padAlign("latest ms", 8)}|${ProfilerOutput.padAlign("total ms", 8)}|`;
      this._window.findChildByName("footer").caption = "<- Click to enable bitmap memory tracking";
      this._window.findChildByName("footer").textColor = 4284900966;
    }
    if (this._window) {
      if (visible) {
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
  profilerWindowEventProc = __name((event, window) => {
    if (event.type === WindowMouseEvent.CLICK) {
      if (window.tags.indexOf("close") > -1) {
        this.visible = false;
      } else {
        if (window.name === "button_gc") {
          this._profilerComponent?.gc();
        }
      }
    }
    if (window.name === "footer_enable_toggle" && this._window) {
      let childByName = this._window.findChildByName("footer");
      if (event.type === WindowEvent.WINDOW_EVENT_SELECTED) {
        this._memoryTracking = true;
        childByName.textColor = 4278190080;
      } else {
        if (event.type === WindowEvent.WINDOW_EVENT_UNSELECTED) {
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
    let rowIndex = 0;
    for (; profilerAgentsInArray.length > 0;)
      rowIndex = this.recursiveRedraw(profilerAgentsInArray.pop(), childByName, rowIndex, 0);
    if (this._memoryTracking) {
      this._window.findChildByName("footer").caption =
        `Assets - Libraries: ${this._profilerComponent.numAssetLibraryInstances} Bitmaps: ${this._profilerComponent.numBitmapAssetInstances} / ${this._profilerComponent.numAllocatedBitmapDataBytes} bytes 
Tracked bitmap data: ${this._profilerComponent.numTrackedBitmapDataInstances} / ${this._profilerComponent.numTrackedBitmapDataBytes} bytes`;
    }
  }, "refresh");
  recursiveRedraw(profilerAgentTask, itemListWindow, index, depth) {
    let listItem;
    if (index >= itemListWindow.numListItems) {
      listItem = this.createListItem(itemListWindow);
    } else {
      listItem = itemListWindow.getListItemAt(index);
    }
    let taskName = profilerAgentTask.name;
    if (depth > 0) {
      taskName = ProfilerOutput.padAlign(taskName, depth + taskName.length, "-", true);
    }
    let childByName = listItem.findChildByName("text");
    childByName.caption = `${ProfilerOutput.padAlign(taskName, 28)}|${ProfilerOutput.padAlign(String(profilerAgentTask.rounds), 8, " ", true)}|${ProfilerOutput.padAlign(String(profilerAgentTask.latest), 8, " ", true)}|${ProfilerOutput.padAlign(String(profilerAgentTask.total), 8, " ", true)}|\r`;
    listItem.findChildByName("caption").caption = profilerAgentTask.caption;
    listItem.findChildByName("check").setStateFlag(WindowState.WINDOW_STATE_SELECTED, !profilerAgentTask.paused);
    this._windowToTaskMap.add(listItem, profilerAgentTask);
    if (!profilerAgentTask.paused) {
      this.refreshBitmapImage(listItem.findChildByName("canvas"), profilerAgentTask);
    }
    index++;
    for (let i = 0; i < profilerAgentTask.numSubTasks; i++)
      index = this.recursiveRedraw(profilerAgentTask.getSubTaskAt(i), itemListWindow, index, depth + 1);
    return index;
  }
  refreshBitmapImage(bitmapWrapperController, profilerAgentTask) {
    let bitmap = bitmapWrapperController.bitmap;
    if (bitmap == null) {
      bitmap = new BitmapData(bitmapWrapperController.width, bitmapWrapperController.height, false, 4294967295);
      bitmapWrapperController.bitmap = bitmap;
    }
    let rect = bitmap.rect;
    let latest = profilerAgentTask.latest;
    let latestHeight = latest > bitmap.height ? bitmap.height : latest;
    rect.x += 1;
    rect.width -= 1;
    bitmap.copyPixels(bitmap, rect, ProfilerOutput.ZERO_POINT);
    rect.x += rect.width - 2;
    rect.y += rect.height - latestHeight;
    rect.width = 1;
    rect.height = latestHeight;
    bitmap.fillRect(rect, latest > bitmap.height ? 4294901760 : 4278190335);
    bitmapWrapperController.invalidate();
  }
  createListItem(itemListWindow) {
    let xmlBytes = this.profiler_task_xml();
    let xml = new xmlFactory(xmlBytes.readUTFBytes(xmlBytes.length));
    let listItem = this._windowManager.buildFromXML(xml, 2);
    itemListWindow.addListItem(listItem);
    listItem.findChildByName("check").addEventListener(WindowMouseEvent.CLICK, this.onCheckMouseClick);
    return listItem;
  }
  onCheckMouseClick = __name((event) => {
    let window = event.window;
    let value = this._windowToTaskMap.getValue(window.parent);
    if (value) {
      value.paused = !window.getStateFlag(WindowState.WINDOW_STATE_SELECTED);
    }
  }, "onCheckMouseClick");
  static padAlign(text, length, padChar = " ", padLeft = false) {
    let missing = length - text.length;
    if (missing <= 0) return text.substring(0, length);
    let padding = "";
    for (let i = 0; i < missing; i++) padding += padChar;
    return padLeft ? padding + text : text + padding;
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
