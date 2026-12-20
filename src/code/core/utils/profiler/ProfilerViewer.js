var ProfilerViewer = class ProfilerViewer extends TextField {
  static {
    __name(this, "ProfilerViewer");
  }
  _disposed = false;
  _profiler = null;
  constructor(profiler) {
    super();
    let flashTextFormat = new FlashTextFormat("Courier New", 8);
    this.defaultTextFormat = flashTextFormat;
    this.setTextFormat(flashTextFormat);
    this.textColor = 16777215;
    this.width = 10;
    this.height = 10;
    this.autoSize = "left";
    this.mouseEnabled = false;
    this.selectable = false;
    if (profiler != null) {
      this.profiler = profiler;
    }
  }
  get disposed() {
    return this._disposed;
  }
  set profiler(profiler) {
    if (this._profiler == null && profiler != null) {
      this._profiler = profiler;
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
    let profilerAgentsInArray = this._profiler.getProfilerAgentsInArray();
    for (; profilerAgentsInArray.length > 0;) this.recursiveUpdate(profilerAgentsInArray.pop(), 0);
    if (this.parent != null) {
      this.parent.swapChildren(this, this.parent.getChildAt(this.parent.numChildren - 1));
    }
  }, "refresh");
  recursiveUpdate(profilerAgentTask, depth) {
    this.text += `${ProfilerViewer.padAlign(String(profilerAgentTask.name), 30)}|${ProfilerViewer.padAlign(String(profilerAgentTask.rounds), 10)}|${ProfilerViewer.padAlign(String(profilerAgentTask.latest), 10)}|${ProfilerViewer.padAlign(String(profilerAgentTask.average), 10)}|${ProfilerViewer.padAlign(String(profilerAgentTask.total), 10)}|\r`;
    for (let i = 0; i < profilerAgentTask.numSubTasks; i++)
      this.recursiveUpdate(profilerAgentTask.getSubTaskAt(i), depth + 1);
  }
  static padAlign(text, width, padChar = " ", alignRight = false) {
    let padCount = width - text.length;
    if (padCount <= 0) return text.slice(0, width);
    let padding = padChar.repeat(padCount);
    return alignRight ? `${padding}${text}` : `${text}${padding}`;
  }
};
