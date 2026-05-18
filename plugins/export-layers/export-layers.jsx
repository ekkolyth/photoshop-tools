#target photoshop
function _type_of(obj) {
    "@swc/helpers - typeof";
    return obj && typeof Symbol !== "undefined" && obj.constructor === Symbol ? "symbol" : typeof obj;
}
(function() {
    "use strict";
    //#region modules/lib/polyfills.ts
    if (!Array.prototype.indexOf) Array.prototype.indexOf = function(item, from) {
        var start = from != null ? from : 0;
        for(var i = start; i < this.length; i++)if (this[i] === item) return i;
        return -1;
    };
    if (!Array.prototype.forEach) Array.prototype.forEach = function(cb) {
        for(var i = 0; i < this.length; i++)cb(this[i], i, this);
    };
    if (!Array.prototype.map) Array.prototype.map = function(cb) {
        var out = [];
        for(var i = 0; i < this.length; i++)out.push(cb(this[i], i, this));
        return out;
    };
    if (!Array.prototype.filter) Array.prototype.filter = function(cb) {
        var out = [];
        for(var i = 0; i < this.length; i++)if (cb(this[i], i, this)) out.push(this[i]);
        return out;
    };
    if (typeof JSON === "undefined") {
        var quoteString = function quoteString(s) {
            var out = "\"";
            for(var i = 0; i < s.length; i++){
                var ch = s.charAt(i);
                var code = s.charCodeAt(i);
                if (ch === "\\") out += "\\\\";
                else if (ch === "\"") out += "\\\"";
                else if (ch === "\n") out += "\\n";
                else if (ch === "\r") out += "\\r";
                else if (ch === "	") out += "\\t";
                else if (code < 32) {
                    var hex = code.toString(16);
                    while(hex.length < 4)hex = "0" + hex;
                    out += "\\u" + hex;
                } else out += ch;
            }
            return out + "\"";
        };
        var jsonStringify = function jsonStringify1(value) {
            if (value === null || typeof value === "undefined") return "null";
            if (typeof value === "boolean") return value ? "true" : "false";
            if (typeof value === "number") return isFinite(value) ? String(value) : "null";
            if (typeof value === "string") return quoteString(value);
            if (Object.prototype.toString.call(value) === "[object Array]") {
                var arr = value;
                var parts = [];
                for(var i = 0; i < arr.length; i++)parts.push(jsonStringify(arr[i]));
                return "[" + parts.join(",") + "]";
            }
            if ((typeof value === "undefined" ? "undefined" : _type_of(value)) === "object") {
                var obj = value;
                var entries = [];
                for(var key in obj)if (Object.prototype.hasOwnProperty.call(obj, key)) {
                    var v = obj[key];
                    if (typeof v !== "undefined" && typeof v !== "function") entries.push(quoteString(key) + ":" + jsonStringify(v));
                }
                return "{" + entries.join(",") + "}";
            }
            return "null";
        };
        var jsonParse = function jsonParse(text) {
            return eval("(" + text + ")");
        };
        var globalHost = typeof $ !== "undefined" && $ && $.global ? $.global : void 0;
        globalHost.JSON = {
            stringify: jsonStringify,
            parse: jsonParse
        };
    }
    //#endregion
    //#region modules/src/export-layers/export/bootstrap.ts
    function bootstrap(run) {
        try {
            if (!app.documents || app.documents.length === 0) {
                alert("Open a Photoshop document before running this script.");
                return;
            }
            var prevUnits = app.preferences.rulerUnits;
            app.preferences.rulerUnits = Units.PIXELS;
            try {
                run();
            } finally{
                app.preferences.rulerUnits = prevUnits;
            }
        } catch (err) {
            var message = err && err.message ? err.message : String(err);
            alert("export-layers error: " + message);
        }
    }
    //#endregion
    //#region modules/types/export-layers.ts
    var FileNameType = {
        AsLayers: "asLayers",
        IndexAsc: "indexAsc",
        IndexDesc: "indexDesc",
        AsLayersNoExt: "asLayersNoExt",
        AsLayersWithGroup: "asLayersWithGroup"
    };
    var LetterCase = {
        Keep: "keep",
        Lower: "lower",
        Upper: "upper"
    };
    var TrimPrefType = {
        DontTrim: "dontTrim",
        Individual: "individual",
        IndividualUseTrim: "individualUseTrim",
        Combined: "combined"
    };
    var ExportLayerTarget = {
        AllLayers: "allLayers",
        SelectedLayers: "selectedLayers"
    };
    var Matte = {
        None: "none",
        White: "white",
        Black: "black",
        Gray: "gray",
        BackgroundColor: "background",
        ForegroundColor: "foreground",
        NetscapeGray: "netscapeGray"
    };
    var FormatId = {
        Png24: "PNG-24",
        Png8: "PNG-8",
        Jpg: "JPG",
        Psd: "PSD",
        Tga: "TGA",
        Bmp: "BMP",
        Gif: "GIF",
        Pdf: "PDF",
        Tiff: "TIFF"
    };
    //#endregion
    //#region modules/src/export-layers/dialog/construct.ts
    function m(values) {
        return values;
    }
    function buildDialog() {
        var dialog = new Window("dialog", void 0, void 0, {
            closeButton: false,
            resizeable: true
        });
        dialog.text = "Export Layers";
        dialog.orientation = "column";
        dialog.alignChildren = [
            "center",
            "center"
        ];
        dialog.spacing = 5;
        dialog.margins = m([
            10,
            10,
            10,
            5
        ]);
        var grpColContainer = dialog.add("group", void 0, {
            name: "grpColContainer"
        });
        grpColContainer.orientation = "row";
        grpColContainer.alignChildren = [
            "center",
            "center"
        ];
        grpColContainer.spacing = 10;
        grpColContainer.margins = 0;
        var grpCol1 = grpColContainer.add("group", void 0, {
            name: "grpCol1"
        });
        grpCol1.orientation = "column";
        grpCol1.alignChildren = [
            "left",
            "center"
        ];
        grpCol1.spacing = 17;
        grpCol1.margins = 0;
        grpCol1.alignment = [
            "center",
            "top"
        ];
        var pnlDestination = grpCol1.add("panel", void 0, void 0, {
            name: "pnlDestination"
        });
        pnlDestination.text = "Output Destination";
        pnlDestination.orientation = "row";
        pnlDestination.alignChildren = [
            "left",
            "center"
        ];
        pnlDestination.spacing = 10;
        pnlDestination.margins = 10;
        pnlDestination.alignment = [
            "left",
            "center"
        ];
        var txtDestination = pnlDestination.add("edittext", void 0, void 0, {
            name: "txtDestination"
        });
        txtDestination.helpTip = "Where to save the files";
        txtDestination.preferredSize.width = 200;
        var btnBrowse = pnlDestination.add("button", void 0, void 0, {
            name: "btnBrowse"
        });
        btnBrowse.text = "Browse...";
        btnBrowse.justify = "left";
        var pnlExport = grpCol1.add("panel", void 0, void 0, {
            name: "pnlExport"
        });
        pnlExport.text = "Export";
        pnlExport.orientation = "column";
        pnlExport.alignChildren = [
            "left",
            "top"
        ];
        pnlExport.spacing = 11;
        pnlExport.margins = 10;
        pnlExport.alignment = [
            "fill",
            "center"
        ];
        var grpExport = pnlExport.add("group", void 0, {
            name: "grpExport"
        });
        grpExport.orientation = "row";
        grpExport.alignChildren = [
            "left",
            "center"
        ];
        grpExport.spacing = 10;
        grpExport.margins = 0;
        var radioAll = grpExport.add("radiobutton", void 0, void 0, {
            name: "radioAll"
        });
        radioAll.helpTip = "Exports all layers";
        radioAll.text = "All Layers";
        radioAll.value = true;
        var radioSelected = grpExport.add("radiobutton", void 0, void 0, {
            name: "radioSelected"
        });
        radioSelected.helpTip = "Only exports selected group. Must select a group to be enabled.";
        radioSelected.text = "Selected Group";
        var grpIgnore = pnlExport.add("group", void 0, {
            name: "grpIgnore"
        });
        grpIgnore.orientation = "column";
        grpIgnore.alignChildren = [
            "left",
            "center"
        ];
        grpIgnore.spacing = 5;
        grpIgnore.margins = 0;
        var cbVisibleOnly = grpIgnore.add("checkbox", void 0, void 0, {
            name: "cbVisibleOnly"
        });
        cbVisibleOnly.helpTip = "Whether to export only visible layers";
        cbVisibleOnly.text = "Visible Only";
        var grpIgnorePrefix = grpIgnore.add("group", void 0, {
            name: "grpIgnorePrefix"
        });
        grpIgnorePrefix.orientation = "row";
        grpIgnorePrefix.alignChildren = [
            "left",
            "center"
        ];
        grpIgnorePrefix.spacing = 10;
        grpIgnorePrefix.margins = 0;
        var cbIgnorePrefix = grpIgnorePrefix.add("checkbox", void 0, void 0, {
            name: "cbIgnorePrefix"
        });
        cbIgnorePrefix.helpTip = "Ignore layers starting with";
        cbIgnorePrefix.text = "Ignore Layers Starting With ";
        var txtIgnorePrefix = grpIgnorePrefix.add("edittext", void 0, void 0, {
            name: "txtIgnorePrefix"
        });
        txtIgnorePrefix.helpTip = "The prefix to match against";
        txtIgnorePrefix.text = "!";
        txtIgnorePrefix.preferredSize.width = 31;
        var pnlNameFiles = grpCol1.add("panel", void 0, void 0, {
            name: "pnlNameFiles"
        });
        pnlNameFiles.text = "Filenames";
        pnlNameFiles.orientation = "column";
        pnlNameFiles.alignChildren = [
            "left",
            "top"
        ];
        pnlNameFiles.spacing = 4;
        pnlNameFiles.margins = m([
            10,
            10,
            10,
            10
        ]);
        pnlNameFiles.alignment = [
            "fill",
            "center"
        ];
        var ddNameAs_array = [
            "Use layer name (strip extension)",
            "Use layer name (keep extension)",
            "Use layer and parent group names",
            "Use index descending",
            "Use index ascending"
        ];
        var ddNameAs = pnlNameFiles.add("dropdownlist", void 0, ddNameAs_array, {
            name: "ddNameAs"
        });
        ddNameAs.selection = 0;
        var grpDelimiter = pnlNameFiles.add("group", void 0, {
            name: "grpDelimiter"
        });
        grpDelimiter.orientation = "row";
        grpDelimiter.alignChildren = [
            "left",
            "center"
        ];
        grpDelimiter.spacing = 10;
        grpDelimiter.margins = 0;
        var cbDelimiter = grpDelimiter.add("checkbox", void 0, void 0, {
            name: "cbDelimiter"
        });
        cbDelimiter.helpTip = "Whether to use a custom delimiter between words";
        cbDelimiter.text = "Use Custom Delimiter";
        var txtDelimiter = grpDelimiter.add("edittext", void 0, void 0, {
            name: "txtDelimiter"
        });
        txtDelimiter.helpTip = "The delimiter to use between words";
        txtDelimiter.text = "_";
        txtDelimiter.preferredSize.width = 22;
        var grpCasing = pnlNameFiles.add("group", void 0, {
            name: "grpCasing"
        });
        grpCasing.orientation = "row";
        grpCasing.alignChildren = [
            "left",
            "center"
        ];
        grpCasing.spacing = 10;
        grpCasing.margins = 0;
        var lblLetterCasing = grpCasing.add("statictext", void 0, void 0, {
            name: "lblLetterCasing"
        });
        lblLetterCasing.text = "Letter Casing";
        var ddLetterCasing_array = [
            "Keep",
            "Lowercase",
            "Uppercase"
        ];
        var ddLetterCasing = grpCasing.add("dropdownlist", void 0, ddLetterCasing_array, {
            name: "ddLetterCasing"
        });
        ddLetterCasing.selection = 0;
        var grpPrefixSuffixWrapper = pnlNameFiles.add("group", void 0, {
            name: "grpPrefixSuffixWrapper"
        });
        grpPrefixSuffixWrapper.orientation = "column";
        grpPrefixSuffixWrapper.alignChildren = [
            "left",
            "center"
        ];
        grpPrefixSuffixWrapper.spacing = 0;
        grpPrefixSuffixWrapper.margins = 0;
        var grpPrefixSuffixLabel = grpPrefixSuffixWrapper.add("group", void 0, {
            name: "grpPrefixSuffixLabel"
        });
        grpPrefixSuffixLabel.orientation = "row";
        grpPrefixSuffixLabel.alignChildren = [
            "left",
            "center"
        ];
        grpPrefixSuffixLabel.spacing = 81;
        grpPrefixSuffixLabel.margins = m([
            0,
            0,
            0,
            0
        ]);
        var lblPrefix = grpPrefixSuffixLabel.add("statictext", void 0, void 0, {
            name: "lblPrefix"
        });
        lblPrefix.text = "Prefix";
        lblPrefix.alignment = [
            "left",
            "center"
        ];
        var lblSuffix = grpPrefixSuffixLabel.add("statictext", void 0, void 0, {
            name: "lblSuffix"
        });
        lblSuffix.text = "Suffix";
        var grpPrefixSuffix = grpPrefixSuffixWrapper.add("group", void 0, {
            name: "grpPrefixSuffix"
        });
        grpPrefixSuffix.orientation = "row";
        grpPrefixSuffix.alignChildren = [
            "left",
            "center"
        ];
        grpPrefixSuffix.spacing = 2;
        grpPrefixSuffix.margins = 0;
        var txtPrefix = grpPrefixSuffix.add("edittext", void 0, void 0, {
            name: "txtPrefix"
        });
        txtPrefix.helpTip = "Prefix will be added before every layer name";
        txtPrefix.preferredSize.width = 100;
        var lblEllipsis = grpPrefixSuffix.add("statictext", void 0, void 0, {
            name: "lblEllipsis"
        });
        lblEllipsis.text = "...";
        var txtSuffix = grpPrefixSuffix.add("edittext", void 0, void 0, {
            name: "txtSuffix"
        });
        txtSuffix.helpTip = "Suffix will be added after every layer name";
        txtSuffix.preferredSize.width = 100;
        var grpCol2 = grpColContainer.add("group", void 0, {
            name: "grpCol2"
        });
        grpCol2.orientation = "column";
        grpCol2.alignChildren = [
            "left",
            "center"
        ];
        grpCol2.spacing = 10;
        grpCol2.margins = 0;
        grpCol2.alignment = [
            "center",
            "top"
        ];
        var grpActions = grpCol2.add("group", void 0, {
            name: "grpActions"
        });
        grpActions.orientation = "column";
        grpActions.alignChildren = [
            "fill",
            "top"
        ];
        grpActions.spacing = 5;
        grpActions.margins = m([
            0,
            0,
            0,
            1
        ]);
        grpActions.alignment = [
            "fill",
            "center"
        ];
        var grpRunCancel = grpActions.add("group", void 0, {
            name: "grpRunCancel"
        });
        grpRunCancel.orientation = "row";
        grpRunCancel.alignChildren = [
            "fill",
            "top"
        ];
        grpRunCancel.spacing = 10;
        grpRunCancel.margins = 0;
        var btnRun = grpRunCancel.add("button", void 0, void 0, {
            name: "btnRun"
        });
        btnRun.helpTip = "Runs the script with the selected settings";
        btnRun.text = "Run";
        btnRun.alignment = [
            "fill",
            "center"
        ];
        var btnCancel = grpRunCancel.add("button", void 0, void 0, {
            name: "btnCancel"
        });
        btnCancel.helpTip = "Closes the dialog and does not save any changes";
        btnCancel.text = "Cancel";
        btnCancel.alignment = [
            "fill",
            "center"
        ];
        var cbOverwriteFiles = grpActions.add("checkbox", void 0, void 0, {
            name: "cbOverwriteFiles"
        });
        cbOverwriteFiles.helpTip = "If checked, will overwrite existing files if they have the same name. Otherwise it will make unique copies";
        cbOverwriteFiles.text = "Overwrite Existing Files";
        cbOverwriteFiles.alignment = [
            "center",
            "top"
        ];
        var pnlOutput = grpCol2.add("panel", void 0, void 0, {
            name: "pnlOutput"
        });
        pnlOutput.text = "Output Options";
        pnlOutput.orientation = "column";
        pnlOutput.alignChildren = [
            "left",
            "top"
        ];
        pnlOutput.spacing = 10;
        pnlOutput.margins = 10;
        pnlOutput.alignment = [
            "fill",
            "center"
        ];
        var grpGroupsAs = pnlOutput.add("group", void 0, {
            name: "grpGroupsAs"
        });
        grpGroupsAs.orientation = "column";
        grpGroupsAs.alignChildren = [
            "left",
            "center"
        ];
        grpGroupsAs.spacing = 5;
        grpGroupsAs.margins = 0;
        var cbGroupsAsFolders = grpGroupsAs.add("checkbox", void 0, void 0, {
            name: "cbGroupsAsFolders"
        });
        cbGroupsAsFolders.helpTip = "Groups and sub-groups are saved as directories.";
        cbGroupsAsFolders.text = "Groups as Folders";
        var cbTopGroupsAsFolders = grpGroupsAs.add("checkbox", void 0, void 0, {
            name: "cbTopGroupsAsFolders"
        });
        cbTopGroupsAsFolders.helpTip = "Groups are saved as directories. Layers in nested groups will be saved in their topmost group.";
        cbTopGroupsAsFolders.text = "Top Groups as Folders";
        var cbTopGroupsAsLayers = grpGroupsAs.add("checkbox", void 0, void 0, {
            name: "cbTopGroupsAsLayers"
        });
        cbTopGroupsAsLayers.helpTip = "Top level groups will merge all their children into a single layer before export";
        cbTopGroupsAsLayers.text = "Merge Groups as Layers";
        var dvdrOutput = pnlOutput.add("panel", void 0, void 0, {
            name: "dvdrOutput"
        });
        dvdrOutput.alignment = "fill";
        var grpForegroundBackground = pnlOutput.add("group", void 0, {
            name: "grpForegroundBackground"
        });
        grpForegroundBackground.orientation = "column";
        grpForegroundBackground.alignChildren = [
            "left",
            "center"
        ];
        grpForegroundBackground.spacing = 5;
        grpForegroundBackground.margins = 0;
        var cbForeground = grpForegroundBackground.add("checkbox", void 0, void 0, {
            name: "cbForeground"
        });
        cbForeground.helpTip = "The top layer will be used as a foreground in every export.";
        cbForeground.text = "Top Layer as Foreground";
        var cbBackground = grpForegroundBackground.add("checkbox", void 0, void 0, {
            name: "cbBackground"
        });
        cbBackground.helpTip = "The bottom layer will be used as a background in every export.";
        cbBackground.text = "Bottom Layer as Background";
        var pnlModifyLayers = grpCol2.add("panel", void 0, void 0, {
            name: "pnlModifyLayers"
        });
        pnlModifyLayers.text = "Modify Layers";
        pnlModifyLayers.orientation = "column";
        pnlModifyLayers.alignChildren = [
            "left",
            "top"
        ];
        pnlModifyLayers.spacing = 5;
        pnlModifyLayers.margins = 10;
        pnlModifyLayers.alignment = [
            "fill",
            "center"
        ];
        var grpTrim = pnlModifyLayers.add("group", void 0, {
            name: "grpTrim"
        });
        grpTrim.orientation = "row";
        grpTrim.alignChildren = [
            "left",
            "center"
        ];
        grpTrim.spacing = 10;
        grpTrim.margins = 0;
        var cbTrim = grpTrim.add("checkbox", void 0, void 0, {
            name: "cbTrim"
        });
        cbTrim.helpTip = "Whether to trim before export";
        cbTrim.text = "Trim";
        var ddTrim_array = [
            "Each Layer",
            "Each Layer (use trim())",
            "Combined"
        ];
        var ddTrim = grpTrim.add("dropdownlist", void 0, ddTrim_array, {
            name: "ddTrim"
        });
        ddTrim.selection = 0;
        var grpPadding = pnlModifyLayers.add("group", void 0, {
            name: "grpPadding"
        });
        grpPadding.orientation = "row";
        grpPadding.alignChildren = [
            "left",
            "center"
        ];
        grpPadding.spacing = 10;
        grpPadding.margins = 0;
        var cbPadding = grpPadding.add("checkbox", void 0, void 0, {
            name: "cbPadding"
        });
        cbPadding.helpTip = "Whether to add padding to every layer before export";
        cbPadding.text = "Padding";
        var grpPaddingLabel = grpPadding.add("group", void 0, {
            name: "grpPaddingLabel"
        });
        grpPaddingLabel.orientation = "row";
        grpPaddingLabel.alignChildren = [
            "left",
            "center"
        ];
        grpPaddingLabel.spacing = 0;
        grpPaddingLabel.margins = 0;
        var txtPadding = grpPaddingLabel.add("edittext", void 0, void 0, {
            name: "txtPadding"
        });
        txtPadding.text = "0";
        txtPadding.preferredSize.width = 29;
        var lblPadding = grpPaddingLabel.add("statictext", void 0, void 0, {
            name: "lblPadding"
        });
        lblPadding.text = "px";
        var grpScale = pnlModifyLayers.add("group", void 0, {
            name: "grpScale"
        });
        grpScale.orientation = "row";
        grpScale.alignChildren = [
            "left",
            "center"
        ];
        grpScale.spacing = 10;
        grpScale.margins = 0;
        var cbScale = grpScale.add("checkbox", void 0, void 0, {
            name: "cbScale"
        });
        cbScale.helpTip = "Whether to scale every layer before export";
        cbScale.text = "Scale";
        var grpScaleLabel = grpScale.add("group", void 0, {
            name: "grpScaleLabel"
        });
        grpScaleLabel.orientation = "row";
        grpScaleLabel.alignChildren = [
            "left",
            "center"
        ];
        grpScaleLabel.spacing = 0;
        grpScaleLabel.margins = 0;
        var txtScale = grpScaleLabel.add("edittext", void 0, void 0, {
            name: "txtScale"
        });
        txtScale.text = "100";
        txtScale.preferredSize.width = 36;
        var lblScale = grpScaleLabel.add("statictext", void 0, void 0, {
            name: "lblScale"
        });
        lblScale.text = "%";
        var pnlExportAs = dialog.add("panel", void 0, void 0, {
            name: "pnlExportAs",
            borderStyle: "none"
        });
        pnlExportAs.text = "Export As";
        pnlExportAs.orientation = "column";
        pnlExportAs.alignChildren = [
            "center",
            "center"
        ];
        pnlExportAs.spacing = 10;
        pnlExportAs.margins = m([
            0,
            6,
            0,
            0
        ]);
        pnlExportAs.alignment = [
            "fill",
            "center"
        ];
        var tabpnlExportOptions = pnlExportAs.add("tabbedpanel", void 0, void 0, {
            name: "tabpnlExportOptions"
        });
        var tabpnlExtras = tabpnlExportOptions;
        tabpnlExtras.alignChildren = "fill";
        tabpnlExportOptions.preferredSize.width = 554.625;
        tabpnlExtras.margins = 0;
        tabpnlExportOptions.alignment = [
            "fill",
            "center"
        ];
        var tabPng24 = tabpnlExportOptions.add("tab", void 0, void 0, {
            name: "tabPng24"
        });
        tabPng24.text = "PNG-24";
        tabPng24.orientation = "column";
        tabPng24.alignChildren = [
            "left",
            "top"
        ];
        tabPng24.spacing = 5;
        tabPng24.margins = 10;
        var grpPng24Matte = tabPng24.add("group", void 0, {
            name: "grpPng24Matte"
        });
        grpPng24Matte.orientation = "row";
        grpPng24Matte.alignChildren = [
            "left",
            "center"
        ];
        grpPng24Matte.spacing = 10;
        grpPng24Matte.margins = 0;
        var lblPng24Matte = grpPng24Matte.add("statictext", void 0, void 0, {
            name: "lblPng24Matte"
        });
        lblPng24Matte.text = "Matte";
        var ddPng24Matte_array = [
            "White",
            "Black",
            "Gray",
            "-",
            "Background",
            "Foreground"
        ];
        var ddPng24Matte = grpPng24Matte.add("dropdownlist", void 0, ddPng24Matte_array, {
            name: "ddPng24Matte"
        });
        ddPng24Matte.selection = 0;
        var cbPng24Transparency = tabPng24.add("checkbox", void 0, void 0, {
            name: "cbPng24Transparency"
        });
        cbPng24Transparency.text = "Transparency";
        var cbPng24Interlaced = tabPng24.add("checkbox", void 0, void 0, {
            name: "cbPng24Interlaced"
        });
        cbPng24Interlaced.text = "Interlaced";
        var tabPng8 = tabpnlExportOptions.add("tab", void 0, void 0, {
            name: "tabPng8"
        });
        tabPng8.text = "PNG-8";
        tabPng8.orientation = "column";
        tabPng8.alignChildren = [
            "left",
            "top"
        ];
        tabPng8.spacing = 5;
        tabPng8.margins = 10;
        var grpPng8ColorReduction = tabPng8.add("group", void 0, {
            name: "grpPng8ColorReduction"
        });
        grpPng8ColorReduction.orientation = "row";
        grpPng8ColorReduction.alignChildren = [
            "left",
            "center"
        ];
        grpPng8ColorReduction.spacing = 10;
        grpPng8ColorReduction.margins = 0;
        var lblPng8ColorReduction = grpPng8ColorReduction.add("statictext", void 0, void 0, {
            name: "lblPng8ColorReduction"
        });
        lblPng8ColorReduction.text = "Color Reduction";
        var ddPng8ColorReduction_array = [
            "Perceptual",
            "Selective",
            "Adaptive",
            "Restrictive (Web)",
            "-",
            "Black & White",
            "Grayscale",
            "Mac OS",
            "Windows"
        ];
        var ddPng8ColorReduction = grpPng8ColorReduction.add("dropdownlist", void 0, ddPng8ColorReduction_array, {
            name: "ddPng8ColorReduction"
        });
        ddPng8ColorReduction.selection = 0;
        var grpPng8NumberOfColors = tabPng8.add("group", void 0, {
            name: "grpPng8NumberOfColors"
        });
        grpPng8NumberOfColors.orientation = "row";
        grpPng8NumberOfColors.alignChildren = [
            "left",
            "center"
        ];
        grpPng8NumberOfColors.spacing = 10;
        grpPng8NumberOfColors.margins = 0;
        var lblNumberOfColors = grpPng8NumberOfColors.add("statictext", void 0, void 0, {
            name: "lblNumberOfColors"
        });
        lblNumberOfColors.text = "Number of Colors";
        var txtPng8NumberofColors = grpPng8NumberOfColors.add("edittext", void 0, void 0, {
            name: "txtPng8NumberofColors"
        });
        txtPng8NumberofColors.preferredSize.width = 36;
        var grpPng8Dither = tabPng8.add("group", void 0, {
            name: "grpPng8Dither"
        });
        grpPng8Dither.orientation = "row";
        grpPng8Dither.alignChildren = [
            "left",
            "center"
        ];
        grpPng8Dither.spacing = 10;
        grpPng8Dither.margins = 0;
        var lblPng8Dither = grpPng8Dither.add("statictext", void 0, void 0, {
            name: "lblPng8Dither"
        });
        lblPng8Dither.text = "Dither";
        var ddPng8Dither_array = [
            "None",
            "Diffusion",
            "Pattern",
            "Noise"
        ];
        var ddPng8Dither = grpPng8Dither.add("dropdownlist", void 0, ddPng8Dither_array, {
            name: "ddPng8Dither"
        });
        ddPng8Dither.selection = 1;
        var grpPng8DitherSlider = grpPng8Dither.add("group", void 0, {
            name: "grpPng8DitherSlider"
        });
        grpPng8DitherSlider.enabled = false;
        grpPng8DitherSlider.orientation = "row";
        grpPng8DitherSlider.alignChildren = [
            "left",
            "center"
        ];
        grpPng8DitherSlider.spacing = 10;
        grpPng8DitherSlider.margins = 0;
        var sldrPng8Dither = grpPng8DitherSlider.add("slider", void 0, void 0, void 0, void 0, {
            name: "sldrPng8Dither"
        });
        sldrPng8Dither.minvalue = 0;
        sldrPng8Dither.maxvalue = 100;
        sldrPng8Dither.value = 50;
        sldrPng8Dither.preferredSize.width = 100;
        var lblPng8DitherValue = grpPng8DitherSlider.add("statictext", void 0, void 0, {
            name: "lblPng8DitherValue"
        });
        lblPng8DitherValue.text = "100%";
        var grpPng8Matte = tabPng8.add("group", void 0, {
            name: "grpPng8Matte"
        });
        grpPng8Matte.orientation = "row";
        grpPng8Matte.alignChildren = [
            "left",
            "center"
        ];
        grpPng8Matte.spacing = 10;
        grpPng8Matte.margins = 0;
        var lblPng8Matte = grpPng8Matte.add("statictext", void 0, void 0, {
            name: "lblPng8Matte"
        });
        lblPng8Matte.text = "Matte";
        var ddPng8Matte_array = [
            "White",
            "Black",
            "Gray",
            "-",
            "Background",
            "Foreground"
        ];
        var ddPng8Matte = grpPng8Matte.add("dropdownlist", void 0, ddPng8Matte_array, {
            name: "ddPng8Matte"
        });
        ddPng8Matte.selection = 0;
        var grpPng8Transparency = tabPng8.add("group", void 0, {
            name: "grpPng8Transparency"
        });
        grpPng8Transparency.orientation = "row";
        grpPng8Transparency.alignChildren = [
            "left",
            "center"
        ];
        grpPng8Transparency.spacing = 10;
        grpPng8Transparency.margins = 0;
        var cbPng8Transparency = grpPng8Transparency.add("checkbox", void 0, void 0, {
            name: "cbPng8Transparency"
        });
        cbPng8Transparency.text = "Transparency";
        var grpPng8TransparencyDither = grpPng8Transparency.add("group", void 0, {
            name: "grpPng8TransparencyDither"
        });
        grpPng8TransparencyDither.enabled = false;
        grpPng8TransparencyDither.orientation = "row";
        grpPng8TransparencyDither.alignChildren = [
            "left",
            "center"
        ];
        grpPng8TransparencyDither.spacing = 10;
        grpPng8TransparencyDither.margins = 0;
        var lblPng8TransparencyDither = grpPng8TransparencyDither.add("statictext", void 0, void 0, {
            name: "lblPng8TransparencyDither"
        });
        lblPng8TransparencyDither.text = "Transparency Dither";
        var ddPng8TransparencyDither_array = [
            "None",
            "Diffusion",
            "Pattern",
            "Noise"
        ];
        var ddPng8TransparencyDither = grpPng8TransparencyDither.add("dropdownlist", void 0, ddPng8TransparencyDither_array, {
            name: "ddPng8TransparencyDither"
        });
        ddPng8TransparencyDither.selection = 0;
        var sldrPng8TransparencyDither = grpPng8TransparencyDither.add("slider", void 0, void 0, void 0, void 0, {
            name: "sldrPng8TransparencyDither"
        });
        sldrPng8TransparencyDither.minvalue = 0;
        sldrPng8TransparencyDither.maxvalue = 100;
        sldrPng8TransparencyDither.value = 50;
        sldrPng8TransparencyDither.preferredSize.width = 100;
        var lblPng8TransparencyDitherValue = grpPng8TransparencyDither.add("statictext", void 0, void 0, {
            name: "lblPng8TransparencyDitherValue"
        });
        lblPng8TransparencyDitherValue.text = "100%";
        var cbPng8Interlaced = tabPng8.add("checkbox", void 0, void 0, {
            name: "cbPng8Interlaced"
        });
        cbPng8Interlaced.text = "Interlaced";
        var tabJpg = tabpnlExportOptions.add("tab", void 0, void 0, {
            name: "tabJpg"
        });
        tabJpg.text = "JPG";
        tabJpg.orientation = "column";
        tabJpg.alignChildren = [
            "left",
            "top"
        ];
        tabJpg.spacing = 5;
        tabJpg.margins = 10;
        var grpJpgQuality = tabJpg.add("group", void 0, {
            name: "grpJpgQuality"
        });
        grpJpgQuality.orientation = "row";
        grpJpgQuality.alignChildren = [
            "left",
            "center"
        ];
        grpJpgQuality.spacing = 10;
        grpJpgQuality.margins = 0;
        var lblQuality = grpJpgQuality.add("statictext", void 0, void 0, {
            name: "lblQuality"
        });
        lblQuality.text = "Quality";
        var sldrJpgQuality = grpJpgQuality.add("slider", void 0, void 0, void 0, void 0, {
            name: "sldrJpgQuality"
        });
        sldrJpgQuality.minvalue = 0;
        sldrJpgQuality.maxvalue = 100;
        sldrJpgQuality.value = 50;
        sldrJpgQuality.preferredSize.width = 200;
        var lblJpgQualityValue = grpJpgQuality.add("statictext", void 0, void 0, {
            name: "lblJpgQualityValue"
        });
        lblJpgQualityValue.text = "100";
        var grpJpgMatte = tabJpg.add("group", void 0, {
            name: "grpJpgMatte"
        });
        grpJpgMatte.orientation = "row";
        grpJpgMatte.alignChildren = [
            "left",
            "center"
        ];
        grpJpgMatte.spacing = 10;
        grpJpgMatte.margins = 0;
        var lblJpgMatte = grpJpgMatte.add("statictext", void 0, void 0, {
            name: "lblJpgMatte"
        });
        lblJpgMatte.text = "Matte";
        var ddJpgMatte_array = [
            "White",
            "Black",
            "Gray",
            "-",
            "Background",
            "Foreground"
        ];
        var ddJpgMatte = grpJpgMatte.add("dropdownlist", void 0, ddJpgMatte_array, {
            name: "ddJpgMatte"
        });
        ddJpgMatte.selection = 0;
        var cbJpgIcc = tabJpg.add("checkbox", void 0, void 0, {
            name: "cbJpgIcc"
        });
        cbJpgIcc.text = "ICC Profile";
        var cbJpgOptimized = tabJpg.add("checkbox", void 0, void 0, {
            name: "cbJpgOptimized"
        });
        cbJpgOptimized.text = "Optimized";
        var cbJpgProgressive = tabJpg.add("checkbox", void 0, void 0, {
            name: "cbJpgProgressive"
        });
        cbJpgProgressive.text = "Progressive";
        var tabTif = tabpnlExportOptions.add("tab", void 0, void 0, {
            name: "tabTif"
        });
        tabTif.text = "TIFF";
        tabTif.orientation = "column";
        tabTif.alignChildren = [
            "left",
            "top"
        ];
        tabTif.spacing = 5;
        tabTif.margins = 10;
        var grpTifEncoding = tabTif.add("group", void 0, {
            name: "grpTifEncoding"
        });
        grpTifEncoding.orientation = "row";
        grpTifEncoding.alignChildren = [
            "left",
            "center"
        ];
        grpTifEncoding.spacing = 10;
        grpTifEncoding.margins = 0;
        var lblTifEncoding = grpTifEncoding.add("statictext", void 0, void 0, {
            name: "lblTifEncoding"
        });
        lblTifEncoding.text = "Image Compression";
        var ddTifEncoding_array = [
            "None",
            "LZW",
            "ZIP",
            "JPG"
        ];
        var ddTifEncoding = grpTifEncoding.add("dropdownlist", void 0, ddTifEncoding_array, {
            name: "ddTifEncoding"
        });
        ddTifEncoding.selection = 0;
        var grpTifQuality = grpTifEncoding.add("group", void 0, {
            name: "grpTifQuality"
        });
        grpTifQuality.orientation = "row";
        grpTifQuality.alignChildren = [
            "left",
            "center"
        ];
        grpTifQuality.spacing = 10;
        grpTifQuality.margins = 0;
        var lblTifQuality = grpTifQuality.add("statictext", void 0, void 0, {
            name: "lblTifQuality"
        });
        lblTifQuality.text = "Quality";
        var sldrTifQuality = grpTifQuality.add("slider", void 0, void 0, void 0, void 0, {
            name: "sldrTifQuality"
        });
        sldrTifQuality.minvalue = 0;
        sldrTifQuality.maxvalue = 100;
        sldrTifQuality.value = 50;
        sldrTifQuality.preferredSize.width = 100;
        var lblTifQualityValue = grpTifQuality.add("statictext", void 0, void 0, {
            name: "lblTifQualityValue"
        });
        lblTifQualityValue.text = "100";
        var cbTifWithAlpha = tabTif.add("checkbox", void 0, void 0, {
            name: "cbTifWithAlpha"
        });
        cbTifWithAlpha.text = "With Alpha Channel";
        var cbTifIcc = tabTif.add("checkbox", void 0, void 0, {
            name: "cbTifIcc"
        });
        cbTifIcc.text = "ICC Profile";
        var cbTifTransparency = tabTif.add("checkbox", void 0, void 0, {
            name: "cbTifTransparency"
        });
        cbTifTransparency.text = "Transparency";
        var tabPdf = tabpnlExportOptions.add("tab", void 0, void 0, {
            name: "tabPdf"
        });
        tabPdf.text = "PDF";
        tabPdf.orientation = "column";
        tabPdf.alignChildren = [
            "left",
            "top"
        ];
        tabPdf.spacing = 5;
        tabPdf.margins = 10;
        var grpPdfStandard = tabPdf.add("group", void 0, {
            name: "grpPdfStandard"
        });
        grpPdfStandard.orientation = "row";
        grpPdfStandard.alignChildren = [
            "left",
            "center"
        ];
        grpPdfStandard.spacing = 10;
        grpPdfStandard.margins = 0;
        var lblPdfStandard = grpPdfStandard.add("statictext", void 0, void 0, {
            name: "lblPdfStandard"
        });
        lblPdfStandard.text = "Standard";
        var ddPdfStandard_array = [
            "None",
            "PDF/X-1a:2001",
            "PDF/X-1a:2003",
            "PDF/X-3:2002",
            "PDF/X-3:2003",
            "PDF/X-4:2010"
        ];
        var ddPdfStandard = grpPdfStandard.add("dropdownlist", void 0, ddPdfStandard_array, {
            name: "ddPdfStandard"
        });
        ddPdfStandard.selection = 0;
        var lblPdfCompatibility = grpPdfStandard.add("statictext", void 0, void 0, {
            name: "lblPdfCompatibility"
        });
        lblPdfCompatibility.text = "Compatibility";
        var ddPdfCompatibility_array = [
            "Acrobat 4 (PDF 1.3)",
            "Acrobat 5 (PDF 1.4)",
            "Acrobat 6 (PDF 1.5)",
            "Acrobat 7 (PDF 1.6)",
            "Acrobat 8 (PDF 1.7)"
        ];
        var ddPdfCompatibility = grpPdfStandard.add("dropdownlist", void 0, ddPdfCompatibility_array, {
            name: "ddPdfCompatibility"
        });
        ddPdfCompatibility.selection = 0;
        var grpPdfColorConversion = tabPdf.add("group", void 0, {
            name: "grpPdfColorConversion"
        });
        grpPdfColorConversion.orientation = "row";
        grpPdfColorConversion.alignChildren = [
            "left",
            "center"
        ];
        grpPdfColorConversion.spacing = 10;
        grpPdfColorConversion.margins = 0;
        var cbPdfColorConversion = grpPdfColorConversion.add("checkbox", void 0, void 0, {
            name: "cbPdfColorConversion"
        });
        cbPdfColorConversion.text = "Color Conversion";
        var grpPdfDestinationProfile = grpPdfColorConversion.add("group", void 0, {
            name: "grpPdfDestinationProfile"
        });
        grpPdfDestinationProfile.orientation = "row";
        grpPdfDestinationProfile.alignChildren = [
            "left",
            "center"
        ];
        grpPdfDestinationProfile.spacing = 10;
        grpPdfDestinationProfile.margins = 0;
        var lblPdfDestinationProfile = grpPdfDestinationProfile.add("statictext", void 0, void 0, {
            name: "lblPdfDestinationProfile"
        });
        lblPdfDestinationProfile.text = "Destination";
        var ddPdfDestinationProfile_array = [
            "Japan Color 2001 Coated",
            "Japan Color 2001 Uncoated",
            "Japan Color 2002 Newspaper",
            "Japan Color 2003 Web Coated",
            "Japan Web Coated (Ad)",
            "U.S. Sheetfed Coated v2",
            "U.S. Sheetfed Uncoated v2",
            "U.S. Web Coated (SWOP) v2",
            "U.S. Web Uncoated v2",
            "-",
            "sRGB IEC61966-2.1",
            "Adobe RGB (1998)",
            "Apple RGB",
            "ColorMatch RGBimage P3",
            "ProPhoto RGB",
            "Rec.601 NTSC Gamma 2.4",
            "Rec.601 PAL Gamma 2.4",
            "Rec.709 Gamma 2.4"
        ];
        var ddPdfDestinationProfile = grpPdfDestinationProfile.add("dropdownlist", void 0, ddPdfDestinationProfile_array, {
            name: "ddPdfDestinationProfile"
        });
        ddPdfDestinationProfile.selection = 0;
        var grpPdfDownSample = tabPdf.add("group", void 0, {
            name: "grpPdfDownSample"
        });
        grpPdfDownSample.orientation = "row";
        grpPdfDownSample.alignChildren = [
            "left",
            "center"
        ];
        grpPdfDownSample.spacing = 10;
        grpPdfDownSample.margins = 0;
        var ddPdfDownSample_array = [
            "Do Not Downsample",
            "Average Downsampling To",
            "Subsampling To",
            "Bicubic Downsampling To"
        ];
        var ddPdfDownSample = grpPdfDownSample.add("dropdownlist", void 0, ddPdfDownSample_array, {
            name: "ddPdfDownSample"
        });
        ddPdfDownSample.selection = 3;
        var grpPdfDownSampleSize = grpPdfDownSample.add("group", void 0, {
            name: "grpPdfDownSampleSize"
        });
        grpPdfDownSampleSize.orientation = "row";
        grpPdfDownSampleSize.alignChildren = [
            "left",
            "center"
        ];
        grpPdfDownSampleSize.spacing = 10;
        grpPdfDownSampleSize.margins = 0;
        var txtPdfDownSampleSize = grpPdfDownSampleSize.add("edittext", void 0, void 0, {
            name: "txtPdfDownSampleSize"
        });
        txtPdfDownSampleSize.text = "300";
        txtPdfDownSampleSize.preferredSize.width = 40;
        var lblPdfDownSampleSize = grpPdfDownSampleSize.add("statictext", void 0, void 0, {
            name: "lblPdfDownSampleSize"
        });
        lblPdfDownSampleSize.text = "PPI";
        var lblPdfDownSampleSizeLimit = grpPdfDownSampleSize.add("statictext", void 0, void 0, {
            name: "lblPdfDownSampleSizeLimit"
        });
        lblPdfDownSampleSizeLimit.text = "For Images Above";
        var txtPdfDownSampleSizeLimit = grpPdfDownSampleSize.add("edittext", void 0, void 0, {
            name: "txtPdfDownSampleSizeLimit"
        });
        txtPdfDownSampleSizeLimit.text = "450";
        txtPdfDownSampleSizeLimit.preferredSize.width = 40;
        var lblPdfDownSampleSizeLimit2 = grpPdfDownSampleSize.add("statictext", void 0, void 0, {
            name: "lblPdfDownSampleSizeLimit2"
        });
        lblPdfDownSampleSizeLimit2.text = "PPI";
        var grpPdfEncoding = tabPdf.add("group", void 0, {
            name: "grpPdfEncoding"
        });
        grpPdfEncoding.orientation = "row";
        grpPdfEncoding.alignChildren = [
            "left",
            "center"
        ];
        grpPdfEncoding.spacing = 10;
        grpPdfEncoding.margins = 0;
        var lblPdfEncoding = grpPdfEncoding.add("statictext", void 0, void 0, {
            name: "lblPdfEncoding"
        });
        lblPdfEncoding.text = "Compression";
        var ddPdfEncoding_array = [
            "None",
            "ZIP",
            "JPEG"
        ];
        var ddPdfEncoding = grpPdfEncoding.add("dropdownlist", void 0, ddPdfEncoding_array, {
            name: "ddPdfEncoding"
        });
        ddPdfEncoding.selection = 2;
        var grpPdfQuality = grpPdfEncoding.add("group", void 0, {
            name: "grpPdfQuality"
        });
        grpPdfQuality.orientation = "row";
        grpPdfQuality.alignChildren = [
            "left",
            "center"
        ];
        grpPdfQuality.spacing = 10;
        grpPdfQuality.margins = 0;
        var lblPdfQuality = grpPdfQuality.add("statictext", void 0, void 0, {
            name: "lblPdfQuality"
        });
        lblPdfQuality.text = "Quality";
        var sldrPdfQuality = grpPdfQuality.add("slider", void 0, void 0, void 0, void 0, {
            name: "sldrPdfQuality"
        });
        sldrPdfQuality.minvalue = 0;
        sldrPdfQuality.maxvalue = 100;
        sldrPdfQuality.value = 50;
        sldrPdfQuality.preferredSize.width = 100;
        var lblPdfQualityValue = grpPdfQuality.add("statictext", void 0, void 0, {
            name: "lblPdfQualityValue"
        });
        lblPdfQualityValue.text = "100";
        var cbPdfWithAlpha = tabPdf.add("checkbox", void 0, void 0, {
            name: "cbPdfWithAlpha"
        });
        cbPdfWithAlpha.text = "With Alpha Channel";
        var cbPdfIcc = tabPdf.add("checkbox", void 0, void 0, {
            name: "cbPdfIcc"
        });
        cbPdfIcc.text = "ICC Profile";
        var tabTga = tabpnlExportOptions.add("tab", void 0, void 0, {
            name: "tabTga"
        });
        tabTga.text = "TGA";
        tabTga.orientation = "column";
        tabTga.alignChildren = [
            "left",
            "top"
        ];
        tabTga.spacing = 5;
        tabTga.margins = 10;
        var grpTgaDepth = tabTga.add("group", void 0, {
            name: "grpTgaDepth"
        });
        grpTgaDepth.orientation = "row";
        grpTgaDepth.alignChildren = [
            "left",
            "center"
        ];
        grpTgaDepth.spacing = 10;
        grpTgaDepth.margins = 0;
        var lblTgaDepth = grpTgaDepth.add("statictext", void 0, void 0, {
            name: "lblTgaDepth"
        });
        lblTgaDepth.text = "Depth";
        var ddTgaDepth_array = [
            "16 bit",
            "24 bit",
            "36 bit"
        ];
        var ddTgaDepth = grpTgaDepth.add("dropdownlist", void 0, ddTgaDepth_array, {
            name: "ddTgaDepth"
        });
        ddTgaDepth.selection = 0;
        var cbTgaWithAlpha = tabTga.add("checkbox", void 0, void 0, {
            name: "cbTgaWithAlpha"
        });
        cbTgaWithAlpha.text = "With Alpha Channel";
        var cbTgaRleCompression = tabTga.add("checkbox", void 0, void 0, {
            name: "cbTgaRleCompression"
        });
        cbTgaRleCompression.text = "RLE Compression";
        var tabBmp = tabpnlExportOptions.add("tab", void 0, void 0, {
            name: "tabBmp"
        });
        tabBmp.text = "BMP";
        tabBmp.orientation = "column";
        tabBmp.alignChildren = [
            "left",
            "top"
        ];
        tabBmp.spacing = 5;
        tabBmp.margins = 10;
        var grpBmpDepth = tabBmp.add("group", void 0, {
            name: "grpBmpDepth"
        });
        grpBmpDepth.orientation = "row";
        grpBmpDepth.alignChildren = [
            "left",
            "center"
        ];
        grpBmpDepth.spacing = 10;
        grpBmpDepth.margins = 0;
        var lblBmpDepth = grpBmpDepth.add("statictext", void 0, void 0, {
            name: "lblBmpDepth"
        });
        lblBmpDepth.text = "Depth";
        var ddBmpDepth_array = [
            "24 bit",
            "32 bit",
            "RGB 565 (16 bit)",
            "ARGB 1555 (16 bit)",
            "ARGB 4444 (16 bit)"
        ];
        var ddBmpDepth = grpBmpDepth.add("dropdownlist", void 0, ddBmpDepth_array, {
            name: "ddBmpDepth"
        });
        ddBmpDepth.selection = 0;
        var cbBmpWithAlpha = tabBmp.add("checkbox", void 0, void 0, {
            name: "cbBmpWithAlpha"
        });
        cbBmpWithAlpha.text = "With Alpha Channel";
        var cbBmpRleCompression = tabBmp.add("checkbox", void 0, void 0, {
            name: "cbBmpRleCompression"
        });
        cbBmpRleCompression.text = "RLE Compression";
        var cbBmpFlipRowOrder = tabBmp.add("checkbox", void 0, void 0, {
            name: "cbBmpFlipRowOrder"
        });
        cbBmpFlipRowOrder.text = "Flip Row Order";
        var PSD = tabpnlExportOptions.add("tab", void 0, void 0, {
            name: "PSD"
        });
        PSD.text = "PSD";
        PSD.orientation = "column";
        PSD.alignChildren = [
            "left",
            "top"
        ];
        PSD.spacing = 10;
        PSD.margins = 10;
        tabpnlExportOptions.selection = tabPng24;
        var lblMetadata = dialog.add("statictext", void 0, void 0, {
            name: "lblMetadata"
        });
        lblMetadata.text = "This document contains {0} layer(s), {1} of them visible, {2} selected";
        lblMetadata.justify = "center";
        return dialog;
    }
    //#endregion
    //#region modules/src/export-layers/dialog/fields.ts
    function getCheckbox(win, name) {
        return win.findElement(name).value;
    }
    function getText(win, name) {
        return win.findElement(name).text;
    }
    function getRadio(win, name) {
        return win.findElement(name).value;
    }
    function getSliderInt(win, name) {
        return Math.floor(win.findElement(name).value);
    }
    function getDropdownIndex(win, name) {
        var sel = win.findElement(name).selection;
        return sel ? sel.index : 0;
    }
    function parseIntOr(text, fallback) {
        var num = parseInt(text, 10);
        return isNaN(num) ? fallback : num;
    }
    var FILENAME_BY_INDEX = [
        FileNameType.AsLayersNoExt,
        FileNameType.AsLayers,
        FileNameType.AsLayersWithGroup,
        FileNameType.IndexDesc,
        FileNameType.IndexAsc
    ];
    var LETTER_CASE_BY_INDEX = [
        LetterCase.Keep,
        LetterCase.Lower,
        LetterCase.Upper
    ];
    var TRIM_BY_INDEX = [
        TrimPrefType.Individual,
        TrimPrefType.IndividualUseTrim,
        TrimPrefType.Combined
    ];
    var MATTE_BY_INDEX = [
        Matte.White,
        Matte.Black,
        Matte.Gray,
        Matte.None,
        Matte.BackgroundColor,
        Matte.ForegroundColor
    ];
    var FORMAT_BY_TAB = {
        tabPng24: FormatId.Png24,
        tabPng8: FormatId.Png8,
        tabJpg: FormatId.Jpg,
        tabTif: FormatId.Tiff,
        tabPdf: FormatId.Pdf,
        tabTga: FormatId.Tga,
        tabBmp: FormatId.Bmp,
        PSD: FormatId.Psd
    };
    function clamp(value, min, max) {
        return Math.max(min, Math.min(max, value));
    }
    function indexOr(table, idx, fallback) {
        return idx >= 0 && idx < table.length ? table[idx] : fallback;
    }
    function readActiveFormatId(win) {
        var tab = win.findElement("tabpnlExportOptions").selection;
        if (!tab) return FormatId.Png24;
        var mapped = FORMAT_BY_TAB[tab.properties.name];
        return mapped ? mapped : FormatId.Png24;
    }
    function readPng24(win) {
        return {
            interlaced: getCheckbox(win, "cbPng24Interlaced"),
            transparency: getCheckbox(win, "cbPng24Transparency"),
            matte: indexOr(MATTE_BY_INDEX, getDropdownIndex(win, "ddPng24Matte"), Matte.White)
        };
    }
    function readPng8(win) {
        return {
            colorReduction: clamp(getDropdownIndex(win, "ddPng8ColorReduction"), 0, 5),
            colorCount: clamp(parseIntOr(getText(win, "txtPng8NumberofColors"), 256), 2, 256),
            dither: clamp(getDropdownIndex(win, "ddPng8Dither"), 0, 3),
            ditherAmount: clamp(getSliderInt(win, "sldrPng8Dither"), 0, 100),
            transparency: getCheckbox(win, "cbPng8Transparency"),
            matte: indexOr(MATTE_BY_INDEX, getDropdownIndex(win, "ddPng8Matte"), Matte.White)
        };
    }
    function readJpg(win) {
        var slider = getSliderInt(win, "sldrJpgQuality");
        return {
            quality: clamp(Math.round(slider * 12 / 100), 0, 12),
            matte: indexOr(MATTE_BY_INDEX, getDropdownIndex(win, "ddJpgMatte"), Matte.White)
        };
    }
    function readPsd(_win) {
        return {
            maximizeCompatibility: true
        };
    }
    function readTga(win) {
        var depths = [
            16,
            24,
            32
        ];
        return {
            bitsPerPixel: indexOr(depths, getDropdownIndex(win, "ddTgaDepth"), 24),
            rleCompression: getCheckbox(win, "cbTgaRleCompression")
        };
    }
    function readBmp(win) {
        var depths = [
            24,
            32,
            16,
            16,
            16
        ];
        return {
            bitsPerPixel: indexOr(depths, getDropdownIndex(win, "ddBmpDepth"), 24),
            rleCompression: getCheckbox(win, "cbBmpRleCompression"),
            flipRowOrder: getCheckbox(win, "cbBmpFlipRowOrder")
        };
    }
    function readPdf(win) {
        var slider = getSliderInt(win, "sldrPdfQuality");
        return {
            preserveEditing: false,
            jpegQuality: clamp(Math.round(slider * 12 / 100), 0, 12)
        };
    }
    function readTiff(win) {
        var encodings = [
            "none",
            "lzw",
            "zip",
            "jpeg"
        ];
        return {
            compression: indexOr(encodings, getDropdownIndex(win, "ddTifEncoding"), "none"),
            layers: false
        };
    }
    function readFormatPrefs(win, id) {
        switch(id){
            case FormatId.Png24:
                return {
                    id: FormatId.Png24,
                    prefs: readPng24(win)
                };
            case FormatId.Png8:
                return {
                    id: FormatId.Png8,
                    prefs: readPng8(win)
                };
            case FormatId.Jpg:
                return {
                    id: FormatId.Jpg,
                    prefs: readJpg(win)
                };
            case FormatId.Psd:
                return {
                    id: FormatId.Psd,
                    prefs: readPsd(win)
                };
            case FormatId.Tga:
                return {
                    id: FormatId.Tga,
                    prefs: readTga(win)
                };
            case FormatId.Bmp:
                return {
                    id: FormatId.Bmp,
                    prefs: readBmp(win)
                };
            case FormatId.Pdf:
                return {
                    id: FormatId.Pdf,
                    prefs: readPdf(win)
                };
            case FormatId.Tiff:
                return {
                    id: FormatId.Tiff,
                    prefs: readTiff(win)
                };
            case FormatId.Gif:
                return {
                    id: FormatId.Png24,
                    prefs: readPng24(win)
                };
            default:
                return {
                    id: FormatId.Png24,
                    prefs: readPng24(win)
                };
        }
    }
    function readDialogFields(win) {
        var w = win;
        var target = getRadio(w, "radioSelected") ? ExportLayerTarget.SelectedLayers : ExportLayerTarget.AllLayers;
        var trim = getCheckbox(w, "cbTrim") ? indexOr(TRIM_BY_INDEX, getDropdownIndex(w, "ddTrim"), TrimPrefType.Individual) : TrimPrefType.DontTrim;
        var formatId = readActiveFormatId(w);
        return {
            destination: getText(w, "txtDestination"),
            target: target,
            visibleOnly: getCheckbox(w, "cbVisibleOnly"),
            ignoreLayersStartingWith: getCheckbox(w, "cbIgnorePrefix") ? getText(w, "txtIgnorePrefix") : "",
            trim: trim,
            format: readFormatPrefs(w, formatId),
            naming: {
                fileNameType: indexOr(FILENAME_BY_INDEX, getDropdownIndex(w, "ddNameAs"), FileNameType.AsLayersNoExt),
                letterCase: indexOr(LETTER_CASE_BY_INDEX, getDropdownIndex(w, "ddLetterCasing"), LetterCase.Keep),
                prefix: getText(w, "txtPrefix"),
                suffix: getText(w, "txtSuffix"),
                delimiter: getCheckbox(w, "cbDelimiter") ? getText(w, "txtDelimiter") : "_",
                groupsAsSubfolders: getCheckbox(w, "cbGroupsAsFolders"),
                startIndex: 0,
                indexPadding: 0
            },
            overwrite: getCheckbox(w, "cbOverwriteFiles")
        };
    }
    //#endregion
    //#region modules/src/export-layers/dialog/scriptui.ts
    function get(win, name) {
        return win.findElement(name);
    }
    function setDropdown(win, name, index) {
        var dd = get(win, name);
        dd.selection = index;
    }
    function setCheckbox(win, name, value) {
        get(win, name).value = value;
    }
    function setText(win, name, value) {
        get(win, name).text = value;
    }
    function setLabel(win, name, value) {
        get(win, name).text = value;
    }
    function setSlider(win, name, value) {
        get(win, name).value = value;
    }
    function setGroupEnabled(win, name, enabled) {
        get(win, name).enabled = enabled;
    }
    //#endregion
    //#region modules/src/export-layers/dialog/format-panels.ts
    function matteIndex(value) {
        switch(value){
            case Matte.White:
                return 0;
            case Matte.Black:
                return 1;
            case Matte.Gray:
                return 2;
            case Matte.None:
                return 3;
            case Matte.BackgroundColor:
                return 4;
            case Matte.ForegroundColor:
                return 5;
            case Matte.NetscapeGray:
                return 2;
            default:
                return 0;
        }
    }
    function formatTabName(id) {
        switch(id){
            case FormatId.Png24:
                return "tabPng24";
            case FormatId.Png8:
                return "tabPng8";
            case FormatId.Jpg:
                return "tabJpg";
            case FormatId.Tiff:
                return "tabTif";
            case FormatId.Pdf:
                return "tabPdf";
            case FormatId.Tga:
                return "tabTga";
            case FormatId.Bmp:
                return "tabBmp";
            case FormatId.Psd:
                return "PSD";
            case FormatId.Gif:
                return "tabPng24";
            default:
                return "tabPng24";
        }
    }
    function populatePng24(win, prefs) {
        if (prefs.id !== FormatId.Png24) return;
        setDropdown(win, "ddPng24Matte", matteIndex(prefs.prefs.matte));
        setGroupEnabled(win, "grpPng24Matte", !prefs.prefs.transparency);
        setCheckbox(win, "cbPng24Transparency", prefs.prefs.transparency);
        setCheckbox(win, "cbPng24Interlaced", prefs.prefs.interlaced);
    }
    function populatePng8(win, prefs) {
        if (prefs.id !== FormatId.Png8) return;
        setDropdown(win, "ddPng8ColorReduction", prefs.prefs.colorReduction);
        setText(win, "txtPng8NumberofColors", "" + prefs.prefs.colorCount);
        setDropdown(win, "ddPng8Dither", prefs.prefs.dither);
        setGroupEnabled(win, "grpPng8DitherSlider", prefs.prefs.dither === 1);
        setSlider(win, "sldrPng8Dither", prefs.prefs.ditherAmount);
        setLabel(win, "lblPng8DitherValue", prefs.prefs.ditherAmount + "%");
        setDropdown(win, "ddPng8Matte", matteIndex(prefs.prefs.matte));
        get(win, "ddPng8Matte").enabled = !prefs.prefs.transparency;
        setCheckbox(win, "cbPng8Transparency", prefs.prefs.transparency);
        setGroupEnabled(win, "grpPng8TransparencyDither", prefs.prefs.transparency);
    }
    function populateJpg(win, prefs) {
        if (prefs.id !== FormatId.Jpg) return;
        var sliderPct = Math.round(prefs.prefs.quality / 12 * 100);
        setSlider(win, "sldrJpgQuality", sliderPct);
        setLabel(win, "lblJpgQualityValue", "" + sliderPct);
        setDropdown(win, "ddJpgMatte", matteIndex(prefs.prefs.matte));
    }
    function populateTiff(win, prefs) {
        if (prefs.id !== FormatId.Tiff) return;
        var encMap = {
            none: 0,
            lzw: 1,
            zip: 2,
            jpeg: 3
        };
        var idx = encMap[prefs.prefs.compression];
        setDropdown(win, "ddTifEncoding", typeof idx === "number" ? idx : 0);
        setGroupEnabled(win, "grpTifQuality", prefs.prefs.compression === "jpeg");
    }
    function populatePdf(win, prefs) {
        if (prefs.id !== FormatId.Pdf) return;
        var sliderPct = Math.round(prefs.prefs.jpegQuality / 12 * 100);
        setSlider(win, "sldrPdfQuality", sliderPct);
        setLabel(win, "lblPdfQualityValue", "" + sliderPct);
    }
    function populateTga(win, prefs) {
        var _depths$prefs$prefs$b;
        if (prefs.id !== FormatId.Tga) return;
        var depths = {
            16: 0,
            24: 1,
            32: 2
        };
        setDropdown(win, "ddTgaDepth", (_depths$prefs$prefs$b = depths[prefs.prefs.bitsPerPixel]) !== null && _depths$prefs$prefs$b !== void 0 ? _depths$prefs$prefs$b : 1);
        setCheckbox(win, "cbTgaWithAlpha", false);
        setCheckbox(win, "cbTgaRleCompression", prefs.prefs.rleCompression);
    }
    function populateBmp(win, prefs) {
        var _depths$prefs$prefs$b2;
        if (prefs.id !== FormatId.Bmp) return;
        var depths = {
            24: 0,
            32: 1,
            16: 2
        };
        setDropdown(win, "ddBmpDepth", (_depths$prefs$prefs$b2 = depths[prefs.prefs.bitsPerPixel]) !== null && _depths$prefs$prefs$b2 !== void 0 ? _depths$prefs$prefs$b2 : 0);
        setCheckbox(win, "cbBmpRleCompression", prefs.prefs.rleCompression);
        setCheckbox(win, "cbBmpFlipRowOrder", prefs.prefs.flipRowOrder);
    }
    function selectFormatTab(win, id) {
        var tabPanel = get(win, "tabpnlExportOptions");
        var targetName = formatTabName(id);
        for(var i = 0; i < tabPanel.children.length; i++){
            var child = tabPanel.children[i];
            if (child && child.properties.name === targetName) {
                tabPanel.selection = i;
                return;
            }
        }
    }
    function populateFormat(win, initial) {
        selectFormatTab(win, initial.format.id);
        populatePng24(win, initial.format);
        populatePng8(win, initial.format);
        populateJpg(win, initial.format);
        populateTiff(win, initial.format);
        populatePdf(win, initial.format);
        populateTga(win, initial.format);
        populateBmp(win, initial.format);
    }
    function wirePng24Transparency(win) {
        var cb = get(win, "cbPng24Transparency");
        cb.onClick = function() {
            setGroupEnabled(win, "grpPng24Matte", !cb.value);
        };
    }
    function wirePng8Dither(win) {
        var dd = get(win, "ddPng8Dither");
        dd.onChange = function() {
            var sel = dd.selection;
            var idx = (typeof sel === "undefined" ? "undefined" : _type_of(sel)) === "object" && sel !== null ? sel.index : 0;
            setGroupEnabled(win, "grpPng8DitherSlider", idx === 1);
        };
        var slider = get(win, "sldrPng8Dither");
        slider.onChanging = function() {
            slider.value = Math.floor(slider.value);
            setLabel(win, "lblPng8DitherValue", slider.value + "%");
        };
    }
    function wirePng8Transparency(win) {
        var cb = get(win, "cbPng8Transparency");
        cb.onClick = function() {
            setGroupEnabled(win, "grpPng8TransparencyDither", cb.value);
            get(win, "ddPng8Matte").enabled = !cb.value;
        };
    }
    function wireJpgSlider(win) {
        var slider = get(win, "sldrJpgQuality");
        slider.onChanging = function() {
            slider.value = Math.floor(slider.value);
            setLabel(win, "lblJpgQualityValue", "" + slider.value);
        };
    }
    function wireTifEncoding(win) {
        var dd = get(win, "ddTifEncoding");
        dd.onChange = function() {
            var sel = dd.selection;
            var idx = (typeof sel === "undefined" ? "undefined" : _type_of(sel)) === "object" && sel !== null ? sel.index : 0;
            setGroupEnabled(win, "grpTifQuality", idx === 3);
        };
        var slider = get(win, "sldrTifQuality");
        slider.onChanging = function() {
            slider.value = Math.floor(slider.value);
            setLabel(win, "lblTifQualityValue", "" + slider.value);
        };
    }
    function wirePdfSlider(win) {
        var slider = get(win, "sldrPdfQuality");
        slider.onChanging = function() {
            slider.value = Math.floor(slider.value);
            setLabel(win, "lblPdfQualityValue", "" + slider.value);
        };
    }
    function wireFormatToggles(win) {
        wirePng24Transparency(win);
        wirePng8Dither(win);
        wirePng8Transparency(win);
        wireJpgSlider(win);
        wireTifEncoding(win);
        wirePdfSlider(win);
    }
    //#endregion
    //#region modules/src/export-layers/dialog/dialog.ts
    function fileNameTypeIndex(value) {
        switch(value){
            case FileNameType.AsLayersNoExt:
                return 0;
            case FileNameType.AsLayers:
                return 1;
            case FileNameType.AsLayersWithGroup:
                return 2;
            case FileNameType.IndexDesc:
                return 3;
            case FileNameType.IndexAsc:
                return 4;
            default:
                return 0;
        }
    }
    function letterCaseIndex(value) {
        switch(value){
            case LetterCase.Keep:
                return 0;
            case LetterCase.Lower:
                return 1;
            case LetterCase.Upper:
                return 2;
            default:
                return 0;
        }
    }
    function trimIndex(value) {
        switch(value){
            case TrimPrefType.Individual:
                return 0;
            case TrimPrefType.IndividualUseTrim:
                return 1;
            case TrimPrefType.Combined:
                return 2;
            default:
                return 0;
        }
    }
    function populateNaming(win, initial) {
        setDropdown(win, "ddNameAs", fileNameTypeIndex(initial.naming.fileNameType));
        setDropdown(win, "ddLetterCasing", letterCaseIndex(initial.naming.letterCase));
        var hasDelimiter = initial.naming.delimiter.length > 0;
        setCheckbox(win, "cbDelimiter", hasDelimiter);
        get(win, "txtDelimiter").enabled = hasDelimiter;
        setText(win, "txtDelimiter", initial.naming.delimiter || "_");
        setText(win, "txtPrefix", initial.naming.prefix);
        setText(win, "txtSuffix", initial.naming.suffix);
        setCheckbox(win, "cbGroupsAsFolders", initial.naming.groupsAsSubfolders);
    }
    function populateExportSection(win, initial) {
        if (initial.target === ExportLayerTarget.SelectedLayers) get(win, "radioSelected").value = true;
        else get(win, "radioAll").value = true;
        setCheckbox(win, "cbVisibleOnly", initial.visibleOnly);
        var hasPrefix = initial.ignoreLayersStartingWith.length > 0;
        setCheckbox(win, "cbIgnorePrefix", hasPrefix);
        get(win, "txtIgnorePrefix").enabled = hasPrefix;
        setText(win, "txtIgnorePrefix", hasPrefix ? initial.ignoreLayersStartingWith : "!");
    }
    function populateTrim(win, initial) {
        var enabled = initial.trim !== TrimPrefType.DontTrim;
        setCheckbox(win, "cbTrim", enabled);
        var dd = get(win, "ddTrim");
        dd.enabled = enabled;
        dd.selection = enabled ? trimIndex(initial.trim) : 0;
    }
    function wireDestination(win) {
        var browse = get(win, "btnBrowse");
        browse.onClick = function() {
            var folder = Folder.selectDialog("Select destination folder");
            if (folder) setText(win, "txtDestination", folder.fsName);
        };
    }
    function wirePrefixToggle(win) {
        var cb = get(win, "cbIgnorePrefix");
        cb.onClick = function() {
            get(win, "txtIgnorePrefix").enabled = cb.value;
        };
    }
    function wireDelimiterToggle(win) {
        var cb = get(win, "cbDelimiter");
        cb.onClick = function() {
            get(win, "txtDelimiter").enabled = cb.value;
        };
    }
    function wireTrimToggle(win) {
        var cb = get(win, "cbTrim");
        cb.onClick = function() {
            get(win, "ddTrim").enabled = cb.value;
        };
    }
    var RESULT_OK = 1;
    var RESULT_CANCEL = 0;
    function showDialog(initial) {
        var win;
        try {
            win = buildDialog();
        } catch (err) {
            var message = err && err.message ? err.message : String(err);
            throw new Error("Failed to build dialog: " + message);
        }
        setText(win, "txtDestination", initial.destination);
        populateExportSection(win, initial);
        populateNaming(win, initial);
        populateTrim(win, initial);
        populateFormat(win, initial);
        setCheckbox(win, "cbOverwriteFiles", initial.overwrite);
        wireDestination(win);
        wirePrefixToggle(win);
        wireDelimiterToggle(win);
        wireTrimToggle(win);
        wireFormatToggles(win);
        var run = get(win, "btnRun");
        run.onClick = function() {
            win.close(RESULT_OK);
        };
        var cancel = get(win, "btnCancel");
        cancel.onClick = function() {
            win.close(RESULT_CANCEL);
        };
        win.onClose = function() {
            return true;
        };
        win.center();
        var result = win.show();
        if (result !== RESULT_OK) return null;
        return readDialogFields(win);
    }
    //#endregion
    //#region modules/lib/fs.ts
    function ensureDir(path) {
        var folder = new Folder(path);
        if (!folder.exists) {
            if (!folder.create()) throw new Error("Failed to create folder: " + path);
        }
        return folder;
    }
    function readText(path) {
        var file = new File(path);
        if (!file.exists) throw new Error("File not found: " + path);
        file.encoding = "UTF-8";
        if (!file.open("r")) throw new Error("Failed to open file for read: " + path);
        try {
            return file.read();
        } finally{
            file.close();
        }
    }
    //#endregion
    //#region modules/src/export-layers/progress/progress.ts
    var REPAINT_EVERY = 30;
    var NOOP = {
        show: function show() {},
        tick: function tick() {},
        cancelled: function cancelled() {
            return false;
        },
        close: function close() {}
    };
    function loadResource() {
        try {
            var scriptDir = new File($.fileName).parent.fsName;
            return readText(scriptDir + "/progress-bar.json");
        } catch (_e) {
            return null;
        }
    }
    function createProgressBar() {
        var rsrc = loadResource();
        if (!rsrc) return NOOP;
        var win;
        try {
            var Ctor = Window;
            win = new Ctor(rsrc);
        } catch (_e) {
            return NOOP;
        }
        var userCancelled = false;
        var tickCount = 0;
        win.barRow.cancelBtn.onClick = function() {
            userCancelled = true;
        };
        win.onClose = function() {
            userCancelled = true;
            return false;
        };
        return {
            show: function show(message, maxValue) {
                win.lblMessage.text = message;
                win.barRow.bar.maxvalue = maxValue;
                win.barRow.bar.value = 0;
                win.center();
                win.show();
                app.refresh();
            },
            tick: function tick(message) {
                win.barRow.bar.value = win.barRow.bar.value + 1;
                if (message) win.lblMessage.text = message;
                tickCount++;
                if (tickCount % REPAINT_EVERY === 0) app.refresh();
                else win.update();
            },
            cancelled: function cancelled() {
                return userCancelled;
            },
            close: function close() {
                win.hide();
            }
        };
    }
    //#endregion
    //#region modules/src/export-layers/settings/defaults.ts
    var DEFAULT_PREFS = {
        destination: "",
        target: ExportLayerTarget.AllLayers,
        visibleOnly: false,
        ignoreLayersStartingWith: "!",
        trim: TrimPrefType.DontTrim,
        format: {
            id: FormatId.Png24,
            prefs: {
                interlaced: false,
                transparency: true,
                matte: Matte.None
            }
        },
        naming: {
            fileNameType: FileNameType.AsLayersNoExt,
            letterCase: LetterCase.Lower,
            prefix: "{ii}",
            suffix: "",
            delimiter: "_",
            groupsAsSubfolders: false,
            startIndex: 0,
            indexPadding: 0
        },
        overwrite: false
    };
    //#endregion
    //#region modules/src/export-layers/settings/serialization.ts
    function encodePrefs(prefs) {
        return JSON.stringify(prefs);
    }
    function decodePrefs(blob) {
        var parsed;
        try {
            parsed = JSON.parse(blob);
        } catch (_e) {
            throw new Error("invalid prefs: not parseable JSON");
        }
        return validatePrefs(parsed);
    }
    function validatePrefs(value) {
        if (!isObject(value)) throw new Error("invalid prefs: not an object");
        var obj = value;
        requireString(obj, "destination");
        requireString(obj, "target");
        requireBoolean(obj, "visibleOnly");
        requireString(obj, "ignoreLayersStartingWith");
        requireString(obj, "trim");
        requireBoolean(obj, "overwrite");
        var format = obj.format;
        if (!isObject(format)) throw new Error("invalid prefs: missing 'format' object");
        var formatObj = format;
        if (typeof formatObj.id !== "string") throw new Error("invalid prefs: 'format.id' must be a string");
        if (!isKnownFormatId(formatObj.id)) throw new Error("invalid prefs: unknown 'format.id' " + formatObj.id);
        if (!isObject(formatObj.prefs)) throw new Error("invalid prefs: 'format.prefs' must be an object");
        var naming = obj.naming;
        if (!isObject(naming)) throw new Error("invalid prefs: missing 'naming' object");
        var namingObj = naming;
        requireString(namingObj, "fileNameType", "naming.fileNameType");
        requireString(namingObj, "letterCase", "naming.letterCase");
        requireString(namingObj, "prefix", "naming.prefix");
        requireString(namingObj, "suffix", "naming.suffix");
        requireString(namingObj, "delimiter", "naming.delimiter");
        requireBoolean(namingObj, "groupsAsSubfolders", "naming.groupsAsSubfolders");
        requireNumber(namingObj, "startIndex", "naming.startIndex");
        requireNumber(namingObj, "indexPadding", "naming.indexPadding");
        return value;
    }
    function isObject(value) {
        return (typeof value === "undefined" ? "undefined" : _type_of(value)) === "object" && value !== null;
    }
    function requireString(obj, key, label) {
        if (typeof obj[key] !== "string") throw new Error("invalid prefs: missing or non-string '" + (label || key) + "'");
    }
    function requireBoolean(obj, key, label) {
        if (typeof obj[key] !== "boolean") throw new Error("invalid prefs: missing or non-boolean '" + (label || key) + "'");
    }
    function requireNumber(obj, key, label) {
        if (typeof obj[key] !== "number") throw new Error("invalid prefs: missing or non-number '" + (label || key) + "'");
    }
    function isKnownFormatId(id) {
        return id === FormatId.Png24 || id === FormatId.Png8 || id === FormatId.Jpg || id === FormatId.Psd || id === FormatId.Tga || id === FormatId.Bmp || id === FormatId.Gif || id === FormatId.Pdf || id === FormatId.Tiff;
    }
    //#endregion
    //#region modules/src/export-layers/settings/persistence.ts
    var USER_SETTINGS_ID = "exportLayersToFilesCustomDefaultSettings";
    var KEY = "prefs";
    function loadPrefs() {
        try {
            var desc = app.getCustomOptions(USER_SETTINGS_ID);
            var keyId = app.stringIDToTypeID(KEY);
            if (!desc.hasKey(keyId)) return null;
            var blob = desc.getString(keyId);
            return decodePrefs(blob);
        } catch (_e) {
            return null;
        }
    }
    function savePrefs(prefs) {
        var desc = new ActionDescriptor();
        desc.putString(app.stringIDToTypeID(KEY), encodePrefs(prefs));
        app.putCustomOptions(USER_SETTINGS_ID, desc, true);
    }
    //#endregion
    //#region modules/src/export-layers/layers/parents.ts
    function getParentTree(layer) {
        var parents = [];
        var current = layer.parent;
        while(current && current.typename === "LayerSet"){
            parents.push(current);
            current = current.parent;
        }
        return parents;
    }
    function getFullGroupName(parents, delimiter) {
        var names = [];
        for(var i = parents.length - 1; i >= 0; i--){
            var parent = parents[i];
            if (parent) names.push(parent.name);
        }
        return names.join(delimiter);
    }
    //#endregion
    //#region modules/src/export-layers/layers/visibility.ts
    function makeVisible(layer) {
        setVisible(layer, true);
    }
    function makeInvisible(layer) {
        setVisible(layer, false);
    }
    function setVisible(layer, isVisible) {
        layer.visible = isVisible;
        var current = layer.parent;
        while(current && current.typename === "LayerSet"){
            if (!current.visible) current.visible = isVisible;
            current = current.parent;
        }
    }
    function isAdjustmentLayer(layer) {
        if (layer.typename === "LayerSet") return false;
        switch(layer.kind){
            case LayerKind.BRIGHTNESSCONTRAST:
            case LayerKind.CHANNELMIXER:
            case LayerKind.COLORBALANCE:
            case LayerKind.CURVES:
            case LayerKind.GRADIENTMAP:
            case LayerKind.HUESATURATION:
            case LayerKind.INVERSION:
            case LayerKind.LEVELS:
            case LayerKind.POSTERIZE:
            case LayerKind.SELECTIVECOLOR:
            case LayerKind.THRESHOLD:
                return true;
            default:
                return false;
        }
    }
    //#endregion
    //#region modules/src/export-layers/layers/collect.ts
    function collectLayers(doc, options) {
        var result = [];
        var total = countLayers(doc);
        var visited = {
            count: 0
        };
        walk(doc.layers, options, result, visited, total);
        return result;
    }
    function countLayers(doc) {
        return walkCount(doc.layers);
    }
    function walk(collection, options, result, visited, total) {
        var length = collection.length;
        for(var i = 0; i < length; i++){
            var layer = collection[i];
            if (!layer) continue;
            var name = layer.name;
            var isGroup = layer.typename === "LayerSet";
            var originallyVisible = layer.visible;
            var startsWithIgnore = options.ignorePrefix.length > 0 && name.indexOf(options.ignorePrefix) === 0;
            visited.count++;
            if (options.onProgress) options.onProgress(visited.count, total);
            if (startsWithIgnore) continue;
            if (options.visibleOnly && !originallyVisible) continue;
            if (isGroup) {
                walk(layer.layers, options, result, visited, total);
                continue;
            }
            var isAdj = isAdjustmentLayer(layer);
            result.push({
                layer: layer,
                isGroup: false,
                isAdjustment: isAdj,
                parents: getParentTree(layer),
                originallyVisible: originallyVisible
            });
        }
    }
    function walkCount(collection) {
        var count = 0;
        var length = collection.length;
        for(var i = 0; i < length; i++){
            var layer = collection[i];
            if (!layer) continue;
            count++;
            if (layer.typename === "LayerSet") count += walkCount(layer.layers);
        }
        return count;
    }
    //#endregion
    //#region modules/src/export-layers/layers/merge.ts
    function mergeTopGroups(doc) {
        var layerSets = doc.layerSets;
        var layerSetList = [];
        for(var i = 0; i < layerSets.length; i++){
            var set = layerSets[i];
            if (set) layerSetList.push(set);
        }
        for(var j = 0; j < layerSetList.length; j++){
            var layerSet = layerSetList[j];
            if (!layerSet) continue;
            if (layerSet.layers.length > 0) {
                var visible = layerSet.visible;
                var merged = layerSet.merge();
                merged.visible = visible;
            }
        }
    }
    //#endregion
    //#region modules/lib/assert.ts
    function assertNever(value) {
        throw new Error("Unreachable: unexpected value " + String(value));
    }
    //#endregion
    //#region modules/lib/string.ts
    var ILLEGAL_CHARS_RE = /[\\\*\/\?:"<>\|]+/g;
    function padder(input, padLength) {
        var asString = "" + input;
        var deficit = padLength - asString.length;
        var prefix = "";
        for(var i = 0; i < deficit; i++)prefix += "0";
        return prefix + asString;
    }
    function makeValidFileName(fileName, delimiter, ignoreTrim) {
        if (ignoreTrim) return fileName;
        var trimmed = fileName.replace(/^\s+|\s+$/g, "");
        return trimmed.replace(ILLEGAL_CHARS_RE, delimiter);
    }
    //#endregion
    //#region modules/src/export-layers/naming/from-index.ts
    function makeFileNameFromIndex(index, padLength) {
        if (index < 0) throw new Error("index must be >= 0");
        if (padLength < 0) throw new Error("padLength must be >= 0");
        return padder(index, padLength);
    }
    //#endregion
    //#region modules/src/export-layers/naming/from-layer.ts
    var EXT_RE = new RegExp("\\.(png|jpg|jpeg|psd|tga|bmp|gif|pdf|tiff?)$", "i");
    function makeFileNameFromLayerName(layer, delimiter, stripExt, withGroup, index) {
        var raw = layer.layer.name;
        if (stripExt) raw = raw.replace(EXT_RE, "");
        if (withGroup && layer.parents.length > 0) raw = getFullGroupName(layer.parents, delimiter) + delimiter + raw;
        var valid = makeValidFileName(raw, delimiter, false);
        if (!valid) valid = padder(index, 4);
        return valid;
    }
    //#endregion
    //#region modules/src/export-layers/naming/build-filename.ts
    function substituteTokens(template, index, layerName, docName) {
        if (!template) return template;
        var date = new Date();
        var pairs = [
            [
                "{iiii}",
                padder(index, 4)
            ],
            [
                "{iii}",
                padder(index, 3)
            ],
            [
                "{ii}",
                padder(index, 2)
            ],
            [
                "{i}",
                "" + index
            ],
            [
                "{ln}",
                layerName
            ],
            [
                "{dn}",
                docName
            ],
            [
                "{MM}",
                padder(date.getMonth() + 1, 2)
            ],
            [
                "{M}",
                "" + (date.getMonth() + 1)
            ],
            [
                "{DD}",
                padder(date.getDate(), 2)
            ],
            [
                "{D}",
                "" + date.getDate()
            ],
            [
                "{YYYY}",
                "" + date.getFullYear()
            ],
            [
                "{YY}",
                ("" + date.getFullYear()).substring(2)
            ],
            [
                "{HH}",
                padder(date.getHours(), 2)
            ],
            [
                "{mm}",
                padder(date.getMinutes(), 2)
            ],
            [
                "{ss}",
                padder(date.getSeconds(), 2)
            ],
            [
                "{sss}",
                padder(date.getMilliseconds(), 3)
            ]
        ];
        var out = template;
        for(var r = 0; r < pairs.length; r++){
            var pair = pairs[r];
            if (!pair) continue;
            out = out.split(pair[0]).join(pair[1]);
        }
        return out;
    }
    function baseName(layer, naming, index, total) {
        switch(naming.fileNameType){
            case FileNameType.AsLayers:
                return makeFileNameFromLayerName(layer, naming.delimiter, false, false, index);
            case FileNameType.AsLayersNoExt:
                return makeFileNameFromLayerName(layer, naming.delimiter, true, false, index);
            case FileNameType.AsLayersWithGroup:
                return makeFileNameFromLayerName(layer, naming.delimiter, false, true, index);
            case FileNameType.IndexAsc:
                return makeFileNameFromIndex(naming.startIndex + index, naming.indexPadding);
            case FileNameType.IndexDesc:
                return makeFileNameFromIndex(naming.startIndex + (total - index - 1), naming.indexPadding);
            default:
                return assertNever(naming.fileNameType);
        }
    }
    function applyCase(value, letterCase) {
        switch(letterCase){
            case LetterCase.Keep:
                return value;
            case LetterCase.Lower:
                return value.toLowerCase();
            case LetterCase.Upper:
                return value.toUpperCase();
            default:
                return assertNever(letterCase);
        }
    }
    function buildFinalFileName(layer, prefs, index, total, docName) {
        var base = baseName(layer, prefs.naming, index, total);
        var layerName = layer.layer.name;
        var prefix = substituteTokens(prefs.naming.prefix || "", index, layerName, docName);
        var suffix = substituteTokens(prefs.naming.suffix || "", index, layerName, docName);
        var delimiter = prefs.naming.delimiter || "_";
        var parts = [];
        if (prefix.length > 0) parts.push(prefix);
        parts.push(base);
        if (suffix.length > 0) parts.push(suffix);
        var joined = parts.join(delimiter);
        var clean = makeValidFileName(joined, delimiter, false);
        return applyCase(clean, prefs.naming.letterCase);
    }
    //#endregion
    //#region modules/src/export-layers/naming/folder-name.ts
    function makeFolderName(group, delimiter) {
        var sanitized = makeValidFileName(group.name, delimiter, false);
        return sanitized.length > 0 ? sanitized : "Group";
    }
    //#endregion
    //#region modules/src/export-layers/naming/unique.ts
    function getUniqueFileName(candidate, seen) {
        if (!seen[candidate]) {
            seen[candidate] = true;
            return candidate;
        }
        var suffix = 2;
        while(seen[candidate + "_" + suffix])suffix++;
        var unique = candidate + "_" + suffix;
        seen[unique] = true;
        return unique;
    }
    //#endregion
    //#region modules/src/export-layers/output/folder.ts
    function createFolder(path) {
        return ensureDir(path);
    }
    function createUniqueFolders(destination, layers, delimiter) {
        var result = {};
        for(var i = 0; i < layers.length; i++){
            var descriptor = layers[i];
            if (!descriptor) continue;
            if (descriptor.parents.length === 0) continue;
            var topGroup = descriptor.parents[descriptor.parents.length - 1];
            if (!topGroup) continue;
            var name = makeFolderName(topGroup, delimiter);
            if (result[name]) continue;
            result[name] = createFolder(destination + "/" + name);
        }
        return result;
    }
    //#endregion
    //#region modules/src/export-layers/trim/trim.ts
    function applyTrim(doc, ctx) {
        switch(ctx.mode){
            case TrimPrefType.DontTrim:
                return;
            case TrimPrefType.Individual:
            case TrimPrefType.IndividualUseTrim:
                doc.trim(TrimType.TRANSPARENT);
                return;
            case TrimPrefType.Combined:
                if (ctx.combinedBounds) doc.crop(ctx.combinedBounds);
                else doc.trim(TrimType.TRANSPARENT);
                return;
        }
    }
    function computeCombinedBounds(_doc, visibleLayers) {
        if (visibleLayers.length === 0) throw new Error("computeCombinedBounds: no layers");
        var first = visibleLayers[0];
        if (!first) throw new Error("computeCombinedBounds: no layers");
        var initial = first.bounds;
        var top = unitToPx(initial[0]);
        var left = unitToPx(initial[1]);
        var bottom = unitToPx(initial[2]);
        var right = unitToPx(initial[3]);
        for(var i = 1; i < visibleLayers.length; i++){
            var layer = visibleLayers[i];
            if (!layer) continue;
            var bounds = layer.bounds;
            var lt = unitToPx(bounds[0]);
            var ll = unitToPx(bounds[1]);
            var lb = unitToPx(bounds[2]);
            var lr = unitToPx(bounds[3]);
            if (lt < top) top = lt;
            if (ll < left) left = ll;
            if (lb > bottom) bottom = lb;
            if (lr > right) right = lr;
        }
        return [
            new UnitValue(top, "px"),
            new UnitValue(left, "px"),
            new UnitValue(bottom, "px"),
            new UnitValue(right, "px")
        ];
    }
    function unitToPx(value) {
        if (typeof value === "number") return value;
        var converted = value.as("px");
        return typeof converted === "number" ? converted : converted.value;
    }
    //#endregion
    //#region modules/src/export-layers/export/history.ts
    function storeHistory(doc) {
        return {
            state: doc.activeHistoryState
        };
    }
    function restoreHistory(doc, snapshot) {
        doc.activeHistoryState = snapshot.state;
    }
    //#endregion
    //#region modules/src/export-layers/formats/bmp.ts
    function bitsToDepth(bits) {
        switch(bits){
            case 16:
                return BMPDepthType.SIXTEEN;
            case 24:
                return BMPDepthType.TWENTYFOUR;
            case 32:
                return BMPDepthType.THIRTYTWO;
            default:
                return assertNever(bits);
        }
    }
    var bmp = {
        id: FormatId.Bmp,
        fileExtension: ".bmp",
        save: function save(file, prefs) {
            var options = new BMPSaveOptions();
            options.osType = OperatingSystem.WINDOWS;
            options.depth = bitsToDepth(prefs.bitsPerPixel);
            options.rleCompression = prefs.rleCompression;
            options.flipRowOrder = prefs.flipRowOrder;
            options.alphaChannels = prefs.bitsPerPixel === 32;
            app.activeDocument.saveAs(file, options, true, Extension.LOWERCASE);
        }
    };
    //#endregion
    //#region modules/src/export-layers/formats/matte.ts
    function matteToRgb(matte) {
        switch(matte){
            case Matte.White:
                return makeRgb(255, 255, 255);
            case Matte.Black:
                return makeRgb(0, 0, 0);
            case Matte.Gray:
                return makeRgb(127, 127, 127);
            case Matte.NetscapeGray:
                return makeRgb(153, 153, 153);
            case Matte.BackgroundColor:
                return app.backgroundColor.rgb;
            case Matte.ForegroundColor:
                return app.foregroundColor.rgb;
            case Matte.None:
                return makeRgb(0, 0, 0);
            default:
                return assertNever(matte);
        }
    }
    function matteToMatteType(matte) {
        switch(matte){
            case Matte.None:
                return MatteType.NONE;
            case Matte.White:
                return MatteType.WHITE;
            case Matte.Black:
                return MatteType.BLACK;
            case Matte.Gray:
                return MatteType.SEMIGRAY;
            case Matte.NetscapeGray:
                return MatteType.NETSCAPE;
            case Matte.BackgroundColor:
                return MatteType.BACKGROUND;
            case Matte.ForegroundColor:
                return MatteType.FOREGROUND;
            default:
                return assertNever(matte);
        }
    }
    function makeRgb(red, green, blue) {
        var color = new RGBColor();
        color.red = red;
        color.green = green;
        color.blue = blue;
        return color;
    }
    //#endregion
    //#region modules/src/export-layers/formats/gif.ts
    function colorReductionToPalette(index) {
        switch(index){
            case 0:
                return PaletteType.LOCALPERCEPTUAL;
            case 1:
                return PaletteType.LOCALSELECTIVE;
            case 2:
                return PaletteType.LOCALADAPTIVE;
            case 3:
                return PaletteType.WEBPALETTE;
            case 4:
                return PaletteType.EXACT;
            case 5:
                return PaletteType.MACOSPALETTE;
            default:
                return assertNever(index);
        }
    }
    function ditherToEnum(index) {
        switch(index){
            case 0:
                return Dither.NONE;
            case 1:
                return Dither.DIFFUSION;
            case 2:
                return Dither.PATTERN;
            case 3:
                return Dither.NOISE;
            default:
                return assertNever(index);
        }
    }
    var gif = {
        id: FormatId.Gif,
        fileExtension: ".gif",
        save: function save(file, prefs) {
            var options = new GIFSaveOptions();
            options.palette = colorReductionToPalette(prefs.colorReduction);
            options.colors = prefs.colorCount;
            options.dither = ditherToEnum(prefs.dither);
            options.ditherAmount = prefs.ditherAmount;
            options.transparency = prefs.transparency;
            options.matte = matteToMatteType(prefs.matte);
            options.interlaced = false;
            app.activeDocument.saveAs(file, options, true, Extension.LOWERCASE);
        }
    };
    //#endregion
    //#region modules/src/export-layers/formats/jpg.ts
    var jpg = {
        id: FormatId.Jpg,
        fileExtension: ".jpg",
        save: function save(file, prefs) {
            var options = new JPEGSaveOptions();
            options.quality = prefs.quality;
            options.matte = matteToMatteType(prefs.matte);
            options.formatOptions = FormatOptions.STANDARDBASELINE;
            app.activeDocument.saveAs(file, options, true, Extension.LOWERCASE);
        }
    };
    //#endregion
    //#region modules/src/export-layers/formats/pdf.ts
    var pdf = {
        id: FormatId.Pdf,
        fileExtension: ".pdf",
        save: function save(file, prefs) {
            var options = new PDFSaveOptions();
            options.preserveEditing = prefs.preserveEditing;
            options.jpegQuality = prefs.jpegQuality;
            options.encoding = PDFEncoding.JPEG;
            options.layers = false;
            options.embedThumbnail = false;
            options.optimizeForWeb = true;
            options.view = false;
            app.activeDocument.saveAs(file, options, true, Extension.LOWERCASE);
        }
    };
    //#endregion
    //#region modules/src/export-layers/formats/png8.ts
    var ID_EXPR$1 = app.charIDToTypeID("Expr");
    var ID_USNG$1 = app.charIDToTypeID("Usng");
    var ID_OP$1 = app.charIDToTypeID("Op  ");
    var ID_SWOP$1 = app.charIDToTypeID("SWOp");
    var ID_OPSA$1 = app.charIDToTypeID("OpSa");
    var ID_FMT$1 = app.charIDToTypeID("Fmt ");
    var ID_IRFM$1 = app.charIDToTypeID("IRFm");
    var ID_PNG8 = app.charIDToTypeID("PNG8");
    var ID_INTR$1 = app.charIDToTypeID("Intr");
    var ID_REDA = app.charIDToTypeID("RedA");
    var ID_IRRD = app.charIDToTypeID("IRRd");
    var ID_FBPL = app.charIDToTypeID("FBPl");
    var ID_RCHT = app.charIDToTypeID("RChT");
    var ID_RCHV = app.charIDToTypeID("RChV");
    var ID_AURD = app.charIDToTypeID("AuRd");
    var ID_NCOL = app.charIDToTypeID("NCol");
    var ID_DTHR = app.charIDToTypeID("Dthr");
    var ID_IRDT = app.charIDToTypeID("IRDt");
    var ID_DTHA = app.charIDToTypeID("DthA");
    var ID_DCHS = app.charIDToTypeID("DChS");
    var ID_DCUI = app.charIDToTypeID("DCUI");
    var ID_DCHT = app.charIDToTypeID("DChT");
    var ID_DCHV = app.charIDToTypeID("DChV");
    var ID_WEBS = app.charIDToTypeID("WebS");
    var ID_TDTH = app.charIDToTypeID("TDth");
    var ID_TDTA = app.charIDToTypeID("TDtA");
    var ID_TRNS$1 = app.charIDToTypeID("Trns");
    var ID_MTT$1 = app.charIDToTypeID("Mtt ");
    var ID_MTTR$1 = app.charIDToTypeID("MttR");
    var ID_MTTG$1 = app.charIDToTypeID("MttG");
    var ID_MTTB$1 = app.charIDToTypeID("MttB");
    var ID_SHTM$1 = app.charIDToTypeID("SHTM");
    var ID_SIMG$1 = app.charIDToTypeID("SImg");
    var ID_SSSO$1 = app.charIDToTypeID("SSSO");
    var ID_SSLT$1 = app.charIDToTypeID("SSLt");
    var ID_DIDR$1 = app.charIDToTypeID("DIDr");
    var ID_IN$1 = app.charIDToTypeID("In  ");
    var ID_SAVE_FOR_WEB$1 = app.stringIDToTypeID("SaveForWeb");
    var ID_PRCP = app.charIDToTypeID("Prcp");
    var ID_SLTV = app.charIDToTypeID("Sltv");
    var ID_ADPT = app.charIDToTypeID("Adpt");
    var ID_WEB = app.charIDToTypeID("Web ");
    var ID_FLBS = app.charIDToTypeID("FlBs");
    var ID_NONE = app.charIDToTypeID("None");
    var ID_DFSN = app.charIDToTypeID("Dfsn");
    var ID_PTRN = app.charIDToTypeID("Ptrn");
    var ID_BNOI = app.charIDToTypeID("BNoi");
    function colorReductionId(index) {
        switch(index){
            case 0:
                return ID_PRCP;
            case 1:
                return ID_SLTV;
            case 2:
                return ID_ADPT;
            case 3:
                return ID_WEB;
            case 4:
                return ID_SLTV;
            case 5:
                return ID_FLBS;
            default:
                return assertNever(index);
        }
    }
    function ditherId(index) {
        switch(index){
            case 0:
                return ID_NONE;
            case 1:
                return ID_DFSN;
            case 2:
                return ID_PTRN;
            case 3:
                return ID_BNOI;
            default:
                return assertNever(index);
        }
    }
    var png8 = {
        id: FormatId.Png8,
        fileExtension: ".png",
        save: function save(file, prefs) {
            var matte = matteToRgb(prefs.matte);
            var desc = new ActionDescriptor();
            var inner = new ActionDescriptor();
            inner.putEnumerated(ID_OP$1, ID_SWOP$1, ID_OPSA$1);
            inner.putEnumerated(ID_FMT$1, ID_IRFM$1, ID_PNG8);
            inner.putBoolean(ID_INTR$1, false);
            inner.putEnumerated(ID_REDA, ID_IRRD, colorReductionId(prefs.colorReduction));
            if (prefs.colorReduction === 5) inner.putString(ID_FBPL, "Black & White");
            inner.putBoolean(ID_RCHT, false);
            inner.putBoolean(ID_RCHV, false);
            inner.putBoolean(ID_AURD, false);
            inner.putInteger(ID_NCOL, prefs.colorCount);
            inner.putEnumerated(ID_DTHR, ID_IRDT, ditherId(prefs.dither));
            inner.putInteger(ID_DTHA, prefs.ditherAmount);
            inner.putInteger(ID_DCHS, 0);
            inner.putInteger(ID_DCUI, 0);
            inner.putBoolean(ID_DCHT, false);
            inner.putBoolean(ID_DCHV, false);
            inner.putInteger(ID_WEBS, 0);
            inner.putEnumerated(ID_TDTH, ID_IRDT, ID_NONE);
            inner.putInteger(ID_TDTA, 100);
            inner.putBoolean(ID_TRNS$1, prefs.transparency);
            inner.putBoolean(ID_MTT$1, true);
            inner.putInteger(ID_MTTR$1, matte.red);
            inner.putInteger(ID_MTTG$1, matte.green);
            inner.putInteger(ID_MTTB$1, matte.blue);
            inner.putBoolean(ID_SHTM$1, false);
            inner.putBoolean(ID_SIMG$1, true);
            inner.putBoolean(ID_SSSO$1, false);
            inner.putList(ID_SSLT$1, new ActionList());
            inner.putBoolean(ID_DIDR$1, false);
            inner.putPath(ID_IN$1, file);
            desc.putObject(ID_USNG$1, ID_SAVE_FOR_WEB$1, inner);
            app.executeAction(ID_EXPR$1, desc, DialogModes.NO);
        }
    };
    //#endregion
    //#region modules/src/export-layers/formats/png24.ts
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
    var png24 = {
        id: FormatId.Png24,
        fileExtension: ".png",
        save: function save(file, prefs) {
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
        }
    };
    //#endregion
    //#region modules/src/export-layers/formats/psd.ts
    var psd = {
        id: FormatId.Psd,
        fileExtension: ".psd",
        save: function save(file, prefs) {
            var options = new PhotoshopSaveOptions();
            options.layers = false;
            options.maximizeCompatibility = prefs.maximizeCompatibility;
            app.activeDocument.saveAs(file, options, true, Extension.LOWERCASE);
        }
    };
    //#endregion
    //#region modules/src/export-layers/formats/tga.ts
    function bitsToResolution(bits) {
        switch(bits){
            case 16:
                return TargaBitsPerPixels.SIXTEEN;
            case 24:
                return TargaBitsPerPixels.TWENTYFOUR;
            case 32:
                return TargaBitsPerPixels.THIRTYTWO;
            default:
                return assertNever(bits);
        }
    }
    var tga = {
        id: FormatId.Tga,
        fileExtension: ".tga",
        save: function save(file, prefs) {
            var options = new TargaSaveOptions();
            options.resolution = bitsToResolution(prefs.bitsPerPixel);
            options.rleCompression = prefs.rleCompression;
            options.alphaChannels = prefs.bitsPerPixel === 32;
            app.activeDocument.saveAs(file, options, true, Extension.LOWERCASE);
        }
    };
    //#endregion
    //#region modules/src/export-layers/formats/tiff.ts
    function compressionToEncoding(compression) {
        switch(compression){
            case "none":
                return TIFFEncoding.NONE;
            case "lzw":
                return TIFFEncoding.TIFFLZW;
            case "zip":
                return TIFFEncoding.TIFFZIP;
            case "jpeg":
                return TIFFEncoding.JPEG;
            default:
                return assertNever(compression);
        }
    }
    var tiff = {
        id: FormatId.Tiff,
        fileExtension: ".tif",
        save: function save(file, prefs) {
            var options = new TiffSaveOptions();
            options.imageCompression = compressionToEncoding(prefs.compression);
            options.layers = prefs.layers;
            app.activeDocument.saveAs(file, options, true, Extension.LOWERCASE);
        }
    };
    //#endregion
    //#region modules/src/export-layers/formats/index.ts
    function saveFor(formatPrefs, file) {
        switch(formatPrefs.id){
            case FormatId.Png24:
                png24.save(file, formatPrefs.prefs);
                return;
            case FormatId.Png8:
                png8.save(file, formatPrefs.prefs);
                return;
            case FormatId.Jpg:
                jpg.save(file, formatPrefs.prefs);
                return;
            case FormatId.Psd:
                psd.save(file, formatPrefs.prefs);
                return;
            case FormatId.Tga:
                tga.save(file, formatPrefs.prefs);
                return;
            case FormatId.Bmp:
                bmp.save(file, formatPrefs.prefs);
                return;
            case FormatId.Gif:
                gif.save(file, formatPrefs.prefs);
                return;
            case FormatId.Pdf:
                pdf.save(file, formatPrefs.prefs);
                return;
            case FormatId.Tiff:
                tiff.save(file, formatPrefs.prefs);
                return;
            default:
                assertNever(formatPrefs);
        }
    }
    function extensionFor(formatId) {
        switch(formatId){
            case FormatId.Png24:
                return png24.fileExtension;
            case FormatId.Png8:
                return png8.fileExtension;
            case FormatId.Jpg:
                return jpg.fileExtension;
            case FormatId.Psd:
                return psd.fileExtension;
            case FormatId.Tga:
                return tga.fileExtension;
            case FormatId.Bmp:
                return bmp.fileExtension;
            case FormatId.Gif:
                return gif.fileExtension;
            case FormatId.Pdf:
                return pdf.fileExtension;
            case FormatId.Tiff:
                return tiff.fileExtension;
            default:
                return assertNever(formatId);
        }
    }
    //#endregion
    //#region modules/src/export-layers/export/per-layer.ts
    function exportOneLayer(doc, layer, prefs, destinationFolder, fileName) {
        makeVisible(layer.layer);
        if (prefs.trim === TrimPrefType.Individual) try {
            doc.crop(layer.layer.bounds);
        } catch (_e) {
            doc.trim(TrimType.TRANSPARENT);
        }
        else if (prefs.trim === TrimPrefType.IndividualUseTrim) applyTrim(doc, {
            mode: TrimPrefType.IndividualUseTrim
        });
        var ext = extensionFor(prefs.format.id);
        var file = new File(destinationFolder.fsName + "/" + fileName + ext);
        saveFor(prefs.format, file);
    }
    //#endregion
    //#region modules/src/export-layers/export/export-layers.ts
    function resolveDestination(layer, prefs, groupFolders) {
        if (prefs.naming.groupsAsSubfolders && layer.parents.length > 0) {
            var topGroup = layer.parents[layer.parents.length - 1];
            if (topGroup) {
                var name = makeFolderName(topGroup, prefs.naming.delimiter);
                var folder = groupFolders[name];
                if (folder) return folder;
            }
        }
        return new Folder(prefs.destination);
    }
    function exportLayers(doc, prefs, progress) {
        var errors = [];
        var exported = 0;
        var snapshot = storeHistory(doc);
        try {
            if (prefs.target === ExportLayerTarget.SelectedLayers) mergeTopGroups(doc);
            var layers = collectLayers(doc, {
                visibleOnly: prefs.visibleOnly,
                ignorePrefix: prefs.ignoreLayersStartingWith
            });
            var groupFolders = {};
            if (prefs.naming.groupsAsSubfolders) groupFolders = createUniqueFolders(prefs.destination, layers, prefs.naming.delimiter);
            if (prefs.trim === TrimPrefType.Combined && layers.length > 0) {
                var artLayers = [];
                for(var c = 0; c < layers.length; c++){
                    var descriptor = layers[c];
                    if (descriptor && !descriptor.isGroup) artLayers.push(descriptor.layer);
                }
                if (artLayers.length > 0) applyTrim(doc, {
                    mode: TrimPrefType.Combined,
                    combinedBounds: computeCombinedBounds(doc, artLayers)
                });
            }
            for(var h = 0; h < layers.length; h++){
                var toHide = layers[h];
                if (toHide) makeInvisible(toHide.layer);
            }
            progress.show("Exporting...", layers.length);
            var seen = {};
            var total = layers.length;
            for(var i = 0; i < total; i++){
                if (progress.cancelled()) break;
                var layer = layers[i];
                if (!layer) {
                    progress.tick();
                    continue;
                }
                try {
                    var perLayerSnapshot = storeHistory(doc);
                    try {
                        var fileName = buildFinalFileName(layer, prefs, i, total, doc.name);
                        var unique = getUniqueFileName(fileName, seen);
                        var destinationFolder = resolveDestination(layer, prefs, groupFolders);
                        exportOneLayer(doc, layer, prefs, destinationFolder, unique);
                        exported++;
                    } finally{
                        restoreHistory(doc, perLayerSnapshot);
                        layer.layer.visible = false;
                    }
                } catch (err) {
                    var message = err && err.message ? err.message : String(err);
                    errors.push(layer.layer.name + ": " + message);
                }
                progress.tick();
            }
        } finally{
            restoreHistory(doc, snapshot);
            progress.close();
        }
        return {
            exported: exported,
            errors: errors,
            cancelled: progress.cancelled()
        };
    }
    //#endregion
    //#region modules/src/export-layers/export/main.ts
    function defaultDestination() {
        try {
            var path = app.activeDocument.path;
            if (path === null || path === void 0 ? void 0 : path.fsName) return path.fsName;
        } catch (_e) {}
        return "";
    }
    function main() {
        var loaded = loadPrefs();
        var initial = loaded || JSON.parse(JSON.stringify(DEFAULT_PREFS));
        if (!initial.destination) initial.destination = defaultDestination();
        var chosen = showDialog(initial);
        if (chosen === null) return;
        savePrefs(chosen);
        var sourceDoc = app.activeDocument;
        var copy = sourceDoc.duplicate(sourceDoc.name + " (export copy)", false);
        app.activeDocument = copy;
        var progress = createProgressBar();
        try {
            var summary = exportLayers(copy, chosen, progress);
            var msg = "Exported " + summary.exported + " layers.";
            if (summary.errors.length > 0) {
                msg += "\n\n" + summary.errors.length + " errors:\n" + summary.errors.slice(0, 5).join("\n");
                if (summary.errors.length > 5) msg += "\n... and " + (summary.errors.length - 5) + " more.";
            }
            if (summary.cancelled) msg = "Cancelled. " + msg;
            alert(msg);
        } finally{
            copy.close(SaveOptions.DONOTSAVECHANGES);
            app.activeDocument = sourceDoc;
        }
    }
    //#endregion
    //#region modules/src/export-layers/index.ts
    bootstrap(main);
//#endregion
})();
