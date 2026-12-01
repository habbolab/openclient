function decode(i, e = "utf8") {
  return new TextDecoder(e).decode(i);
}
__name(decode, "decode");
