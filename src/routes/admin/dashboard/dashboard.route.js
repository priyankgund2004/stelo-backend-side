const express = require("express");
const multer = require("multer");
const router = express.Router();
const dashboardController = require("../../../controller/admin/dashboard/dashboard.admin.controller.js");
const awaitHandler = require("../../../middleware/awaitHandler.middleware");
const adminAuth = require("../../../middleware/adminAuth.middleware");
const adminValidate = require("../../../middleware/validator/admin/dashboard.validate");

//SIGNIN API
router.post(
  "/otp-send-admin",
  adminValidate.otpSend,
  awaitHandler(dashboardController.OtpSendAdmin)
);

router.post(
  "/otp-verify-admin",
  adminValidate.otpVerify,
  awaitHandler(dashboardController.OtpVerifyAdmin)
);

router.get(
  "/get-user",
  // adminAuth(),
  // adminValidate.otpSend,
  awaitHandler(dashboardController.GetUser)
);

router.get(
  "/unblock-user",
  adminAuth(),
  // adminValidate.otpSend,
  awaitHandler(dashboardController.UnblockUser)
);

router.get(
  "/block-user",
  adminAuth(),
  // adminValidate.otpSend,
  awaitHandler(dashboardController.BlockUser)
);

router.get(
  "/approve-gst-status",
  adminAuth(),
  // adminValidate.otpSend,
  awaitHandler(dashboardController.ApproveGstStatus)
);

router.get(
  "/disapprove-gst-status",
  adminAuth(),
  // adminValidate.otpSend,
  awaitHandler(dashboardController.DisapproveGstStatus)
);

module.exports = router;
