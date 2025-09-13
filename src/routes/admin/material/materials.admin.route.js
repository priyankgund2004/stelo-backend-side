const express = require("express");
const multer = require("multer");
const router = express.Router();
const materialController = require("../../../controller/admin/material/materials.admin.controller");
const awaitHandler = require("../../../middleware/awaitHandler.middleware");
const adminAuth = require("../../../middleware/adminAuth.middleware");
const materialValidator = require("../../../middleware/validator/admin/material.validate");

const storageMaterialDoc = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, "public/materialDocument"); // Define the directory where files will be stored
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

const uploadMaterialDoc = multer({ storage: storageMaterialDoc });
    

router.post(
  "/add-material",
  adminAuth(),
  materialValidator.addMaterial,
  awaitHandler(materialController.AddMaterial)
);

router.post(
  "/edit-material",
  adminAuth(),
  uploadMaterialDoc.single("materialDoc"),
  //chatValidator.orderCreate,
  awaitHandler(materialController.UpdateMaterial)
);

router.post(
  "/sort-material",
  adminAuth(),
  awaitHandler(materialController.SortMaterials)
);

router.get(
  "/get-materials",
  adminAuth(),
  awaitHandler(materialController.GetMaterial)
);

router.get(
  "/delete-materials",
  adminAuth(),
  awaitHandler(materialController.DeleteMaterial)
);

module.exports = router;

/* 

username 
user contact
orderId
ordername
view items 



-------
orders
-------
orderId
ordername
userId


------
items
------


*/
