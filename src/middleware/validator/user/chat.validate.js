const { body, query, check } = require("express-validator");

/*----------------------------------------------------------------------------------
       START Sign-in Validation
-----------------------------------------------------------------------------------------*/

exports.channelCreate = [
  body("recieverId")
    .exists()
    .withMessage("recieverId  is required")
    .isLength({ min: 1 })
    .withMessage("recieverId can't be empty"),
];

/*--------------------------------------------------------------------------------------
       END  Sign-in Verification
-----------------------------------------------------------------------------------------*/
