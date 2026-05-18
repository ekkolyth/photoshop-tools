import type { Png24Prefs } from "@type/export-layers";
import { FormatId } from "@type/export-layers";
import { matteToRgb } from "./matte";
import type { FormatPlugin } from "./types";

var ID_EXPR = app.charIDToTypeID("Expr");
var ID_USNG = app.charIDToTypeID("Usng");
var ID_OP = app.charIDToTypeID("Op  ");
var ID_SWOP = app.charIDToTypeID("SWOp");
var ID_OPSA = app.charIDToTypeID("OpSa");
var ID_FMT = app.charIDToTypeID("Fmt ");
var ID_IRFM = app.charIDToTypeID("IRFm");
var ID_PN24 = app.charIDToTypeID("PN24");
var ID_INTR = app.charIDToTypeID("Intr");
var ID_TRNS = app.charIDToTypeID("Trns");
var ID_MTT = app.charIDToTypeID("Mtt ");
var ID_MTTR = app.charIDToTypeID("MttR");
var ID_MTTG = app.charIDToTypeID("MttG");
var ID_MTTB = app.charIDToTypeID("MttB");
var ID_SHTM = app.charIDToTypeID("SHTM");
var ID_SIMG = app.charIDToTypeID("SImg");
var ID_SSSO = app.charIDToTypeID("SSSO");
var ID_SSLT = app.charIDToTypeID("SSLt");
var ID_DIDR = app.charIDToTypeID("DIDr");
var ID_IN = app.charIDToTypeID("In  ");
var ID_SAVE_FOR_WEB = app.stringIDToTypeID("SaveForWeb");

export const png24: FormatPlugin<Png24Prefs> = {
  id: FormatId.Png24,
  fileExtension: ".png",
  save: (file, prefs) => {
    var matte = matteToRgb(prefs.matte);
    var desc = new ActionDescriptor();
    var inner = new ActionDescriptor();
    inner.putEnumerated(ID_OP, ID_SWOP, ID_OPSA);
    inner.putEnumerated(ID_FMT, ID_IRFM, ID_PN24);
    inner.putBoolean(ID_INTR, prefs.interlaced);
    inner.putBoolean(ID_TRNS, prefs.transparency);
    inner.putBoolean(ID_MTT, true);
    inner.putInteger(ID_MTTR, matte.red);
    inner.putInteger(ID_MTTG, matte.green);
    inner.putInteger(ID_MTTB, matte.blue);
    inner.putBoolean(ID_SHTM, false);
    inner.putBoolean(ID_SIMG, true);
    inner.putBoolean(ID_SSSO, false);
    inner.putList(ID_SSLT, new ActionList());
    inner.putBoolean(ID_DIDR, false);
    inner.putPath(ID_IN, file);
    desc.putObject(ID_USNG, ID_SAVE_FOR_WEB, inner);
    app.executeAction(ID_EXPR, desc, DialogModes.NO);
  },
};
