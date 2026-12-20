function replaceBytes(i, e) {
  let position = i.position;
  i.clear();
  i.writeBytes(toByteArray(e));
  i.position = Math.min(position, i.length);
}
__name(replaceBytes, "replaceBytes_");
