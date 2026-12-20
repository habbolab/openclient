function toCssRgba(color, alpha = 1) {
  let rgb = toRgb24(color);
  let red = (rgb >>> 16) & 255;
  let green = (rgb >>> 8) & 255;
  let blue = rgb & 255;
  return `rgba(${red}, ${green}, ${blue}, ${Math.max(0, Math.min(1, alpha))})`;
}
__name(toCssRgba, "toCssRgba");
function assignStage(displayObject, newStage, silent = false) {
  let stage = displayObject.stage;
  if (!silent && newStage == null && stage != null && stage.focus != null) {
    let focusedObject = stage.focus;
    for (; focusedObject != null;) {
      if (focusedObject === displayObject) {
        stage.focus = null;
        break;
      }
      focusedObject = focusedObject.parent;
    }
  }
  displayObject.stage = newStage;
  if (!silent && stage !== newStage) {
    if (stage == null && newStage != null) {
      displayObject.dispatchEvent(new FlashEvent(FlashEvent.ADDED_TO_STAGE));
    } else {
      if (stage != null && newStage == null) {
        displayObject.dispatchEvent(new FlashEvent(FlashEvent.REMOVED_FROM_STAGE));
      }
    }
  }
  for (let child of displayObject.getDisplayChildren()) assignStage(child, newStage, silent);
}
__name(assignStage, "assignStage");
