const jwt = require("jsonwebtoken");
const fs = require("fs");
const db = require("../../../models");
const path = require("path");
const dotenv = require("dotenv");
const { validationResult, body } = require("express-validator");
const commonUtils = require("../../../utils/common.utils");
const httpException = require("../../../utils/httpExeption.utils");
const { log } = require("console");
dotenv.config();

class categoryController {
  AddCategory = async (req, res, next) => {
    var errors = validationResult(req);
    if (!errors.isEmpty()) {
      errors = commonUtils.mergeErrors(errors.errors);
      throw new httpException(400, "Validation Failed", {
        errors: errors,
      });
    } else {
      var { category, outerDiameter, innerDiameter, length, heightAndWidth ,forRetail} =
        req.body;

      var lastAddedCategory = await db.category.findOne().sort({ catSort: -1 });

      // console.log("last add category", lastAddedCategory);

      var nextSortKey = lastAddedCategory ? lastAddedCategory.catSort + 1 : 0;
      // console.log("next sort key", nextSortKey);

      // var exsistCategory = await db.category.findOne({
      //   category: { $regex: new RegExp(`^${category}$`, "i") },
      // });

      // if (exsistCategory) {
      //   return res.status(409).send({
      //     status: 0,
      //     statusCode: 409,
      //     msg: "This Category Already Exist!!",
      //   });
      // }

      var categoryData = await db.category.create({
        category: category,
        innerDiameter: innerDiameter,
        outerDiameter: outerDiameter,
        length: length,
        heightAndWidth: heightAndWidth,
        forRetail: forRetail,
        catSort: nextSortKey,
      });

      if (categoryData) {
        var data = JSON.stringify(categoryData);
        data = JSON.parse(data);

        res.status(201).send({
          status: 1,
          statusCode: 201,
          msg: "Category Added Successfully!!",
          data: data,
        });
      } else {
        res.status(400).send({
          status: 0,
          statusCode: 400,
          msg: "Category Not Found!!",
          data: categoryData,
        });
      }
    }
  };

  GetCategory = async (req, res, next) => {
    var errors = validationResult(req);
    if (!errors.isEmpty()) {
      errors = commonUtils.mergeErrors(errors.errors);
      throw new httpException(400, "Validation failed", {
        errors: errors,
      });
    } else {
      var category = await db.category.find().sort({ catSort: 1 });

      if (category) {
        var data = JSON.stringify(category);
        data = JSON.parse(data);
        console.log("category...", data);
        var data = data.map((cat) => ({
          id: cat.id,
          category: cat.category,
          outerDiameter: cat.outerDiameter,
          innerDiameter: cat.innerDiameter,
          length: cat.length,
          heightAndWidth: cat.heightAndWidth,
          forRetail: cat.forRetail,
        }));

        res.status(200).send({
          status: 1,
          statusCode: 200,
          msg: "Categories Fetched Successfully!!",
          data: data,
        });
      } else {  
        res.status(400).send({
          status: 0,
          statusCode: 400,
          msg: "Category Not Found",
        });
      }
    }
  };

  GetCategoryById = async (req, res, next) => {
    var errors = validationResult(req);
    if (!errors.isEmpty()) {
      errors = commonUtils.mergeErrors(errors.errors);
      throw new httpException(400, "Validation failed", {
        errors: errors,
      });
    } else {
      var categoryId = req.query.catId;
      var category = await db.category.findOne({
        _id: categoryId,
      });

      if (category) {
        var data = JSON.stringify(category);
        data = JSON.parse(data);

        var catData = {
          id: data.id,
          category: data.category,
          outerDiameter: data.outerDiameter,
          innerDiameter: data.innerDiameter,
          length: data.length,
          heightAndWidth: data.heightAndWidth,
        };

        res.status(200).send({
          status: 1,
          statusCode: 200,
          msg: "Category Fetched Successfully!!!",
          data: catData,
        });
      } else {
        res.status(400).send({
          status: 0,
          statusCode: 400,
          msg: "Category Not Found !!!",
        });
      }
    }
  };

  UpdateCategory = async (req, res, next) => {
    var errors = validationResult(req);
    if (!errors.isEmpty()) {
      errors = commonUtils.mergeErrors(errors.errors);
      throw new httpException(400, "Validation failed", {
        errors: errors,
      });
    } else {
      var categoryId = req.body.categoryId;
      // console.log("outerDiameter ", req.body.outerDiameter);
      // console.log("innerDiameter ", req.body.innerDiameter);
      var category = await db.category.findOne({
        _id: categoryId,
      });

      if (category) {
        category.category = req.body.category || category.category;

        if (typeof req.body.outerDiameter !== "undefined") {
          category.outerDiameter = req.body.outerDiameter;
        }
        if (typeof req.body.innerDiameter !== "undefined") {
          category.innerDiameter = req.body.innerDiameter;
        }
        if (typeof req.body.length !== "undefined") {
          category.length = req.body.length;
        }
        if (typeof req.body.heightAndWidth !== "undefined") {
          category.heightAndWidth = req.body.heightAndWidth;
        }

        await category.save();

        var data = JSON.stringify(category);
        data = JSON.parse(data);

        var allData = {
          id: data.id,
          category: data.category,
          outerDiameter: data.outerDiameter,
          innerDiameter: data.innerDiameter,
          length: data.length,
          heightAndWidth: data.heightAndWidth,
        };

        res.status(200).send({
          status: 1,
          statusCode: 200,
          msg: "Category Updated Successfully!!",
          data: allData,
        });
      } else {
        res.status(400).send({
          status: 0,
          statusCode: 400,
          msg: "Category Not Found",
        });
      }
    }
  };

  DeleteCategory = async (req, res, next) => {
    var catId = req.query.catId;
    var categoryDetails = await db.category.deleteOne({
      _id: catId,
    });

    if (categoryDetails.deletedCount === 0) {
      return res.status(400).send({
        type: "error",
        status: 0,
        statusCode: 400,
        msg: "Category not found for deletion.",
      });
    } else {
      res.status(200).send({
        type: "success",
        status: 1,
        statusCode: 200,
        msg: "Category deleted successfully.",
      });
    }
  };
}

module.exports = new categoryController();

/* 

    user login :- otp sent , token generate & set in header , user update using token 
    admin login:- otp sent , token generate & set in header , 

*/
