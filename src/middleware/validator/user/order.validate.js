
const { body, query, check } = require("express-validator");

/*----------------------------------------------------------------------------------
       START Sign-in Validation
-----------------------------------------------------------------------------------------*/

exports.orderCreate = [
  body("userIds")
    .exists()
    .withMessage("UserId's  is required")
    .isLength({ min: 1 })
    .withMessage("UserId's can't be empty"),
];

/*--------------------------------------------------------------------------------------
       END  Sign-in Verification
-----------------------------------------------------------------------------------------*/
