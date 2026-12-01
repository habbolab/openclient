var canvasBoundsRect = new Rectangle();
function countSpaces(i) {
  let e = 0;
  for (let t = 0; t < i.length; t++)
    if (i.charCodeAt(t) === 32) {
      e++;
    }
  return e;
}
__name(countSpaces, "countSpaces");
