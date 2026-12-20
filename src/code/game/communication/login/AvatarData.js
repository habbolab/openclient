var AvatarData = class {
  static {
    __name(this, "AvatarData");
  }
  id = 0;
  uniqueId = "";
  name = "";
  motto = "";
  figure = "";
  gender = "";
  head_figure = "";
  _lastWebAccess = 0;
  habboClubMember = false;
  buildersClubMember = false;
  creationTime = "";
  constructor(data) {
    if (data != null) {
      this.uniqueId = data.uniqueId ?? "";
      this.name = data.name ?? "";
      this.motto = data.motto ?? "";
      this.figure = data.figureString ?? "";
      this.gender = data.gender ?? "";
      this.head_figure = data.head_figure ?? "";
      this._lastWebAccess = data.lastWebAccess ?? 0;
      this.habboClubMember = data.habboClubMember === true || data.habboClubMember === "true";
      this.buildersClubMember = data.buildersClubMember === true || data.buildersClubMember === "true";
      this.creationTime = data.creationTime ?? "";
    }
  }
};
