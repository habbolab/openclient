var TabUtils = class {
  static {
    __name(this, "TabUtils");
  }
  static setElementImage(staticBitmapWrapperWindow, isActive) {
    let baseAssetUri = staticBitmapWrapperWindow?.assetUri?.replace("_off", "") ?? null;
    if (!(staticBitmapWrapperWindow == null || baseAssetUri == null)) {
      staticBitmapWrapperWindow.assetUri = isActive ? baseAssetUri : `${baseAssetUri}_off`;
    }
  }
};
