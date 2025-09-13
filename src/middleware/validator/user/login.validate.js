const { body, query, check } = require("express-validator");

/*----------------------------------------------------------------------------------
       START Sign-in Validation
-----------------------------------------------------------------------------------------*/

exports.otpSend = [
  body("emailOrPhone")
    .exists()
    .withMessage("Email or Phone Number  is required")
    .isLength({ min: 1 })
    .withMessage("Email or Phone Number can't be empty"),
];

/*--------------------------------------------------------------------------------------
       END  Sign-in Verification
-----------------------------------------------------------------------------------------*/

/*---------------------------------------------------------------------------------------
       START Otp Validation
-----------------------------------------------------------------------------------------*/

exports.otpVerify = [
  body("otp")
    .exists()
    .withMessage("OTP  is required")
    .isLength({ min: 1 })
    .withMessage("OTP can't be empty"),
];

/*--------------------------------------------------------------------------------------------
            END  Otp Verification
---------------------------------------------------------------------------------------------*/

/*----------------------------------------------------------------------------------------
       START User-update Validation
-----------------------------------------------------------------------------------------*/

exports.userUpdate = [
  body("firstName")
    .exists()
    .withMessage("First Name  is required")
    .isLength({ min: 1 })
    .withMessage("First Name can't be empty"),

  body("lastName")
    .exists()
    .withMessage("Last Name  is required")
    .isLength({ min: 1 })
    .withMessage("Last Name can't be empty"),
];

/*----------------------------------------------------------------------------------
                 END User-update  Verification
-----------------------------------------------------------------------------------*/
/*----------------------------------------------------------------------------------------
       START User-update Validation
-----------------------------------------------------------------------------------------*/

exports.gstUpdate = [
  body("gst")
    .exists()
    .withMessage("GST Number  is required")
    .isLength({ min: 1 })
    .withMessage("GST Number can't be empty"),

  body("companyName")
    .exists()
    .withMessage("Company Name  is required")
    .isLength({ min: 1 })
    .withMessage("Company Name can't be empty"),
];

/*----------------------------------------------------------------------------------
                 END User-update  Verification
-----------------------------------------------------------------------------------*/
