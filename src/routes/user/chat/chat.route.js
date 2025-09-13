const express = require("express");
const multer = require("multer");
const router = express.Router();
const chatController = require("../../../controller/user/chat/chat.controller");
const awaitHandler = require("../../../middleware/awaitHandler.middleware");
const auth = require("../../../middleware/auth.middleware");
const chatValidator = require("../../../middleware/validator/user/chat.validate");

const storageQueryImg = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, "public/QueryImage"); // Define the directory where files will be stored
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

//SIGNIN API
router.post(
  "/create",
  // auth(),
  // chatValidator.channelCreate,
  awaitHandler(chatController.CreateChannel)
);

router.post("/add-message", awaitHandler(chatController.AddMessage));

router.get("/get-message", awaitHandler(chatController.GetMessage));

router.get("/chat-history", awaitHandler(chatController.getChatHistory));

router.post(
  "/query-img-upload",
  // chatValidator.channelCreate,
  uploadQueryImg.single("queryImg"),
  awaitHandler(chatController.QueryImgUpload)
);

module.exports = router;
