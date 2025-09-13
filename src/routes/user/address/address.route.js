const express = require("express");
const multer = require("multer");
const router = express.Router();
const addressController = require("../../../controller/user/address/address.controller");
const awaitHandler = require("../../../middleware/awaitHandler.middleware");
const auth = require("../../../middleware/auth.middleware");
const addressValidate = require("../../../middleware/validator/user/address.validate");

//SIGNIN API

router.post(
  "/add-address",
  auth(),
  addressValidate.addAddressValidate,
  awaitHandler(addressController.CreateAddress)
);

router.get(
  "/get-address",
  auth(),
  // addressValidate.addAddressValidate,
  awaitHandler(addressController.GetAddress)
);

router.post(
  "/edit-address",
  auth(),
  // addressValidate.addAddressValidate,
  awaitHandler(addressController.EditAddress)
);

router.get(
  "/delete-address",
  auth(),
  // addressValidate.addAddressValidate,
  awaitHandler(addressController.DeleteAddress)
);

router.get(
  "/set-default-address",
  auth(), 
  // addressValidate.addAddressValidate,
  awaitHandler(addressController.setDefaultAddress)
);

module.exports = router;
