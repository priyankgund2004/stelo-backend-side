const express = require("express");
const multer = require("multer");
const router = express.Router();
const loginController = require("../../../controller/user/login/login.controller");
const awaitHandler = require("../../../middleware/awaitHandler.middleware");
const auth = require("../../../middleware/auth.middleware");
const loginValidate = require("../../../middleware/validator/user/login.validate");

const storageAvtarImg = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, "public/profile"); // Define the directory where files will be stored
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

const uploadAvtar = multer({ storage: storageAvtarImg });





//SIGNIN API
router.post(
  "/sign-in",
  loginValidate.otpSend,
  awaitHandler(loginController.SignIn)
);

router.post(
  "/otp-verify",
  loginValidate.otpVerify,
  awaitHandler(loginController.OtpVerify)
);

router.get(
  "/get-profile",
  auth(),
  loginValidate.otpVerify,
  awaitHandler(loginController.GetProfile)
);

router.post(
  "/upload-avtar",
  auth(),
  uploadAvtar.single("avtar"),
  //chatValidator.orderCreate,
  awaitHandler(loginController.UploadAvtar)
);

router.get(
  "/remove-avtar",
  auth(),
  uploadAvtar.single("avtar"),
  //chatValidator.orderCreate,
  awaitHandler(loginController.RemoveAvtar)
);


router.post(
  "/user-update",
  auth(),
  loginValidate.userUpdate,
  awaitHandler(loginController.UserUpdate)
);   

router.post(
  "/gst-update",
  auth(),
  loginValidate.gstUpdate,
  awaitHandler(loginController.GstUpdate)
);

router.get(
  "/user-status",
  auth(),
  // loginValidate.gstUpdate,  
  awaitHandler(loginController.UserStatusCount)
);

module.exports = router;
