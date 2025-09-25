sap.ui.define([
    "sap/ui/core/mvc/Controller"
], (Controller) => {
    "use strict";

    return Controller.extend("com.sap.winslow.uploadeattachment.controller.Main", {
        onInit() {
        },
        handleUploadPress: function () {
            debugger;
            var that = this;
            sap.ui.core.BusyIndicator.show(0);
            const bulkAttachmentPayload = {
                ObjKey: that.ObjKey, // The newly created Service Order ID
                BusinesObjType: "BUS2000116", // Hardcoded as per your payload example
                ToAttachment: that._aAttachments
            };
            that.getOwnerComponent().getModel().create("/createAttachmentsBulk", { data: bulkAttachmentPayload }, {
                success: function (oAttachmentResponse) {
                    sap.ui.core.BusyIndicator.hide();
                    sap.m.MessageToast.show("File Uploaded Successfully");
                }.bind(that),
                error: function (oAttachmentError) {
                    sap.ui.core.BusyIndicator.hide();
                    let attachmentErrorMessage = "Error While Upload Attachment.";
                    if (oAttachmentError && oAttachmentError.responseText) {
                        try {
                            const errorResponse = JSON.parse(oAttachmentError.responseText);
                            attachmentErrorMessage = errorResponse.error?.message?.value || errorResponse.error?.message || oAttachmentError.responseText;
                        } catch (parseError) { attachmentErrorMessage = oAttachmentError.responseText; }
                    }
                    sap.m.MessageToast.show(attachmentErrorMessage);
                }.bind(that)
            });
        },
        handleUploadComplete: function (oEvent) {
            var that = this;
            that.ObjKey = window.parent.location.href
                ?.split("C_PurchaseOrderTP(")[1]
                ?.split(",")[0]
                ?.split("=")[1] || "8000000129";

            var aFiles = oEvent.getParameter("files"); // <-- all uploaded files

            if (aFiles && aFiles.length > 0) {
                for (let i = 0; i < aFiles.length; i++) {
                    if (aFiles[i].type !== "application/pdf") {
                        sap.m.MessageToast.show("Only PDF files are allowed: " + oFile.name);
                        return;
                    }

                    var reader = new FileReader();
                    reader.onload = function (e) {
                        var sBase64 = e.target.result.split(",")[1];
                        var oPoAttachment = {
                            ObjKey: that.ObjKey,
                            BusinesObjType: "BUS2000116",
                            FileName: aFiles[i].name,
                            FileMime: aFiles[i].type,
                            FileContent: sBase64,
                            FileType: "144",
                            FileParentId: "1270972"
                        };

                        // You can push each attachment into an array
                        if (!that._aAttachments) {
                            that._aAttachments = [];
                        }
                        that._aAttachments.push(oPoAttachment);
                    };
                    reader.readAsDataURL(aFiles[i]);
                };
            }
        }
    });
});