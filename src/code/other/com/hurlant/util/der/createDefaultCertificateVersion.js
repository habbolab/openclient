function createDefaultCertificateVersion() {
  let i = new Sequence(0, 0);
  let e = new Integer(2, 1, Hex.toArray("00"));
  i.push(e);
  i.version = e;
  return i;
}
__name(createDefaultCertificateVersion, "createDefaultCertificateVersion");
