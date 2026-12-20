var SnowWarWindowUtils = class SnowWarWindowUtils {
  static {
    __name(this, "WindowUtils");
  }
  static _assets = null;
  static _windowManager = null;
  static init(assets, windowManager) {
    SnowWarWindowUtils._assets = assets;
    SnowWarWindowUtils._windowManager = windowManager;
  }
  static setCaption(element, caption) {
    if (element == null) return;
    element.caption = caption;
    let strokeElement = null;
    if (element.parent != null && "findChildByName" in element.parent) {
      strokeElement = element.parent.findChildByName(`${element.name}_stroke`);
    }
    if (strokeElement == null && element.parent != null && "getListItemByName" in element.parent) {
      strokeElement = element.parent.getListItemByName(`${element.name}_stroke`);
    }
    if (strokeElement == null && element.parent != null && "getGridItemByName" in element.parent) {
      strokeElement = element.parent.getGridItemByName(`${element.name}_stroke`);
    }
    if (strokeElement != null && strokeElement.caption !== caption) {
      strokeElement.caption = caption;
    }
  }
  static setElementImage(element, image, height = 0, offsetX = 0, offsetY = 0) {
    if (element == null || image == null || element.disposed) return;
    let targetHeight = height > 0 ? height : element.height;
    let imageX = Math.floor((element.width - image.width) / 2 + offsetX);
    let imageY = Math.floor((targetHeight - image.height) / 2 + offsetY);
    if ("bitmap" in element) {
      let bitmapElement = element;
      if (bitmapElement.bitmap == null || height > 0) {
        bitmapElement.bitmap = new BitmapData(element.width, targetHeight, true, 16777215);
      }
      bitmapElement.bitmap.fillRect(bitmapElement.bitmap.rect, 16777215);
      bitmapElement.bitmap.copyPixels(image, image.rect, new FlashPoint(imageX, imageY), null, null, false);
      element.invalidate();
      return;
    }
    if ("setDisplayObject" in element) {
      let bitmap = new Bitmap();
      bitmap.bitmapData = image;
      element.setDisplayObject(bitmap);
    }
  }
  static createWindow(assetName, t = 2) {
    let content = SnowWarWindowUtils._assets?.getAssetByName(assetName)?.content;
    if (content == null || SnowWarWindowUtils._windowManager == null) return null;
    let window = SnowWarWindowUtils._windowManager.buildFromXML(content, t);
    if (window == null) return null;
    let bitmapElements = [];
    if ("groupChildrenWithTag" in window) {
      window.groupChildrenWithTag("bitmap", bitmapElements, -1);
    } else {
      if ("groupListItemsWithTag" in window) {
        window.groupListItemsWithTag("bitmap", bitmapElements, -1);
      }
    }
    for (let bitmapElement of bitmapElements)
      if ("bitmap" in bitmapElement) {
        SnowWarWindowUtils.setDefaultElementImage(bitmapElement, false);
      }
    return window;
  }
  static hideElement(container, elementName) {
    let childByName = container.findChildByName(elementName);
    if (childByName != null) {
      childByName.visible = false;
    }
    let childByName2 = container.findChildByName(`${elementName}_stroke`);
    if (childByName2 != null) {
      childByName2.visible = false;
    }
  }
  static colorStrokes(container, color) {
    let strokeElements = [];
    if ("groupChildrenWithTag" in container) {
      container.groupChildrenWithTag("stroke", strokeElements, 10);
    } else {
      if ("groupListItemsWithTag" in container) {
        container.groupListItemsWithTag("stroke", strokeElements, 10);
      }
    }
    for (let strokeElement of strokeElements)
      if ("textColor" in strokeElement) {
        strokeElement.textColor = color;
      }
  }
  static showElement(container, elementName) {
    let childByName = container.findChildByName(elementName);
    if (childByName != null) {
      childByName.visible = true;
    }
    let childByName2 = container.findChildByName(`${elementName}_stroke`);
    if (childByName2 != null) {
      childByName2.visible = true;
    }
  }
  static setDefaultElementImage(element, stripOnSuffix) {
    if (SnowWarWindowUtils._assets == null || element == null) return;
    let assetName = element.properties
      .filter((property) => property instanceof PropertyStruct)
      .find((property) => property.key === "bitmap_asset_name")?.value;
    if (assetName == null || assetName.length === 0) return;
    if (stripOnSuffix) {
      assetName = assetName.replace("_on", "");
    }
    let content = SnowWarWindowUtils._assets.getAssetByName(assetName)?.content;
    if (content != null) {
      element.bitmap = new BitmapData(element.width, element.height, true, 0);
      element.bitmap.copyPixels(
        content,
        content.rect,
        new FlashPoint((element.width - content.width) / 2, (element.height - content.height) / 2),
      );
    }
  }
};
