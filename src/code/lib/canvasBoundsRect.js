var canvasBoundsRect = new Rectangle();
function countSpaces(text) {
  let spaceCount = 0;
  for (let i = 0; i < text.length; i++)
    if (text.charCodeAt(i) === 32) {
      spaceCount++;
    }
  return spaceCount;
}
__name(countSpaces, "countSpaces");
