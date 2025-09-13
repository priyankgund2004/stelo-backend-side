const express = require("express");
const multer = require("multer");
const router = express.Router();
const orderAdminController = require("../../../controller/admin/order/order.admin.controller");
const awaitHandler = require("../../../middleware/awaitHandler.middleware");
const adminAuth = require("../../../middleware/adminAuth.middleware");

router.get(
  "/get-retail-order-details-admin",
  adminAuth(),
  //orderValidator.orderCreate,
  awaitHandler(orderAdminController.ShowRetailsOrderDetails)
);

router.get(
  "/get-bulk-order-details-admin",
  adminAuth(),
  //orderValidator.orderCreate,
  awaitHandler(orderAdminController.ShowBulkOrderDetails)
);

router.post(
  "/edit-img-order",
  adminAuth(),
  //orderValidator.orderCreate,
  awaitHandler(orderAdminController.EditImgOrder)
);

router.post(
  "/edit-item-data",
  adminAuth(),
  //orderValidator.orderCreate,
  awaitHandler(orderAdminController.EditItemData)
);

router.get(
  "/get-items-details-admin",
  adminAuth(),
  //orderValidator.orderCreate,
  awaitHandler(orderAdminController.GetOrderItems)
);

router.get(
  "/accept-order",
  // adminAuth(),
  //orderValidator.orderCreate,
  awaitHandler(orderAdminController.OrderAccept)
);

router.get(
  "/reject-order",
  // adminAuth(),
  //orderValidator.orderCreate,
  awaitHandler(orderAdminController.OrderReject)
);

router.get(
  "/processing-order",
  adminAuth(),
  //orderValidator.orderCreate,
  awaitHandler(orderAdminController.OrderProcessing)
);

router.get(
  "/ready-to-ship-order",
  adminAuth(),
  //orderValidator.orderCreate,
  awaitHandler(orderAdminController.OrderReadyToShip)
);

router.post(
  "/shipping-order",
  adminAuth(),
  //orderValidator.orderCreate,
  awaitHandler(orderAdminController.OrderShipping)
);

router.get(
  "/delivered-order",
  adminAuth(),
  //orderValidator.orderCreate,
  awaitHandler(orderAdminController.OrderDelivered)
);

router.get(
  "/ready-to-pickup-order",
  adminAuth(),
  //orderValidator.orderCreate,
  awaitHandler(orderAdminController.OrderReadyToPickup)
);

router.get(
  "/pickup-done-order",
  adminAuth(),
  //orderValidator.orderCreate,
  awaitHandler(orderAdminController.OrderPickupDone)
);

router.get(
  "/get-order-status",
  // adminAuth(),
  //orderValidator.orderCreate,
  awaitHandler(orderAdminController.GetOrderStatus)
);

router.get(
  "/mark-as-order-read",
  // adminAuth(),
  //orderValidator.orderCreate,
  awaitHandler(orderAdminController.UpdateOrderOpenStatus)
);


module.exports = router;

/* 

username 
user contact
orderId
ordername
view items 



-------
orders
-------
orderId
ordername
userId


------
items
------


*/
