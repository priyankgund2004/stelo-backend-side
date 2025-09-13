const { body, query, check } = require("express-validator");

/*----------------------------------------------------------------------------------
       START Address Validation
-----------------------------------------------------------------------------------------*/

exports.addAddressValidate = [
  body("addressLine1")
    .exists()
    .withMessage("Address  is required")
    .isLength({ min: 1 })
    .withMessage("Address can't be empty"),

    body("state")
    .exists()
    .withMessage("State  is required")
    .isLength({ min: 1 })
    .withMessage("State can't be empty"),

    body("country")
    .exists()
    .withMessage("Country  is required")
    .isLength({ min: 1 })
    .withMessage("Country can't be empty"),

    body("city")
    .exists()
    .withMessage("City  is required")
    .isLength({ min: 1 })
    .withMessage("City can't be empty"),


];

/*--------------------------------------------------------------------------------------
       END  Address Verification
-----------------------------------------------------------------------------------------*/
