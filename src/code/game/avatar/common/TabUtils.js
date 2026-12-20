var TabUtils = class {
  static {
    __name(this, "TabUtils");
  }
  static setElementImage(staticBitmapWrapperWindow, t) {
    let r = staticBitmapWrapperWindow?.assetUri?.replace("_off", "") ?? null;
    if (!(staticBitmapWrapperWindow == null || r == null)) {
      staticBitmapWrapperWindow.assetUri = t ? r : `${r}_off`;
    }
  }
};
