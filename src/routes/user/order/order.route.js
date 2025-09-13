const express = require("express");
const multer = require("multer");
const router = express.Router();
const orderController = require("../../../controller/user/order/order.controller");
const awaitHandler = require("../../../middleware/awaitHandler.middleware");
const auth = require("../../../middleware/auth.middleware");
const orderValidator = require("../../../middleware/validator/user/order.validate");

const storageOrderImg = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, "public/OrderImage"); // Define the directory where files will be stored
  },
  filename: (req, file, cb) => {
    const originalNameWithoutExtension = file.originalname
      .replace(/\.[^.]+$/, "")
      .replace(/[^a-zA-Z0-9]/g, ""); // Remove extension and non-alphanumeric characters
    const timestamp = Date.now(); // Get the current timestamp
    const extension = file.originalname.split(".").pop(); // Get the original extension
    const newName = `${timestamp}-${originalNameWithoutExtension}.${extension}`; // Create a new filename with timestamp, modified original name without extension, and original extension
    cb(null, newName); // Define the modified file name
  },
});

const uploadOrderImg = multer({ storage: storageOrderImg });

//Order API
router.post(
  "/create-order",
  auth(),
  awaitHandler(orderController.CreateOrder)
);

router.post(
  "/upload-order-image",
  auth(),
  uploadOrderImg.single("orderImg"),
  //chatValidator.orderCreate,
  awaitHandler(orderController.UploadImageForOrder)
);

router.get(
  "/get-order-details",
  auth(),
  //orderValidator.orderCreate,
  awaitHandler(orderController.GetOrder)
);

router.get(
  "/get-order-by-user",
  auth(),
  //orderValidator.orderCreate,
  awaitHandler(orderController.ShowOrderDetailsByUser)
);

router.post(
  "/pickup-to-delivery-convert",
  auth(),
  //orderValidator.orderCreate,
  awaitHandler(orderController.ConvertPickupToDelivery)
);

router.get(
  "/get-matrial-details",
  auth(),
  awaitHandler(orderController.GetMaterial)
);



module.exports = router;
