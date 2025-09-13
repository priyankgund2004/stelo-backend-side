const express = require("express");
const multer = require("multer");
const router = express.Router();
const queryController = require("../../../controller/user/query/query.controller");
const awaitHandler = require("../../../middleware/awaitHandler.middleware");
const auth = require("../../../middleware/auth.middleware");
// const orderValidator = require("../../../middleware/validator/user/order.validate");

const storageQueryImg = multer.diskStorage({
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

const uploadQueryImg = multer({ storage: storageQueryImg });

router.post("/create-query", auth(), awaitHandler(queryController.CreateQuery));

router.get(
  "/get-replied-query",
  auth(),
  awaitHandler(queryController.GetRepliedQuery)
);

router.get(
  "/get-not-replied-query",
  auth(),
  awaitHandler(queryController.GetNonRepliedQuery)
);

router.post(
  "/upload-query-image",
  auth(),
  uploadQueryImg.single("queryImg"),
  awaitHandler(queryController.UploadImageForQuery)
);

router.get(
  "/delete-query",
  auth(),
  awaitHandler(queryController.DeleteQuery)
);
module.exports = router;
