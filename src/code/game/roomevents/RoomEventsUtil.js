var RoomEventsUtil = class RoomEventsUtil {
  static {
    __name(this, "Util");
  }
  static VARIABLE_SYNTAX_MODE_PRETTIFY = 0;
  static VARIABLE_SYNTAX_MODE_NONE = 1;
  static INT_MAX_VALUE = 2147483647;
  static INT_MIN_VALUE = -2147483648;
  static setProcDirectly(e, t) {
    e.setParamFlag(HabboWindowParam.INPUT_EVENT_PROCESSOR, true);
    e.procedure = t;
  }
  static getLowestPoint(e) {
    let t = 0;
    for (let i = 0; i < e.numChildren; i += 1) {
      let a = e.getChildAt(i);
      if (a != null && a.visible && a.height > 0) {
        t = Math.max(t, a.y + a.height);
      }
    }
    return t;
  }
  static getLowestPointList(e) {
    let t = 0;
    for (let i = 0; i < e.numListItems; i += 1) {
      let a = e.getListItemAt(i);
      if (a != null && a.visible && a.height > 0) {
        t = Math.max(t, a.y + a.height);
      }
    }
    return t;
  }
  static hideChildren(e, t = false) {
    for (let i = 0; i < e.numChildren; i += 1) {
      let a = e.getChildAt(i);
      if (a != null) {
        if (!(t && a.name === "ruler")) {
          a.visible = false;
        }
      }
    }
  }
  static showChildren(e) {
    for (let i = 0; i < e.numChildren; i += 1) e.getChildAt(i).visible = true;
  }
  static moveChildrenToColumn(e, t, r, a) {
    for (let s of t) {
      let childByName = e.getChildByName(s);
      if (childByName != null && childByName.visible && childByName.height > 0) {
        childByName.y = r;
        r += childByName.height + a;
      }
    }
  }
  static moveAllChildrenToColumn(e, t, r) {
    for (let i = 0; i < e.numChildren; i += 1) {
      let s = e.getChildAt(i);
      if (s != null && s.visible && s.height > 0) {
        s.y = t;
        t += s.height + r;
      }
    }
  }
  static select(e, t) {
    if (t) {
      e.select();
    } else {
      e.unselect();
    }
  }
  static flatVariableName(e) {
    return e.variableName.replace("@", "").replace("~", "").replace(/\./g, "_");
  }
  static splitName(e) {
    return e.variableName.split(".");
  }
  static variableValueWithString(e, t) {
    if (!e.hasValue) return null;
    if (t === RoomEventsUtil.INT_MAX_VALUE || t === RoomEventsUtil.INT_MIN_VALUE) return "Hidden";
    let connectedText = RoomEventsUtil.getConnectedText(e, t);
    return `${t}${connectedText == null ? "" : ` (${connectedText})`}`;
  }
  static getConnectedText(e, t) {
    t |= 0;
    let textConnector = e.textConnector;
    if (textConnector == null) return null;
    let packedVariableText = this.getPackedVariableText(e, t);
    return packedVariableText ?? textConnector.getValue(t) ?? e.textConnectorFallback;
  }
  static getPackedVariableText(e, t) {
    t |= 0;
    if (!e.hasTextConnector) return null;
    if (e.variableType === WiredVariableType.INTERNAL && t >= 0) {
      if (e.variableName === "@projectile.animation.position" && t <= 65535)
        return `x: ${(t << 16) >> 24}, y: ${(t << 24) >> 24}`;
      if (e.variableName === "@position" && t <= 65535) return `x: ${t >> 8}, y: ${t & 255}`;
      if (e.variableName === "@occupation" && t <= 16777215)
        return `x: ${t >> 16}, y: ${(t >> 8) & 255}, r: ${t & 255}`;
    } else if (e.variableType === WiredVariableType.DYNAMIC && t >= 0 && t <= 16777215) {
      if (e.variableName === "~recolorable_furni.color.rgb") {
        let r = t.toString(16).toUpperCase();
        return "#" + "000000".substring(r.length) + r;
      }
      if (e.variableName === "~recolorable_furni.color.hsl") return `hsl(${t >> 16},${(t >> 8) & 255},${t & 255})`;
    }
    return null;
  }
  static getIntFromInput(e, t, r = false) {
    return RoomEventsUtil.getIntFromString(e.text, t, r);
  }
  static getIntFromString(e, t, r = false) {
    if (r && e.indexOf("0b") === 0) return Number.parseInt(e.substring(2), 2);
    if (r && e.indexOf("0x") === 0) return Number.parseInt(e.substring(2), 16);
    let a = Number(e);
    return Number.isNaN(a) ? t : a | 0;
  }
  static pushIntAsLong(e, t) {
    e.push(t < 0 ? -1 : 0);
    e.push(t);
  }
  static getBlend(e) {
    return "color" in e && RoomEventsUtil.isBackgroundController(e) ? ((e.color >>> 24) & 255) / 255 : e.blend;
  }
  static setBlend(e, t) {
    if ("color" in e && RoomEventsUtil.isBackgroundController(e)) {
      let r = Math.max(0, Math.min(255, Math.trunc(t * 255)));
      e.color = (e.color & 16777215) | (r << 24);
    } else e.blend = t;
  }
  static disableSection(e, t = true) {
    if (e.tags.indexOf("DO_NOT_DISABLE") !== -1) return;
    let r = -1;
    if (e.isEnabled() && t) {
      r = RoomEventsUtil.getBlend(e);
      let o = `BLEND=${r}`;
      if (e.tags.indexOf(o) === -1) {
        e.tags.push(o);
      }
    } else if (!e.isEnabled() && !t)
      for (let o of e.tags)
        if (o.indexOf("BLEND=") === 0) {
          r = Number(o.substring(6));
        }
    let a = r === -1 ? RoomEventsUtil.getBlend(e) : t ? r / 2 : r;
    let s = e.tags.indexOf("#icon") !== -1;
    if (!RoomEventsUtil.isEnableableWindow(e))
      if (
        RoomEventsUtil.isWindowContainer(e) ||
        RoomEventsUtil.isItemListWindow(e) ||
        RoomEventsUtil.isSelectorWindow(e)
      ) {
        if (RoomEventsUtil.hasChildren(e)) for (let o of e.children) RoomEventsUtil.disableSection(o, t);
        else if (RoomEventsUtil.isWindowContainer(e))
          for (let i = 0; i < e.numChildren; i += 1) {
            let d = e.getChildAt(i);
            if (d != null) {
              RoomEventsUtil.disableSection(d, t);
            }
          }
        if (RoomEventsUtil.hasBackgroundProperty(e) || RoomEventsUtil.isBackgroundController(e)) {
          RoomEventsUtil.setBlend(e, a);
        }
      } else if (!s) {
        RoomEventsUtil.setBlend(e, a);
      }
    if (t) {
      e.disable();
    } else {
      e.enable();
    }
  }
  static variableCompare(e, t) {
    let r = e.variableType === WiredVariableType.INTERNAL;
    let a = t.variableType === WiredVariableType.INTERNAL;
    if (r && !a) return 1;
    if (a && !r) return -1;
    if (r) {
      let s = Number(e.variableId);
      let o = Number(t.variableId);
      return s > o ? -1 : s === o ? 0 : 1;
    }
    return e.variableName.localeCompare(t.variableName);
  }
  static sortVariables(e) {
    e.sort(RoomEventsUtil.variableCompare);
  }
  static compareIntArrays(e, t) {
    if (e.length !== t.length) return false;
    for (let i = 0; i < e.length; i += 1) if (e[i] !== t[i]) return false;
    return true;
  }
  static findVariableById(e, t) {
    for (let r of e) if (r.variableId === t) return r;
    return null;
  }
  static uintToHexColor(e) {
    let t = e.toString(16);
    for (; t.length < 6;) t = `0${t}`;
    return `#${t}`;
  }
  static snakeToTitle(e) {
    return e
      ? e
          .toLowerCase()
          .replace(/_/g, " ")
          .replace(/\b\w/g, (t) => t.toUpperCase())
      : "";
  }
  static lightenColor(e, t) {
    let r = ColorConverter.rgbToHSL(e);
    let a = r & 255;
    a = Math.min(255, Math.trunc(a * t));
    r = (r & -256) | a;
    return ColorConverter.hslToRGB(r);
  }
  static isWindowContainer(e) {
    return (
      e instanceof ContainerController ||
      e instanceof TabContainerButtonController ||
      e instanceof BackgroundController ||
      e instanceof ContainerButtonController
    );
  }
  static isItemListWindow(e) {
    return "numListItems" in e && "getListItemAt" in e;
  }
  static isSelectorWindow(e) {
    return "getSelectableIndex" in e && "getSelected" in e;
  }
  static isBackgroundController(e) {
    return e instanceof BackgroundController;
  }
  static hasBackgroundProperty(e) {
    return e instanceof BorderController;
  }
  static isEnableableWindow(e) {
    return e instanceof ButtonController || e instanceof DropListItemController;
  }
  static hasChildren(e) {
    return "children" in e;
  }
};
