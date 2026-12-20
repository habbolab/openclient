var RoomEventsUtil = class RoomEventsUtil {
  static {
    __name(this, "Util");
  }
  static VARIABLE_SYNTAX_MODE_PRETTIFY = 0;
  static VARIABLE_SYNTAX_MODE_NONE = 1;
  static INT_MAX_VALUE = 2147483647;
  static INT_MIN_VALUE = -2147483648;
  static setProcDirectly(window, callback) {
    window.setParamFlag(HabboWindowParam.INPUT_EVENT_PROCESSOR, true);
    window.procedure = callback;
  }
  static getLowestPoint(container) {
    let lowestPoint = 0;
    for (let i = 0; i < container.numChildren; i += 1) {
      let child = container.getChildAt(i);
      if (child != null && child.visible && child.height > 0) {
        lowestPoint = Math.max(lowestPoint, child.y + child.height);
      }
    }
    return lowestPoint;
  }
  static getLowestPointList(itemList) {
    let lowestPoint = 0;
    for (let i = 0; i < itemList.numListItems; i += 1) {
      let item = itemList.getListItemAt(i);
      if (item != null && item.visible && item.height > 0) {
        lowestPoint = Math.max(lowestPoint, item.y + item.height);
      }
    }
    return lowestPoint;
  }
  static hideChildren(container, skipRuler = false) {
    for (let i = 0; i < container.numChildren; i += 1) {
      let child = container.getChildAt(i);
      if (child != null) {
        if (!(skipRuler && child.name === "ruler")) {
          child.visible = false;
        }
      }
    }
  }
  static showChildren(container) {
    for (let i = 0; i < container.numChildren; i += 1) container.getChildAt(i).visible = true;
  }
  static moveChildrenToColumn(container, names, y, gap) {
    for (let name of names) {
      let child = container.getChildByName(name);
      if (child != null && child.visible && child.height > 0) {
        child.y = y;
        y += child.height + gap;
      }
    }
  }
  static moveAllChildrenToColumn(container, y, gap) {
    for (let i = 0; i < container.numChildren; i += 1) {
      let child = container.getChildAt(i);
      if (child != null && child.visible && child.height > 0) {
        child.y = y;
        y += child.height + gap;
      }
    }
  }
  static select(selectable, selected) {
    if (selected) {
      selectable.select();
    } else {
      selectable.unselect();
    }
  }
  static flatVariableName(variable) {
    return variable.variableName.replace("@", "").replace("~", "").replace(/\./g, "_");
  }
  static splitName(variable) {
    return variable.variableName.split(".");
  }
  static variableValueWithString(variable, value) {
    if (!variable.hasValue) return null;
    if (value === RoomEventsUtil.INT_MAX_VALUE || value === RoomEventsUtil.INT_MIN_VALUE) return "Hidden";
    let connectedText = RoomEventsUtil.getConnectedText(variable, value);
    return `${value}${connectedText == null ? "" : ` (${connectedText})`}`;
  }
  static getConnectedText(variable, value) {
    value |= 0;
    let textConnector = variable.textConnector;
    if (textConnector == null) return null;
    let packedVariableText = this.getPackedVariableText(variable, value);
    return packedVariableText ?? textConnector.getValue(value) ?? variable.textConnectorFallback;
  }
  static getPackedVariableText(variable, value) {
    value |= 0;
    if (!variable.hasTextConnector) return null;
    if (variable.variableType === WiredVariableType.INTERNAL && value >= 0) {
      if (variable.variableName === "@projectile.animation.position" && value <= 65535)
        return `x: ${(value << 16) >> 24}, y: ${(value << 24) >> 24}`;
      if (variable.variableName === "@position" && value <= 65535) return `x: ${value >> 8}, y: ${value & 255}`;
      if (variable.variableName === "@occupation" && value <= 16777215)
        return `x: ${value >> 16}, y: ${(value >> 8) & 255}, r: ${value & 255}`;
    } else if (variable.variableType === WiredVariableType.DYNAMIC && value >= 0 && value <= 16777215) {
      if (variable.variableName === "~recolorable_furni.color.rgb") {
        let hex = value.toString(16).toUpperCase();
        return "#" + "000000".substring(hex.length) + hex;
      }
      if (variable.variableName === "~recolorable_furni.color.hsl")
        return `hsl(${value >> 16},${(value >> 8) & 255},${value & 255})`;
    }
    return null;
  }
  static getIntFromInput(input, fallback, allowRadixPrefix = false) {
    return RoomEventsUtil.getIntFromString(input.text, fallback, allowRadixPrefix);
  }
  static getIntFromString(text, fallback, allowRadixPrefix = false) {
    if (allowRadixPrefix && text.indexOf("0b") === 0) return Number.parseInt(text.substring(2), 2);
    if (allowRadixPrefix && text.indexOf("0x") === 0) return Number.parseInt(text.substring(2), 16);
    let number = Number(text);
    return Number.isNaN(number) ? fallback : number | 0;
  }
  static pushIntAsLong(list, value) {
    list.push(value < 0 ? -1 : 0);
    list.push(value);
  }
  static getBlend(window) {
    return "color" in window && RoomEventsUtil.isBackgroundController(window)
      ? ((window.color >>> 24) & 255) / 255
      : window.blend;
  }
  static setBlend(window, blend) {
    if ("color" in window && RoomEventsUtil.isBackgroundController(window)) {
      let alpha = Math.max(0, Math.min(255, Math.trunc(blend * 255)));
      window.color = (window.color & 16777215) | (alpha << 24);
    } else window.blend = blend;
  }
  static disableSection(window, disabled = true) {
    if (window.tags.indexOf("DO_NOT_DISABLE") !== -1) return;
    let storedBlend = -1;
    if (window.isEnabled() && disabled) {
      storedBlend = RoomEventsUtil.getBlend(window);
      let blendTag = `BLEND=${storedBlend}`;
      if (window.tags.indexOf(blendTag) === -1) {
        window.tags.push(blendTag);
      }
    } else if (!window.isEnabled() && !disabled)
      for (let tag of window.tags)
        if (tag.indexOf("BLEND=") === 0) {
          storedBlend = Number(tag.substring(6));
        }
    let targetBlend = storedBlend === -1 ? RoomEventsUtil.getBlend(window) : disabled ? storedBlend / 2 : storedBlend;
    let isIcon = window.tags.indexOf("#icon") !== -1;
    if (!RoomEventsUtil.isEnableableWindow(window))
      if (
        RoomEventsUtil.isWindowContainer(window) ||
        RoomEventsUtil.isItemListWindow(window) ||
        RoomEventsUtil.isSelectorWindow(window)
      ) {
        if (RoomEventsUtil.hasChildren(window))
          for (let childWindow of window.children) RoomEventsUtil.disableSection(childWindow, disabled);
        else if (RoomEventsUtil.isWindowContainer(window))
          for (let i = 0; i < window.numChildren; i += 1) {
            let child = window.getChildAt(i);
            if (child != null) {
              RoomEventsUtil.disableSection(child, disabled);
            }
          }
        if (RoomEventsUtil.hasBackgroundProperty(window) || RoomEventsUtil.isBackgroundController(window)) {
          RoomEventsUtil.setBlend(window, targetBlend);
        }
      } else if (!isIcon) {
        RoomEventsUtil.setBlend(window, targetBlend);
      }
    if (disabled) {
      window.disable();
    } else {
      window.enable();
    }
  }
  static variableCompare(left, right) {
    let leftInternal = left.variableType === WiredVariableType.INTERNAL;
    let rightInternal = right.variableType === WiredVariableType.INTERNAL;
    if (leftInternal && !rightInternal) return 1;
    if (rightInternal && !leftInternal) return -1;
    if (leftInternal) {
      let leftId = Number(left.variableId);
      let rightId = Number(right.variableId);
      return leftId > rightId ? -1 : leftId === rightId ? 0 : 1;
    }
    return left.variableName.localeCompare(right.variableName);
  }
  static sortVariables(variables) {
    variables.sort(RoomEventsUtil.variableCompare);
  }
  static compareIntArrays(first, second) {
    if (first.length !== second.length) return false;
    for (let i = 0; i < first.length; i += 1) if (first[i] !== second[i]) return false;
    return true;
  }
  static findVariableById(variables, variableId) {
    for (let variable of variables) if (variable.variableId === variableId) return variable;
    return null;
  }
  static uintToHexColor(color) {
    let hex = color.toString(16);
    for (; hex.length < 6;) hex = `0${hex}`;
    return `#${hex}`;
  }
  static snakeToTitle(text) {
    return text
      ? text
          .toLowerCase()
          .replace(/_/g, " ")
          .replace(/\b\w/g, (letter) => letter.toUpperCase())
      : "";
  }
  static lightenColor(color, factor) {
    let hsl = ColorConverter.rgbToHSL(color);
    let lightness = hsl & 255;
    lightness = Math.min(255, Math.trunc(lightness * factor));
    hsl = (hsl & -256) | lightness;
    return ColorConverter.hslToRGB(hsl);
  }
  static isWindowContainer(window) {
    return (
      window instanceof ContainerController ||
      window instanceof TabContainerButtonController ||
      window instanceof BackgroundController ||
      window instanceof ContainerButtonController
    );
  }
  static isItemListWindow(window) {
    return "numListItems" in window && "getListItemAt" in window;
  }
  static isSelectorWindow(window) {
    return "getSelectableIndex" in window && "getSelected" in window;
  }
  static isBackgroundController(window) {
    return window instanceof BackgroundController;
  }
  static hasBackgroundProperty(window) {
    return window instanceof BorderController;
  }
  static isEnableableWindow(window) {
    return window instanceof ButtonController || window instanceof DropListItemController;
  }
  static hasChildren(window) {
    return "children" in window;
  }
};
