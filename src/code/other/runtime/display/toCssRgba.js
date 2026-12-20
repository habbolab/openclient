function toCssRgba(i, e = 1) {
  let t = toRgb24(i);
  let r = (t >>> 16) & 255;
  let a = (t >>> 8) & 255;
  let s = t & 255;
  return `rgba(${r}, ${a}, ${s}, ${Math.max(0, Math.min(1, e))})`;
}
__name(toCssRgba, "toCssRgba");
function assignStage(i, e, t = false) {
  let stage = i.stage;
  if (!t && e == null && stage != null && stage.focus != null) {
    let a = stage.focus;
    for (; a != null;) {
      if (a === i) {
        stage.focus = null;
        break;
      }
      a = a.parent;
    }
  }
  i.stage = e;
  if (!t && stage !== e) {
    if (stage == null && e != null) {
      i.dispatchEvent(new FlashEvent(FlashEvent.ADDED_TO_STAGE));
    } else {
      if (stage != null && e == null) {
        i.dispatchEvent(new FlashEvent(FlashEvent.REMOVED_FROM_STAGE));
      }
    }
  }
  for (let a of i.getDisplayChildren()) assignStage(a, e, t);
}
__name(assignStage, "assignStage");
