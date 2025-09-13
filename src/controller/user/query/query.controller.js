const jwt = require("jsonwebtoken");
const fs = require("fs");
const axios = require("axios");
const db = require("../../../models");
const path = require("path");
const dotenv = require("dotenv");
const { validationResult, body } = require("express-validator");
const commonUtils = require("../../../utils/common.utils");
const httpException = require("../../../utils/httpExeption.utils");
const generateOrderNumber = require("../../../utils/generateOrderNumber.utils");
const { log } = require("console");
dotenv.config();

class queryController {
  //Get Notification By UserId
  CreateQuery = async (req, res, next) => {
    try {
      var currentUser = req.currentUser;
      const queryNumber = await generateOrderNumber.queryCounter();
      // Get the 'order' data from the query params

      try {
        var data = req.body.order;
        // console.log("queryType......", data.queryType);
      } catch (error) {
        return res.status(400).send({
          status: 0,
          statusCode: 400,
          msg: "Invalid JSON format. Please provide a valid JSON object.",
          error: error.message,
        });
      }

      if (!data) {
        return res.status(400).send({
          status: 0,
          statusCode: 400,
          msg: "No queries provided. Please pass a valid JSON object.",
        });
      }
      // queryType 1 for form order , 2 for image order , 3 for note order
      if (data.queryType === 1) {
        var items = data.items;
        // Check if 'order_name' or 'items' are missing
        if (!Array.isArray(items) || items.length === 0) {
          return res.status(400).send({
            status: 0,
            statusCode: 400,
            msg: "Order name or notes or items are missing in the request data.",
          });
        }
        // console.log(data.isRetail)
        // Create order
        var saveQuery = await db.queryOrder.create({
          userId: currentUser._id,
          note: data.notes,
          queryNumber: queryNumber,
          isRetail: data.isRetail,
          queryType: data.queryType,
        });

        // console.log("Save Query..", saveQuery);
        // Iterate over the items
        await Promise.all(
          items.map(async (item) => {
            await db.queryItem.create({
              userId: currentUser._id,
              queryId: saveQuery._id,
              categoryId: item.category_id || null,
              material: item.material || "",
              length: item.length || "",
              height: item.height || "",
              width: item.width || "",
              heightUnit: item.heightUnit || "",
              innerDiameterUnit: item.innerDiameterUnit || "",
              outerDiameterUnit: item.outerDiameterUnit || "",
              lengthUnit: item.lengthUnit || "",
              widthUnit: item.widthUnit || "",
              outerDiameter: item.outerDiameter || "",
              innerDiameter: item.innerDiameter || "",
              quantity: item.quantity || "",
              quantityUnit: item.quantityUnit || "",
            });
          })
        );

        var query = {
          queryId: saveQuery._id,
        };
      } else if (data.queryType === 2) {
        var saveQuery = await db.queryOrder.create({
          userId: currentUser._id,
          note: data.notes || "",
          queryNumber: queryNumber,
          isRetail: data.isRetail,
          queryType: data.queryType,
          queryImage: data.queryImage || "",
        });

        // Iterate over the items

        await db.queryItem.create({
          userId: currentUser._id,
          queryId: saveQuery._id,
          categoryId: null,
        });

        var query = {
          queryId: saveQuery._id,
        };
      } else if (data.queryType === 3) {
        var saveQuery = await db.queryOrder.create({
          userId: currentUser._id,
          note: data.notes || "",
          queryNumber: queryNumber,
          isRetail: data.isRetail,
          queryType: data.queryType,
        });

        // Iterate over the items

        await db.queryItem.create({
          userId: currentUser._id,
          queryId: saveQuery._id,
          categoryId: null,
        });

        var query = {
          queryId: saveQuery._id,
        };
      }

      return res.status(201).send({
        status: 1,
        statusCode: 201,
        msg: "Query created successfully!",
        data: query,
      });
    } catch (error) {
      console.error("Error fetching  When Creating Query!!:", error);
      return res.status(500).send({
        status: 0,
        statusCode: 500,
        msg: "Server Error",
        error: error.message,
      });
    }
  };

  GetRepliedQuery = async (req, res, next) => {
    try {
      var currentUser = req.currentUser;
      console.log("Current User:- ", currentUser);

      const queries = await db.queryOrder.find({
        isReplied: 1,
        userId: currentUser._id,
      });

      console.log("Query:- ", queries);
      const queriesWithItems = [];

      for (const query of queries) {
        // Find all items related to the current order by orderId

        if (query.queryType === 2) {
          queriesWithItems.push({
            _id: query._id,
            userId: query.userId,
            notes: query.note,
            queryNumber: query.queryNumber,
            reply: query.reply,
            queryImage: query.queryImage,
            queryType: query.queryType,
            isReplied: query.isReplied,
            isconvertedToOrder: query.isconvertedToOrder,
            isRetail: query.isRetail,
            repliedAt: query.repliedAt,
            items: [],
          });
        } else if (query.queryType === 1) {
          const queryItems = await db.queryItem
            .find({ queryId: query._id })
            .populate("categoryId");

          // console.log("query check", queryItems);

          // Create a structured response for the order with its items
          queriesWithItems.push({
            _id: query._id,
            userId: query.userId,
            notes: query.note,
            queryNumber: query.queryNumber,
            reply: query.reply,
            isReplied: query.isReplied,
            isconvertedToOrder: query.isconvertedToOrder,
            queryType: query.queryType,
            isRetail: query.isRetail,
            repliedAt: query.repliedAt,
            items: queryItems.map((item) => ({
              categoryId: item.categoryId.category,
              material: item.material,
              outerDiameter: item.outerDiameter,
              outerDiameterUnit: item.outerDiameterUnit,
              innerDiameter: item.innerDiameter,
              innerDiameterUnit: item.innerDiameterUnit,
              length: item.length,
              lengthUnit: item.lengthUnit,
              height: item.height,
              heightUnit: item.heightUnit,
              width: item.width,
              widthUnit: item.widthUnit || "",
              quantity: item.quantity,
              quantityUnit: item.quantityUnit || "",
              rate: !item.isRateNA ? item.rate : "N/A",
              weight: item.weight,
              isHeightEdited: item.isHeightEdited,
              isInnerDiameterEdited: item.isInnerDiameterEdited,
              isLengthEdited: item.isLengthEdited,
              isOuterDiameterEdited: item.isOuterDiameterEdited,
              isWidthEdited: item.isWidthEdited,
            })),
          });
        } else if (query.queryType === 3) {
          queriesWithItems.push({
            _id: query._id,
            userId: query.userId,
            notes: query.note,
            queryNumber: query.queryNumber,
            reply: query.reply,
            queryType: query.queryType,
            isReplied: query.isReplied,
            isconvertedToOrder: query.isconvertedToOrder,
            isRetail: query.isRetail,
            repliedAt: query.repliedAt,
            items: [],
          });
        }
      }

      // console.log("Replied Queries....", queries);
      var datas = JSON.stringify(queriesWithItems);
      datas = JSON.parse(datas);

      var Alldata = datas.map((data) => ({
        queryId: data._id,
        userId: data.userId,
        queryNumber: data.queryNumber,
        reply: data.reply,
        isReplied: data.isReplied,
        queryType: data.queryType,
        queryImage: data.queryImage,
        isRetail: data.isRetail,
        isconvertedToOrder: data.isconvertedToOrder,
        notes: data.notes,
        repliedAt: data.repliedAt,
        items: data.items,
      }));

      var finalData = Alldata.reverse();

      var countDoc = Alldata.length;
      // console.log("queriesWithItems Queries....", Alldata);

      return res.status(200).send({
        status: 1,
        statusCode: 200,
        count: countDoc,
        msg: "Query fetched successfully!",
        data: finalData,
      });
    } catch (error) {
      console.error("Error fetching  When Creating Query!!:", error);
      return res.status(500).send({
        status: 0,
        statusCode: 500,
        msg: "Server Error",
        error: error.message,
      });
    }
  };

  GetNonRepliedQuery = async (req, res, next) => {
    try {
      var currentUser = req.currentUser;

      const queries = await db.queryOrder.find({
        isReplied: 0,
        userId: currentUser._id,
      });

      const queriesWithItems = [];

      for (const query of queries) {
        // Find all items related to the current order by orderId

        if (query.queryType === 2) {
          queriesWithItems.push({
            _id: query._id,
            userId: query.userId,
            notes: query.note,
            queryNumber: query.queryNumber,
            reply: query.reply,
            queryImage: query.queryImage,
            queryType: query.queryType,
            isReplied: query.isReplied,
            isconvertedToOrder: query.isconvertedToOrder,
            isRetail: query.isRetail,
            createdAt: query.createdAt,
            items: [],
          });
        } else if (query.queryType === 1) {
          const queryItems = await db.queryItem
            .find({ queryId: query._id })
            .populate("categoryId");

          console.log("query check", queryItems);

          // Create a structured response for the order with its items
          queriesWithItems.push({
            _id: query._id,
            userId: query.userId,
            notes: query.note,
            queryNumber: query.queryNumber,
            reply: query.reply,
            isReplied: query.isReplied,
            queryType: query.queryType,
            isRetail: query.isRetail,
            isconvertedToOrder: query.isconvertedToOrder,
            createdAt: query.createdAt,
            items: queryItems.map((item) => ({
              categoryId: item.categoryId.category,
              material: item.material,
              outerDiameter: item.outerDiameter,
              outerDiameterUnit: item.outerDiameterUnit,
              innerDiameter: item.innerDiameter,
              innerDiameterUnit: item.innerDiameterUnit,
              length: item.length,
              lengthUnit: item.lengthUnit,
              height: item.height,
              heightUnit: item.heightUnit,
              width: item.width,
              widthUnit: item.widthUnit,
              quantity: item.quantity,
              quantityUnit: item.quantityUnit || "",
            })),
          });
        } else if (query.queryType === 3) {
          queriesWithItems.push({
            _id: query._id,
            userId: query.userId,
            notes: query.note,
            queryNumber: query.queryNumber,
            reply: query.reply,
            queryType: query.queryType,
            isReplied: query.isReplied,
            isconvertedToOrder: query.isconvertedToOrder,
            isRetail: query.isRetail,
            createdAt: query.createdAt,
            items: [],
          });
        }
      }

      // console.log("Replied Queries....", queries);
      var datas = JSON.stringify(queriesWithItems);
      datas = JSON.parse(datas);

      var Alldata = datas.map((data) => ({
        queryId: data._id,
        userId: data.userId,
        queryNumber: data.queryNumber,
        reply: data.reply,
        isReplied: data.isReplied,
        queryType: data.queryType,
        queryImage: data.queryImage,
        isRetail: data.isRetail,
        isconvertedToOrder: data.isconvertedToOrder,
        notes: data.notes,
        createdAt: data.createdAt,

        items: data.items,
      }));

      var finalData = Alldata.reverse();

      var countDoc = Alldata.length;
      // console.log("queriesWithItems Queries....", Alldata);

      return res.status(200).send({
        status: 1,
        statusCode: 200,
        count: countDoc,
        msg: "Query fetched successfully!",
        data: finalData,
      });
    } catch (error) {
      console.error("Error fetching  When Creating Query!!:", error);
      return res.status(500).send({
        status: 0,
        statusCode: 500,
        msg: "Server Error",
        error: error.message,
      });
    }
  };

  UploadImageForQuery = (req, res, next) => {
    if (!req.file) {
      return res.status(400).send({ message: "No file uploaded." });
    }
    // res.send({ imageName: req.file.filename });
    return res.status(201).send({
      status: 1,
      statusCode: 201,
      msg: "Image Uploaded successfully!",
      data: { imageName: req.file.filename },
    });
  };

  DeleteQuery = async (req, res, next) => {
    var queryId = req.query.queryId;
    var queryDetails = await db.queryOrder.deleteOne({
      _id: queryId,
    });

    console.log(queryDetails);
    if (queryDetails.deletedCount === 0) {
      return res.status(400).send({
        type: "error",
        status: 0,
        statusCode: 400,
        msg: "Query not found for deletion.",
      });
    } else {
      await db.queryItem.deleteMany({ queryId: queryId });
      res.status(200).send({
        type: "success",
        status: 1,
        statusCode: 200,
        msg: "Query deleted successfully.",
      });
    }
  };
}

module.exports = new queryController();

// isReplied:0 , queryType:1
