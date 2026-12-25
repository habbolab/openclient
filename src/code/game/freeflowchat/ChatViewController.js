var ChatViewController = class {
  constructor(component, flowViewer, pulldown) {
    this._component = component;
    this._flowViewer = flowViewer;
    this._pulldown = pulldown;
    this._flowViewerDisplayObject = this._flowViewer.rootDisplayObject;
    this._pulldownDisplayObject = this._pulldown.rootDisplayObject;
    this._rootDisplayObject = new FlashSprite();
    this._rootDisplayObject.usesExclusiveLauncherDisplayMouseBridge = () => true;
    this._rootDisplayObject.shouldPropagateExclusiveLauncherDisplayMouseEvent = (unused, x, y) =>
      this.hasInputWindowAtPoint(x, y);
    this._rootDisplayObject.addChild(this._flowViewerDisplayObject);
    this._rootDisplayObject.addChild(this._pulldownDisplayObject);
    this._rootDisplayObject.addEventListener(FlashEvent.ADDED_TO_STAGE, this.handleAddedToStage);
  }
  static {
    __name(this, "ChatViewController");
  }
  _rootDisplayObject;
  _chatStage = null;
  _flowViewerDisplayObject;
  _pulldownDisplayObject;
  handleAddedToStage = __name((event) => {
    if (this._rootDisplayObject?.stage != null) {
      this._chatStage = this._rootDisplayObject.stage;
      this._chatStage.addEventListener(FlashEvent.RESIZE, this.onStageResized);
      this._pulldown.resize(this._chatStage.stageWidth, this._chatStage.stageHeight);
      this._component.registerUpdateReceiver(this._pulldown, 200);
    }
  }, "handleAddedToStage");
  onStageResized = __name((event) => {
    if (this._chatStage != null) {
      this._pulldown.resize(this._chatStage.stageWidth, this._chatStage.stageHeight);
      this._flowViewer.resize(this._chatStage.stageWidth, this._chatStage.stageHeight);
    }
  }, "onStageResized");
  dispose() {
    if (this._rootDisplayObject != null) {
      this._component.removeUpdateReceiver(this._pulldown);
      this._chatStage?.removeEventListener(FlashEvent.RESIZE, this.onStageResized);
      if (this._pulldownDisplayObject?.parent === this._rootDisplayObject) {
        this._rootDisplayObject.removeChild(this._pulldownDisplayObject);
      }
      if (this._flowViewerDisplayObject?.parent === this._rootDisplayObject) {
        this._rootDisplayObject.removeChild(this._flowViewerDisplayObject);
      }
      this._rootDisplayObject.removeEventListener(FlashEvent.ADDED_TO_STAGE, this.handleAddedToStage);
      this._rootDisplayObject = null;
      this._pulldownDisplayObject = null;
      this._flowViewerDisplayObject = null;
      this._chatStage = null;
    }
  }
  get disposed() {
    return this._rootDisplayObject == null;
  }
  get rootDisplayObject() {
    return this._rootDisplayObject;
  }
  hasInputWindowAtPoint(x, y) {
    return hasOverlappingInputWindowsAtPoint(this._component.windowManager, x, y, allDesktopLayers);
  }
};
