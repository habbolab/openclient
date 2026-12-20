function createTextContextMenu(i, e) {
  let ownerDocument = i.ownerDocument;
  let element = ownerDocument.createElement("style");
  element.textContent = __NGr;
  ownerDocument.head.append(element);
  let a = 0;
  return (s, o) => {
    let element = ownerDocument.createElement("div");
    if (typeof element.showPopover != "function") return false;
    let c = ++a;
    element.className = "text-context-menu";
    element.popover = "auto";
    element.setAttribute("role", "menu");
    element.setAttribute("aria-label", "Text editing");
    i.focus({ preventScroll: true });
    e.focus = o;
    let clipboard = ownerDocument.defaultView?.navigator.clipboard;
    let l = o.canEditSelection();
    let text = o.text;
    let selectionBeginIndex = o.selectionBeginIndex;
    let selectionEndIndex = o.selectionEndIndex;
    let p = selectionBeginIndex !== selectionEndIndex;
    let m = p && !o.displayAsPassword && clipboard != null;
    let v = false;
    let w = false;
    let I = __name(() => {
      if (element.matches(":popover-open")) {
        element.hidePopover();
      }
    }, "dismiss");
    let C = __name(() => {
      o.removeEventListener(FlashFocusEvent.FOCUS_OUT, W);
      o.removeEventListener(FlashEvent.REMOVED_FROM_STAGE, W);
    }, "stopWatchingField");
    let W = __name(() => {
      w = true;
      C();
      I();
    }, "invalidate");
    let T = __name(
      () =>
        !w &&
        a === c &&
        o.stage === e &&
        e.focus === o &&
        o.replaceRangeWithText() &&
        o.text === text &&
        o.selectionBeginIndex === selectionBeginIndex &&
        o.selectionEndIndex === selectionEndIndex,
      "isCurrent",
    );
    let k = __name(() => {
      if (T()) {
        o._r48648951991421(selectionBeginIndex, selectionEndIndex, "");
      }
    }, "removeSelection");
    let S = __name(() => clipboard.writeText(text.slice(selectionBeginIndex, selectionEndIndex)), "copy");
    let V = __name((X, Y, te) => {
      let element2 = ownerDocument.createElement("button");
      element2.type = "button";
      element2.setAttribute("role", "menuitem");
      element2.textContent = X;
      element2.disabled = !Y;
      element2.tabIndex = -1;
      element2.onclick = async () => {
        if (!v && (I(), !!T())) {
          v = true;
          try {
            await te();
          } catch {
          } finally {
            v = false;
            C();
          }
        }
      };
      element.append(element2);
    }, "addAction");
    V("Cut", l && m, async () => {
      await S();
      k();
    });
    V("Copy", m, S);
    V("Paste", l && clipboard != null, async () => {
      let X = await clipboard.readText();
      if (X && T()) {
        o._r48648951991421(selectionBeginIndex, selectionEndIndex, X);
      }
    });
    V("Delete", l && p, k);
    V("Select All", text.length > 0, () => o.setSelection(0, text.length));
    let z = Array.from(element.querySelectorAll("button:enabled"));
    element.addEventListener("keydown", (X) => {
      let index = z.indexOf(ownerDocument.activeElement);
      switch (X.key) {
        case "ArrowDown":
          z[(index + 1) % z.length]?.focus();
          break;
        case "ArrowUp":
          z[(index + z.length - 1) % z.length]?.focus();
          break;
        case "Home":
          z[0]?.focus();
          break;
        case "End":
          z.at(-1)?.focus();
          break;
        default:
          return;
      }
      X.preventDefault();
    });
    element.addEventListener("contextmenu", (X) => X.preventDefault());
    o.addEventListener(FlashFocusEvent.FOCUS_OUT, W);
    o.addEventListener(FlashEvent.REMOVED_FROM_STAGE, W);
    ownerDocument.defaultView?.addEventListener("blur", I);
    element.addEventListener("toggle", () => {
      if (!element.matches(":popover-open")) {
        if (!v) {
          C();
        }
        ownerDocument.defaultView?.removeEventListener("blur", I);
        element.remove();
      }
    });
    ownerDocument.body.append(element);
    element.showPopover();
    element.style.left = `${Math.max(0, Math.min(s.clientX, ownerDocument.documentElement.clientWidth - element.offsetWidth))}px`;
    element.style.top = `${Math.max(0, Math.min(s.clientY, ownerDocument.documentElement.clientHeight - element.offsetHeight))}px`;
    z[0]?.focus();
    return true;
  };
}
__name(createTextContextMenu, "createTextContextMenu");
