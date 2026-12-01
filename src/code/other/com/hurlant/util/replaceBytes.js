function replaceBytes(i, e) {
  let t = i.position;
  i.clear();
  i.writeBytes(toByteArray(e));
  i.position = Math.min(t, i.length);
}
__name(replaceBytes, "replaceBytes_");
