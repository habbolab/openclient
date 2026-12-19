function dispatchFrameEventToBranch(i, e) {
  let t = createTextContextMenu(i, e);
  let r = false;
  let a = null;
  let s = null;
  let o = 0;
  let d = false;
  let c = false;
  let f = __name((u, p) => Math.hypot(u.clientX - p.clientX, u.clientY - p.clientY), "distanceBetween");
  let l = __name((u, p, m) => {
    let v = resolveCanvasPoint(i, p, e);
    let w = m?.stageX ?? v.x;
    let I = m?.stageY ?? v.y;
    let C = w;
    let W = I;
    e.setMousePosition(w, I);
    if (u === FlashMouseEvent.MOUSE_WHEEL && e.hasCaptureListener(u)) {
      let S = new FlashMouseEvent(
        u,
        true,
        false,
        C,
        W,
        null,
        isShortcutModifierPressed(p),
        p.altKey,
        p.shiftKey,
        r,
        m?.delta ?? 0,
        w,
        I,
        p.detail,
      );
      S.target = findDeepestDisplayObjectAtPoint(e, w, I) ?? e;
      e.dispatchCaptureEvent(S);
      if (S.isPropagationStopped) return;
    }
    let T =
      shouldDispatchExclusiveDisplayMouseEvent(u) &&
      dispatchExclusiveDisplayMouseEvent(e, u, w, I, p, r, m?.delta ?? 0);
    let k =
      !T &&
      (u === FlashMouseEvent.CLICK || u === FlashMouseEvent.DOUBLE_CLICK) &&
      dispatchDisplayObjectMouseEvent(e, u, w, I, p, r, m?.delta ?? 0);
    if (!(T || k)) {
      e.dispatchEvent(
        new FlashMouseEvent(
          u,
          false,
          false,
          C,
          W,
          null,
          isShortcutModifierPressed(p),
          p.altKey,
          p.shiftKey,
          r,
          m?.delta ?? 0,
          w,
          I,
          p.detail,
        ),
      );
    }
  }, "dispatchMouseEvent");
  i.addEventListener(
    "pointerdown",
    (u) => {
      if (u.pointerType === "mouse") {
        if (a == null && s == null) {
          d = false;
          c = false;
        }
        return;
      }
      if (!(u.button !== 0 || s != null) && !(u.pointerType !== "touch" && u.pointerType !== "pen")) {
        if (a != null) {
          if (c || u.pointerType !== "touch" || a.pointerType !== "touch" || u.pointerId === a.pointerId) return;
          u.preventDefault();
          e.dispatchEvent(new FlashEvent(FlashMouseEvent.POINTER_CANCEL));
          l(FlashMouseEvent.MOUSE_UP, a);
          r = false;
          s = u;
          o = f(a, s);
          c = true;
        } else {
          if (!u.isPrimary) return;
          u.preventDefault();
          d = true;
          c = false;
          a = u;
          let p = resolveCanvasPoint(i, u, e);
          updateFocusedTextFieldOnMouseDown(e, p.x, p.y);
          l(FlashMouseEvent.MOUSE_MOVE, u);
          r = true;
          l(FlashMouseEvent.MOUSE_DOWN, u);
        }
        try {
          i.setPointerCapture?.(u.pointerId);
        } catch {}
      }
    },
    { passive: false },
  );
  i.addEventListener("pointermove", (u) => {
    if (a?.pointerId === u.pointerId) a = u;
    else if (s?.pointerId === u.pointerId) s = u;
    else return;
    if (!c) {
      l(FlashMouseEvent.MOUSE_MOVE, u);
      return;
    }
    if (a == null || s == null) return;
    let p = f(a, s);
    if (Math.abs(p - o) < 12 || (p < o * 1.5 && p > o / 1.5)) return;
    let m = Math.sign(p - o);
    o = p;
    l(
      FlashMouseEvent.MOUSE_WHEEL,
      new WheelEvent("wheel", {
        clientX: (a.clientX + s.clientX) / 2,
        clientY: (a.clientY + s.clientY) / 2,
        ctrlKey: true,
      }),
      { delta: m },
    );
  });
  let b = __name((u) => {
    if (a?.pointerId === u.pointerId) {
      if (!c) {
        l(FlashMouseEvent.MOUSE_UP, u);
        r = false;
      }
      a = null;
    } else {
      if (s?.pointerId === u.pointerId) {
        s = null;
      }
    }
  }, "finishTouch");
  i.addEventListener("pointerup", b);
  let _ = __name((u) => {
    if (a?.pointerId === u.pointerId) {
      e.dispatchEvent(new FlashEvent(FlashMouseEvent.POINTER_CANCEL));
      b(a);
    } else {
      if (s?.pointerId === u.pointerId) {
        b(s);
      }
    }
  }, "cancelTouch");
  i.addEventListener("pointercancel", _);
  i.addEventListener("lostpointercapture", _);
  i.addEventListener("mousemove", (u) => {
    if (!(a != null || s != null)) {
      l(FlashMouseEvent.MOUSE_MOVE, u);
    }
  });
  i.addEventListener("mousedown", (u) => {
    if (d) {
      u.preventDefault();
      return;
    }
    i.focus();
    if (u.button !== 0 || isMacControlClick(u)) return;
    let p = resolveCanvasPoint(i, u, e);
    updateFocusedTextFieldOnMouseDown(e, p.x, p.y);
    r = true;
    l(FlashMouseEvent.MOUSE_DOWN, u);
  });
  i.addEventListener("mouseup", (u) => {
    if (!(d || u.button !== 0 || (!r && isMacControlClick(u)))) {
      l(FlashMouseEvent.MOUSE_UP, u);
      r = false;
    }
  });
  i.addEventListener("click", (u) => {
    if (!(u.button !== 0 || isMacControlClick(u) || (c && u.detail !== 0))) {
      l(FlashMouseEvent.CLICK, u);
    }
  });
  i.addEventListener("dblclick", (u) => {
    if (!(u.button !== 0 || isMacControlClick(u) || c)) {
      l(FlashMouseEvent.DOUBLE_CLICK, u);
    }
  });
  i.addEventListener("contextmenu", (u) => {
    if (!d && (u.button === 2 || isMacControlClick(u))) {
      u.preventDefault();
      let { x: p, y: m } = resolveCanvasPoint(i, u, e);
      let v = findDeepestDisplayObjectAtPoint(e, p, m);
      if (v instanceof TextField && v.replaceRangeWithText() && t(u, v)) return;
      l(FlashMouseEvent.RIGHT_CLICK, u);
    }
  });
  i.addEventListener(
    "wheel",
    (u) => {
      let p = resolveFlashWheelEvent(u);
      if (p != null) {
        if (shouldSuppressBrowserCtrlWheelDefault(u)) {
          u.preventDefault();
        }
        l(p.type, u, { delta: p.delta });
      }
    },
    { passive: false },
  );
  i.addEventListener("mouseenter", (u) => {
    l(FlashMouseEvent.MOUSE_OVER, u);
  });
  i.addEventListener("mouseleave", () => {
    if (!(a != null || s != null)) {
      r = false;
      e.dispatchEvent(new FlashEvent(FlashEvent.MOUSE_LEAVE));
      e.dispatchEvent(new FlashMouseEvent(FlashMouseEvent.MOUSE_OUT, false, false));
    }
  });
  return () => c;
}
__name(dispatchFrameEventToBranch, "installMouseBridge");
function updateFocusedTextFieldOnMouseDown(i, e, t) {
  let r = i.focus;
  let a = findDisplayMouseTarget(i, e, t, FlashMouseEvent.MOUSE_DOWN, false);
  let s = a instanceof TextField && a.selectable ? a : null;
  if (r == null) {
    if (s == null) {
      i.dispatchEvent(new FlashFocusEvent(FlashFocusEvent.MOUSE_FOCUS_CHANGE));
    }
    return;
  }
  if (r instanceof TextField) {
    if (s != null && s !== r) {
      i.focus = s;
      return;
    }
    if (!(displayObjectContainsStagePoint(r, e, t) || r.keepsFocusOnOutsideClick)) {
      i.focus = null;
    }
  }
}
__name(updateFocusedTextFieldOnMouseDown, "updateFocusedTextFieldOnMouseDown");
