const jwt = require("jsonwebtoken");
const fs = require("fs");
const db = require("../../../models");
const path = require("path");
const dotenv = require("dotenv");
const { validationResult, body } = require("express-validator");
const commonUtils = require("../../../utils/common.utils");
const httpException = require("../../../utils/httpExeption.utils");
const { log } = require("console");
const { stringify } = require("querystring");
dotenv.config();

class dashboardController {
  AddMaterial = async (req, res, next) => {
    try {
      var errors = validationResult(req);
      if (!errors.isEmpty()) {
        errors = commonUtils.mergeErrors(errors.errors);
        throw new httpException(400, "Validation Failed", {
          errors: errors,
        });
      } else {
        var material = req.body.material;
        var density = req.body.density;

        var lastAddedMaterial = await db.material
          .findOne()
          .sort({ sortKey: -1 });

        // console.log("last add material", lastAddedMaterial);

        var nextSortKey = lastAddedMaterial ? lastAddedMaterial.sortKey + 1 : 0;
        // console.log("next sort key", nextSortKey);

        var exsistMaterial = await db.material.findOne({
          material: material,
        });

        if (exsistMaterial) {
          return res.status(409).send({
            status: 0,
            statusCode: 409,
            msg: "This Material Already Exist!!",
          });
        }

        var data = await db.material.create({
          material: material,
          materialDensity: density,
          sortKey: nextSortKey,
        });

        return res.status(201).send({
          status: 1,
          statusCode: 201,
          msg: "Material Added Successfully!",
          data: data,
        });
      }
    } catch (error) {
      console.error("Error fetching  When Material Add!!:", error);
      return res.status(500).send({
        status: 0,
        statusCode: 500,
        msg: "Server Error",
        error: error.message,
      });
    }
  };

  UpdateMaterial = async (req, res, next) => {
    var matDoc = "";
    if (
      req.file !== undefined &&
      req.file.filename !== undefined &&
      req.file.filename != ""
    ) {
      matDoc = req.file.filename;
    }

    // var data = {
    //   matId:req.body.matId,
    //   Doc: matDoc,
    //   material: material,
    // };

    var materialData = await db.material.findOne({
      _id: req.body.matId,
      // _id: '6736e5c3f1e5986e39dd9203',
    });
    // res.send(data);
    // console.log(" material data.....", data);
    // console.log(" material data.....", materialData);

    if (materialData) {
      materialData.material = req.body.material
        ? req.body.material
        : materialData.material;

      materialData.materialDensity = req.body.materialDensity
        ? req.body.materialDensity
        : materialData.materialDensity;

      materialData.materialDoc = matDoc || materialData.matmaterialDocerial;

      await materialData.save();
    }
    
    return res.status(201).send({
      status: 1,
      statusCode: 201,
      msg: "Material Added Successfully!",
      data: materialData,
    });
  };  

  GetMaterial = async (req, res, next) => {
    try {
      var data = await db.material.find().sort({ sortKey: 1 });

      return res.status(200).send({
        status: 1,
        statusCode: 200,
        msg: "Material Fetched Successfully!",
        data: data,
      });
    } catch (error) {
      console.error("Error fetching  When Material Add!!:", error);
      return res.status(500).send({
        status: 0,
        statusCode: 500,
        msg: "Server Error",
        error: error.message,
      });
    }
  };

  SortMaterials = async (req, res, next) => {
    try {
      const updatedMaterials = req.body; // Array of materials with updated positions

      // Loop through each material and update its position in the database
      for (const material of updatedMaterials) {
        await db.material.updateOne(
          { _id: material.id },
          { $set: { sortKey: material.sortKey } }
        );
      }

      return res.status(200).send({
        status: 1,
        statusCode: 200,
        msg: "Material order updated successfully!",
      });
    } catch (error) {
      console.error("Error updating material positions:", error);
      return res.status(500).send({
        status: 0,
        statusCode: 500,
        msg: "Server Error",
        error: error.message,
      });
    }
  };
  
  DeleteMaterial = async (req, res, next) => {
    try {
      var materialId = req.query.materialId;
      var materialDetails = await db.material.deleteOne({
        _id: materialId,
      });

      if (materialDetails.deletedCount === 0) {
        return res.status(400).send({
          type: "error",
          status: 0,
          statusCode: 400,
          msg: "Material not found for deletion.",
        });
      } else {
        res.status(200).send({
          type: "success",
          status: 1,
          statusCode: 200,
          msg: "Material Deleted Successfully.",
        });
      }
    } catch (error) {
      console.error("Error fetching  When Material Delete!!:", error);
      return res.status(500).send({
        status: 0,
        statusCode: 500,
        msg: "Server Error",
        error: error.message,
      });
    }
  };
}

module.exports = new dashboardController();

// var orderItems = await db.item
// .find({ orderId: id })
// .populate("orderId")
// .populate("categoryId", "category");

// if (!orderItems || orderItems.length === 0) {
// return res.status(400).send({
//   status: 0,
//   statusCode: 400,
//   msg: "No Items Found For This Order",
// });
// }

// const orderName = orderItems[0].orderId.orderName;
// const notes = orderItems[0].orderId.note;

// const items = orderItems.map((data) => ({
// categoryName: data.categoryId.category,
// length: data.length,
// width: data.width,
// outerDiameter: data.outerDiameter,
// innerDiameter: data.innerDiameter,
// height: data.height,
// quantity: data.quantity,
// }));

// var data = {
// order: {
//   name: orderName,
//   notes: notes,
//   items: items,
// },
// };

// return res.status(200).send({
// status: 1,
// statusCode: 200,
// msg: "Order Details Fetched Successfully!!",
// data: data,
// });

/* 

orderId
orderName
note
item all

we phone 

*/
