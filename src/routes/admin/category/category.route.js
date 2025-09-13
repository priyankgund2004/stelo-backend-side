const express = require("express");
const multer = require("multer");
const router = express.Router();
const categoryController = require("../../../controller/admin/category/category.admin.controller.js");
const awaitHandler = require("../../../middleware/awaitHandler.middleware");
const adminAuth = require("../../../middleware/adminAuth.middleware");
const categoryValidate = require("../../../middleware/validator/admin/category.validate");

//SIGNIN API
router.post(
  "/add-category",
  adminAuth(),
  categoryValidate.addCategory,
  awaitHandler(categoryController.AddCategory)
);

router.get(
  "/get-categories",
  //   adminAuth(),
  awaitHandler(categoryController.GetCategory)
);

router.get(
  "/get-categoriesById",
    // adminAuth(),
  awaitHandler(categoryController.GetCategoryById)
);

router.post(
  "/update-category",
  adminAuth(),
  awaitHandler(categoryController.UpdateCategory)
);

router.get(
  "/delete-category",
  adminAuth(),
  awaitHandler(categoryController.DeleteCategory)
);

module.exports = router;
