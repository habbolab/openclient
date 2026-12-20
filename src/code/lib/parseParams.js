function parseParams(text) {
  let params = [];
  let pattern = /<param\b([^>]*)\/>/gi;
  let match;
  for (; (match = pattern.exec(text)) != null;) {
    let attributes = parseAttributes(match[1] ?? "");
    let key = attributes.get("key");
    let value = attributes.get("value");
    if (key != null && value != null) {
      params.push({ key, value });
    }
  }
  return params;
}
__name(parseParams, "parseParams");
function parseAttributes(text) {
  let map = new Map();
  let pattern = /(\w+)=(?:"([^"]*)"|'([^']*)')/g;
  let match;
  for (; (match = pattern.exec(text)) != null;) map.set(match[1], match[2] ?? match[3] ?? "");
  return map;
}
__name(parseAttributes, "parseAttributes");
function stripFileExtension(fileName) {
  let dotIndex = fileName.lastIndexOf(".");
  return dotIndex >= 0 ? fileName.slice(0, dotIndex) : fileName;
}
__name(stripFileExtension, "stripExtension");
