var ProfilerViewer = class ProfilerViewer extends TextField {
  static {
    __name(this, "ProfilerViewer");
  }
  _disposed = false;
  _profiler = null;
  constructor(e) {
    super();
    let t = new FlashTextFormat("Courier New", 8);
    this.defaultTextFormat = t;
    this.setTextFormat(t);
    this.textColor = 16777215;
    this.width = 10;
    this.height = 10;
    this.autoSize = "left";
    this.mouseEnabled = false;
    this.selectable = false;
    if (e != null) {
      this.profiler = e;
    }
  }
  get disposed() {
    return this._disposed;
  }
  set profiler(e) {
    if (this._profiler == null && e != null) {
      this._profiler = e;
      this._profiler.addStopEventListener(this.refresh);
    }
  }
  get profiler() {
    return this._profiler;
  }
  dispose() {
    if (!this._disposed) {
      if (this.parent != null) {
        this.parent.removeChild(this);
      }
      this._profiler?.removeStopEventListener(this.refresh);
      this._profiler = null;
      this._disposed = true;
      super.dispose();
    }
  }
  refresh = __name(() => {
    if (this._profiler == null) return;
    this.text = `${ProfilerViewer.padAlign("task", 30)}|${ProfilerViewer.padAlign("#rounds", 10, " ", true)}|${ProfilerViewer.padAlign("latest ms", 10, " ", true)}|${ProfilerViewer.padAlign("average ms", 10, " ", true)}|${ProfilerViewer.padAlign("total ms", 10, " ", true)}|\r${ProfilerViewer.padAlign("", 30, "-")}|${ProfilerViewer.padAlign("", 10, "-")}|${ProfilerViewer.padAlign("", 10, "-")}|${ProfilerViewer.padAlign("", 10, "-")}|${ProfilerViewer.padAlign("", 10, "-")}|\r`;
    let e = this._profiler.getProfilerAgentsInArray();
    for (; e.length > 0;) this.recursiveUpdate(e.pop(), 0);
    if (this.parent != null) {
      this.parent.swapChildren(this, this.parent.getChildAt(this.parent.numChildren - 1));
    }
  }, "refresh");
  recursiveUpdate(e, t) {
    this.text += `${ProfilerViewer.padAlign(String(e.name), 30)}|${ProfilerViewer.padAlign(String(e.rounds), 10)}|${ProfilerViewer.padAlign(String(e.latest), 10)}|${ProfilerViewer.padAlign(String(e.average), 10)}|${ProfilerViewer.padAlign(String(e.total), 10)}|\r`;
    for (let r = 0; r < e.numSubTasks; r++) this.recursiveUpdate(e.getSubTaskAt(r), t + 1);
  }
  static padAlign(e, t, r = " ", a = false) {
    let s = t - e.length;
    if (s <= 0) return e.slice(0, t);
    let o = r.repeat(s);
    return a ? `${o}${e}` : `${e}${o}`;
  }
};
