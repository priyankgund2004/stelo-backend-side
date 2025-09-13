const express = require("express");
const multer = require("multer");
const router = express.Router();
const queryController = require("../../../controller/admin/query/query.admin.controller");
const awaitHandler = require("../../../middleware/awaitHandler.middleware");
const adminAuth = require("../../../middleware/adminAuth.middleware");

// const orderValidator = require("../../../middleware/validator/user/order.validate");

router.get(
  "/get-bulk-query",
  adminAuth(),
  awaitHandler(queryController.GetBulkQuery)
);

router.get(
  "/get-retail-query",
  adminAuth(),
  awaitHandler(queryController.GetRetailQuery)
);

router.get(
  "/get-query-detail-admin",
  adminAuth(),
  awaitHandler(queryController.GetQueryOrderItems)
);

router.post(
  "/edit-query-admin",
  adminAuth(),
  awaitHandler(queryController.EditQuery)
);

router.post(
  "/edit-query-item",
  adminAuth(),
  awaitHandler(queryController.EditQueryItem)
);

router.get(
  "/edit-rate-NA",
  adminAuth(),
  awaitHandler(queryController.EditRateNA)
);

router.post(
  "/query-to-order-convert",
  // adminAuth(),
  //orderValidator.orderCreate,
  awaitHandler(queryController.QueryToOrderConvert)
);

router.get(
  "/convert-to-replied-query",
  // adminAuth(),
  //orderValidator.orderCreate,
  awaitHandler(queryController.SendToReplyQuery)
);

module.exports = router;
