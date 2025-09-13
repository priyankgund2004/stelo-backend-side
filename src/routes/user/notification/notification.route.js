const express = require("express");
const multer = require("multer");
const router = express.Router();
const notificationController = require("../../../controller/user/notification/notification.controller");
const awaitHandler = require("../../../middleware/awaitHandler.middleware");
const auth = require("../../../middleware/auth.middleware");
// const orderValidator = require("../../../middleware/validator/user/order.validate");

router.get(
  "/get-notification",
  auth(),
  awaitHandler(notificationController.GetNotification)
);

router.get(
  "/approve-updated-order",
  auth(),
  awaitHandler(notificationController.ApproveUpdatedItem)
);

router.get(
  "/disapprove-updated-order",
  auth(),
  awaitHandler(notificationController.DisapproveUpdatedItem)
);

router.get(
  "/markAs-read-notification",
  auth(),
  awaitHandler(notificationController.MarkAsReadNotification)
);





module.exports = router;
