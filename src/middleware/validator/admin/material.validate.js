const { body, query, check } = require("express-validator");

/*----------------------------------------------------------------------------------
       START Category Validation
-----------------------------------------------------------------------------------------*/

exports.addMaterial = [
  body("material")
    .exists()
    .withMessage("Material  is required")
    .isLength({ min: 1 })
    .withMessage("Material can't be empty"),
];

/*--------------------------------------------------------------------------------------
       END  Category Verification
-----------------------------------------------------------------------------------------*/

