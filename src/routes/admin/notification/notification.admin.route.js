const express = require("express");
const multer = require("multer");
const router = express.Router();
const notificationController = require("../../../controller/admin/notification/notification.admin.controller");
const awaitHandler = require("../../../middleware/awaitHandler.middleware");
const adminAuth = require("../../../middleware/adminAuth.middleware");

router.get(
  "/store-notification-admin",
  // adminAuth(),
  //orderValidator.orderCreate,
  awaitHandler(notificationController.StoreNotification)
);

router.get(
  "/order-status-notification",
  adminAuth(),
  awaitHandler(notificationController.OrderStatusNotification)
);


module.exports = router;


/**   
 
GetorderId
------------
order table
------------
order name 
user name
mobile
title
description



 */
