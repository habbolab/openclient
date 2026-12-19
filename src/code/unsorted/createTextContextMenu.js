function createTextContextMenu(i, e) {
  let t = i.ownerDocument;
  let r = t.createElement("style");
  r.textContent = __NGr;
  t.head.append(r);
  let a = 0;
  return (s, o) => {
    let d = t.createElement("div");
    if (typeof d.showPopover != "function") return false;
    let c = ++a;
    d.className = "text-context-menu";
    d.popover = "auto";
    d.setAttribute("role", "menu");
    d.setAttribute("aria-label", "Text editing");
    i.focus({ preventScroll: true });
    e.focus = o;
    let f = t.defaultView?.navigator.clipboard;
    let l = o.canEditSelection();
    let b = o.text;
    let _ = o.selectionBeginIndex;
    let u = o.selectionEndIndex;
    let p = _ !== u;
    let m = p && !o.displayAsPassword && f != null;
    let v = false;
    let w = false;
    let I = __name(() => {
      if (d.matches(":popover-open")) {
        d.hidePopover();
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
        o.text === b &&
        o.selectionBeginIndex === _ &&
        o.selectionEndIndex === u,
      "isCurrent",
    );
    let k = __name(() => {
      if (T()) {
        o._r48648951991421(_, u, "");
      }
    }, "removeSelection");
    let S = __name(() => f.writeText(b.slice(_, u)), "copy");
    let V = __name((X, Y, te) => {
      let J = t.createElement("button");
      J.type = "button";
      J.setAttribute("role", "menuitem");
      J.textContent = X;
      J.disabled = !Y;
      J.tabIndex = -1;
      J.onclick = async () => {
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
      d.append(J);
    }, "addAction");
    V("Cut", l && m, async () => {
      await S();
      k();
    });
    V("Copy", m, S);
    V("Paste", l && f != null, async () => {
      let X = await f.readText();
      if (X && T()) {
        o._r48648951991421(_, u, X);
      }
    });
    V("Delete", l && p, k);
    V("Select All", b.length > 0, () => o.setSelection(0, b.length));
    let z = Array.from(d.querySelectorAll("button:enabled"));
    d.addEventListener("keydown", (X) => {
      let Y = z.indexOf(t.activeElement);
      switch (X.key) {
        case "ArrowDown":
          z[(Y + 1) % z.length]?.focus();
          break;
        case "ArrowUp":
          z[(Y + z.length - 1) % z.length]?.focus();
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
    d.addEventListener("contextmenu", (X) => X.preventDefault());
    o.addEventListener(FlashFocusEvent.FOCUS_OUT, W);
    o.addEventListener(FlashEvent.REMOVED_FROM_STAGE, W);
    t.defaultView?.addEventListener("blur", I);
    d.addEventListener("toggle", () => {
      if (!d.matches(":popover-open")) {
        if (!v) {
          C();
        }
        t.defaultView?.removeEventListener("blur", I);
        d.remove();
      }
    });
    t.body.append(d);
    d.showPopover();
    d.style.left = `${Math.max(0, Math.min(s.clientX, t.documentElement.clientWidth - d.offsetWidth))}px`;
    d.style.top = `${Math.max(0, Math.min(s.clientY, t.documentElement.clientHeight - d.offsetHeight))}px`;
    z[0]?.focus();
    return true;
  };
}
__name(createTextContextMenu, "createTextContextMenu");
