const { body, query, check } = require("express-validator");

/*----------------------------------------------------------------------------------
       START Category Validation
-----------------------------------------------------------------------------------------*/

exports.addCategory = [
  body("category")
    .exists()
    .withMessage("Category  is required")
    .isLength({ min: 1 })
    .withMessage("Category can't be empty"),
];

/*--------------------------------------------------------------------------------------
       END  Category Verification
-----------------------------------------------------------------------------------------*/

