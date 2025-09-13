const jwt = require("jsonwebtoken");
const moment = require("moment-timezone");
// const moment = require("moment");
const fs = require("fs");
const axios = require("axios");
const db = require("../../../models");
const path = require("path");
const dotenv = require("dotenv");
const { validationResult, body } = require("express-validator");
const commonUtils = require("../../../utils/common.utils");
const httpException = require("../../../utils/httpExeption.utils");
const orderCounter = require("../../../utils/generateOrderNumber.utils");
const { log } = require("console");
dotenv.config();

class queryController {
  GetRetailQuery = async (req, res, next) => {
    try {
      // Fetch all orders
      const queries = await db.queryOrder.find({ isRetail: true }).populate([
        {
          path: "userId",
          select: ["firstName", "lastName", "mobile", "email", "companyName"],
        },
      ]);

      var queryIds = queries.map((query) => query._id);

      var queryItems = await db.queryItem
        .find({ queryId: { $in: queryIds } })
        .populate("categoryId");
      // console.log("Queries ID ",queryItems)

      // console.log("order table details", orders);
      // Prepare an array to store orders with their items
      const queryOrderwithItem = [];

      // Loop through each order and fetch the items associated with it
      for (const query of queries) {
        var isoDate = query.createdAt;

        // Extract date and time
        const date = moment(isoDate).tz("Asia/Kolkata").format("DD/MM/YYYY");
        const time = moment(isoDate).tz("Asia/Kolkata").format("hh:mm:ss A");

        // console.log("Date ........", date);
        // console.log("Time ........", time);

        if (query.queryType === 1) {
          var orderItems = queryItems.filter(
            (item) => item.queryId.toString() == query._id.toString()
          );

          const itemsWithWeight = await Promise.all(
            orderItems.map(async (item) => {
              const weight = await this.calculateWeight(item);
              console.log("Weight:", weight + "kg");
              return {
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
                quantityUnit: item.quantityUnit,
                weight: weight,
                weightUnit: "kg",
              };
            })
          );

          // Push the structured response to queryOrderwithItem
          queryOrderwithItem.push({
            _id: query._id,
            userId: query.userId,
            notes: query.note,
            reply: query.reply,
            queryNumber: query.queryNumber,
            isReplied: query.isReplied,
            queryType: query.queryType,
            isRetail: query.isRetail,
            isconvertedToOrder: query.isconvertedToOrder,
            date: date,
            time: time,
            items: itemsWithWeight,
          });

          console.log("queryOrderwithItem", queryOrderwithItem);

          // console.log("orderItems", orderItems);
          // Create a structured response for the order with its items
          // queryOrderwithItem.push({
          //   _id: query._id,
          //   notes: query.note,
          //   reply: query.reply,
          //   isReplied: query.isReplied,
          //   queryType: query.queryType,
          //   isRetail: query.isRetail,
          //   userId: query.userId,
          //   date: date,
          //   time: time,
          //   items: orderItems.map( async(item) => {
          //     var weight = await this.calculateWeight(item);
          //     console.log("Weight ", weight + "kg");
          //     return {
          //       categoryId: item.categoryId.category,
          //       material: item.material,
          //       outerDiameter: item.outerDiameter,
          //       outerDiameterUnit: item.outerDiameterUnit,
          //       innerDiameter: item.innerDiameter,
          //       innerDiameterUnit: item.innerDiameterUnit,
          //       length: item.length,
          //       lengthUnit: item.lengthUnit,
          //       height: item.height,
          //       heightUnit: item.heightUnit,
          //       width: item.width,
          //       widthUnit: item.widthUnit,
          //       quantity: item.quantity,
          //       quantityUnit: item.quantityUnit,
          //       weight: weight,
          //       weightUnit: "kg",
          //     };
          //   }),
          // });

          // console.log("queryOrderwithItem", queryOrderwithItem.items);
        } else if (query.queryType === 2) {
          queryOrderwithItem.push({
            _id: query._id,
            queryImage: query.queryImage,
            queryType: query.queryType,
            isReplied: query.isReplied,
            reply: query.reply,
            queryNumber: query.queryNumber,
            isRetail: query.isRetail,
            isconvertedToOrder: query.isconvertedToOrder,
            notes: query.note,
            userId: query.userId,
            date: date,
            time: time,
            items: [],
          });
        } else if (query.queryType === 3) {
          queryOrderwithItem.push({
            _id: query._id,
            queryType: query.queryType,
            isReplied: query.isReplied,
            reply: query.reply,
            queryNumber: query.queryNumber,
            isRetail: query.isRetail,
            isconvertedToOrder: query.isconvertedToOrder,
            notes: query.note,
            userId: query.userId,
            date: date,
            time: time,
            items: [],
          });
        }
      }

      var datas = JSON.stringify(queryOrderwithItem);
      datas = JSON.parse(datas);
      // console.log("order final data", datas);
      // console.log("datas......",datas)
      var Alldata = datas.map((data) => ({
        queryId: data._id,
        notes: data.notes,
        reply: data.reply,
        queryNumber: data.queryNumber,
        isReplied: data.isReplied,
        isconvertedToOrder: data.isconvertedToOrder,
        isRetail: data.isRetail,
        queryType: data.queryType,
        queryImage: data.queryImage,
        userName: data.userId.firstName + " " + data.userId.lastName,
        contact: data.userId.mobile,
        email: data.userId.email,
        companyName: data.userId.companyName,
        date: data.date,
        time: data.time,
        items: data.items,
      }));

      //  var formOrder= Alldata.filter((order)=> order.queryType==1)
      // var weight = await this.calculateWeight();

      // console.log("Weight ", weight + "kg");

      var finalQuery = Alldata.reverse();

      let finalQueryData = [];
      if (req.query.queryType == 1) {
        finalQueryData = finalQuery.filter(
          (data) => data.isconvertedToOrder == false && data.isReplied == 0
        );
      } else if (req.query.queryType == 2) {
        finalQueryData = finalQuery.filter(
          (data) => data.isconvertedToOrder == false && data.isReplied == 1
        );
      } else if (req.query.queryType == 3) {
        finalQueryData = finalQuery.filter(
          (data) => data.isconvertedToOrder == true
        );
      }

      // console.log("Form Order ::= ", formOrder);

      return res.status(200).send({
        status: 1,
        statusCode: 200,
        msg: "Query details fetched successfully!",
        count: finalQueryData.length,
        data: finalQueryData,
      });
    } catch (error) {
      console.error("Error fetching  When Getting Notifications !!:", error);
      return res.status(500).send({
        status: 0,
        statusCode: 500,
        msg: "Server Error",
        error: error.message,
      });
    }
  };

  calculateWeight = async (item, materialDensity) => {
    // var item = {
    //   category: "PLATE / SHEET",
    //   material: "Aluminum",
    //   outerDiameter: null,
    //   outerDiameterUnit: "",
    //   innerDiameter: null,
    //   innerDiameterUnit: "",
    //   length: 2505,
    //   lengthUnit: "inch",
    //   height: 1255,
    //   heightUnit: "inch",
    //   width: 2255,
    //   widthUnit: "mm",
    //   quantity: 1,
    //   quantityUnit: "number",
    // };

    // console.log("Item ", item);
    console.log("Item ", item.categoryId.category);

    let volume = 0;
    let density = materialDensity;
    console.log("Density From Function :-", density + "kg/m^3");

    const quantity = item.quantity;
    const length =
      (item.length || 0) * (item.lengthUnit === "mm" ? 0.001 : 0.0254);
    const height =
      (item.height || 0) * (item.heightUnit === "mm" ? 0.001 : 0.0254);
    const width =
      (item.width || 0) * (item.widthUnit === "mm" ? 0.001 : 0.0254);
    const outerDiameter =
      (item.outerDiameter || 0) *
      (item.outerDiameterUnit === "mm" ? 0.001 : 0.0254);
    const innerDiameter =
      (item.innerDiameter || 0) *
      (item.innerDiameterUnit === "mm" ? 0.001 : 0.0254);
    console.log("category From Function :-", item);

    // if (item.categoryId.category === "ROUND") {
    //   console.log("Round Matched")
    // }else{
    //   console.log(item.categoryId.category)
    //   console.log("Round Not Matched")
    // }

    switch (item.categoryId.category) {
      case "ROUND":
        var outerRadius = outerDiameter / 2;
        volume = Math.PI * length * Math.pow(outerRadius, 2);
        // volume = 200;
        break;

      case "PLATE / SHEET":
        volume = length * height * width;
        break;

      case "RECTANGLE / SQUARE":
        volume = length * height * width;
        break;

      case "HEXAGON":
        var outerRadius = outerDiameter / 2;
        volume = length * ((3 * Math.sqrt(3)) / 2) * Math.pow(outerRadius, 2);
        break;

      case "PIPE":
        var outerRadius = outerDiameter / 2;
        var innerRadius = innerDiameter / 2;
        volume =
          Math.PI *
          length *
          (Math.pow(outerRadius, 2) - Math.pow(innerRadius, 2));
        break;

      default:
        return null;
    }
    var weight = volume * density * quantity;
    console.log("Weight From Function:-", weight + "kg");
    return weight;
  };

  GetBulkQuery = async (req, res, next) => {
    try {
      // Fetch all orders
      const queries = await db.queryOrder.find({ isRetail: false }).populate([
        {
          path: "userId",
          select: ["firstName", "lastName", "mobile", "email", "companyName"],
        },
      ]);

      var queryIds = queries.map((query) => query._id);

      var queryItems = await db.queryItem.find({ queryId: { $in: queryIds } });
      // console.log("Queries ID ",queryItems)

      // console.log("order table details", orders);
      // Prepare an array to store orders with their items
      const queryOrderwithItem = [];

      // Loop through each order and fetch the items associated with it
      for (const query of queries) {
        // console.log("queryyyyy.......", query);
        var isoDate = query.createdAt;

        // Extract date and time
        const date = moment(isoDate).format("DD/MM/YYYY");
        const time = moment(isoDate).format("hh:mm:ss A");

        if (query.queryType === 1) {
          var orderItems = queryItems.filter(
            (item) => item.queryId.toString() == query._id.toString()
          );
          // Create a structured response for the order with its items
          queryOrderwithItem.push({
            _id: query._id,
            notes: query.note,
            reply: query.reply,
            queryNumber: query.queryNumber,
            isReplied: query.isReplied,
            queryType: query.queryType,
            isRetail: query.isRetail,
            isconvertedToOrder: query.isconvertedToOrder,
            userId: query.userId,
            date: date,
            time: time,
            items: orderItems.map((item) => ({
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
        } else if (query.queryType === 2) {
          queryOrderwithItem.push({
            _id: query._id,
            queryImage: query.queryImage,
            queryType: query.queryType,
            queryNumber: query.queryNumber,
            isReplied: query.isReplied,
            isconvertedToOrder: query.isconvertedToOrder,
            reply: query.reply,
            isRetail: query.isRetail,
            notes: query.note,
            userId: query.userId,
            date: date,
            time: time,
            items: [],
          });
        } else if (query.queryType === 3) {
          queryOrderwithItem.push({
            _id: query._id,
            queryType: query.queryType,
            isReplied: query.isReplied,
            queryNumber: query.queryNumber,
            reply: query.reply,
            isRetail: query.isRetail,
            isconvertedToOrder: query.isconvertedToOrder,
            notes: query.note,
            userId: query.userId,
            date: date,
            time: time,
            items: [],
          });
        }
      }

      var datas = JSON.stringify(queryOrderwithItem);
      datas = JSON.parse(datas);
      // console.log("order final data", datas);

      var Alldata = datas.map((data) => ({
        queryId: data._id,
        notes: data.notes,
        reply: data.reply,
        queryNumber: data.queryNumber,
        isReplied: data.isReplied,
        isconvertedToOrder: data.isconvertedToOrder,
        isRetail: data.isRetail,
        queryType: data.queryType,
        queryImage: data.queryImage,
        userName: data.userId.firstName + " " + data.userId.lastName,
        contact: data.userId.mobile,
        email: data.userId.email,
        companyName: data.userId.companyName,
        date: data.date,
        time: data.time,
        items: data.items,
      }));

      var finalQuery = Alldata.reverse();

      let finalQueryData = [];
      if (req.query.queryType == 1) {
        finalQueryData = finalQuery.filter(
          (data) => data.isconvertedToOrder == false && data.isReplied == 0
        );
      } else if (req.query.queryType == 2) {
        finalQueryData = finalQuery.filter(
          (data) => data.isconvertedToOrder == false && data.isReplied == 1
        );
      } else if (req.query.queryType == 3) {
        finalQueryData = finalQuery.filter(
          (data) => data.isconvertedToOrder == true
        );
      }

      // Return the result
      return res.status(200).send({
        status: 1,
        statusCode: 200,
        msg: "Query details fetched successfully!",
        count: finalQueryData.length,
        data: finalQueryData,
      });
    } catch (error) {
      console.error("Error fetching  When Getting Notifications !!:", error);
      return res.status(500).send({
        status: 0,
        statusCode: 500,
        msg: "Server Error",
        error: error.message,
      });
    }
  };

  GetQueryOrderItems = async (req, res, next) => {
    try {
      const queryItems = await db.queryItem
        .find({
          queryId: req.query.queryId,
        })
        .populate("queryId");

      // console.log("Query Item....", queryItems);

      if (queryItems[0].queryId.queryType === 1) {
        const queryByFormOrder = await db.queryItem
          .find({ queryId: req.query.queryId })
          .populate("categoryId", "category")
          .populate("queryId");

        var data = JSON.stringify(queryByFormOrder);
        data = JSON.parse(data);
        // console.log("Query By Form Order", data);

        const itemsWithWeight = await Promise.all(
          data.map(async (item) => {
            // const material = item.material;
            const material = await db.material.findOne({
              material: item.material,
            });
            // console.log("Material:", material);

            const weight = await this.calculateWeight(
              item,
              material.materialDensity
            );
            console.log("Weight:", weight + "kg");
            const finalWeight = weight.toFixed(4);

            // console.log("Item ID:--", item);

            await db.queryItem.findByIdAndUpdate(item.id, {
              weight: finalWeight,
            });

            return {
              queryItemId: item.id,
              userId: item.userId,
              queryId: item.queryId,
              categoryId: item.categoryId,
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
              quantityUnit: item.quantityUnit,
              weight: finalWeight,
              rate: item.isRateNA ? "N/A" : item.rate,
              isRateNA: item.isRateNA,
              weightUnit: "kg",
              isHeightEdited: item.isHeightEdited,
              isInnerDiameterEdited: item.isInnerDiameterEdited,
              isOuterDiameterEdited: item.isOuterDiameterEdited,
              isLengthEdited: item.isLengthEdited,
              isWidthEdited: item.isWidthEdited,
            };
          })
        );

        // console.log("Items With Weight", itemsWithWeight);

        var Alldata = itemsWithWeight.map((item) => ({
          queryId: item.queryId.id,
          userId: item.userId,
          queryItemId: item.queryItemId,
          queryImage: item.queryId.queryImage,
          queryNumber: item.queryId.queryNumber,
          queryType: item.queryId.queryType,
          isRetail: item.queryId.isRetail,
          isconvertedToOrder: item.queryId.isconvertedToOrder,
          notes: item.queryId.note,
          category: item.categoryId.category,
          material: item.material,
          quantity: item.quantity,
          length: item.length,
          lengthUnit: item.lengthUnit,
          width: item.width,
          widthUnit: item.widthUnit,
          height: item.height,
          heightUnit: item.heightUnit,
          innerDiameter: item.innerDiameter,
          innerDiameterUnit: item.innerDiameterUnit,
          outerDiameter: item.outerDiameter,
          outerDiameterUnit: item.outerDiameterUnit,
          quantityUnit: item.quantityUnit,
          rate: item.rate,
          isRateNA: item.isRateNA,
          weight: item.weight,
          weightUnit: item.weightUnit,
          isHeightEdited: item.isHeightEdited,
          isInnerDiameterEdited: item.isInnerDiameterEdited,
          isOuterDiameterEdited: item.isOuterDiameterEdited,
          isLengthEdited: item.isLengthEdited,
          isWidthEdited: item.isWidthEdited,
        }));
      } else if (queryItems[0].queryId.queryType === 2) {
        var data = JSON.stringify(queryItems);
        data = JSON.parse(data);
        console.log(data);
        var Alldata = data.map((item) => ({
          queryId: item.queryId.id,
          queryItemId: item.id,
          userId: item.userId,
          queryImage: item.queryId.queryImage,
          queryType: item.queryId.queryType,
          queryNumber: item.queryId.queryNumber,
          isRetail: item.queryId.isRetail,
          isconvertedToOrder: item.queryId.isconvertedToOrder,
          notes: item.queryId.note,
          category: item.categoryId,
          material: item.material,
          quantity: item.quantity,
          length: item.length,
          lengthUnit: item.lengthUnit,
          width: item.width,
          widthUnit: item.widthUnit,
          height: item.height,
          heightUnit: item.heightUnit,
          innerDiameter: item.innerDiameter,
          innerDiameterUnit: item.innerDiameterUnit,
          outerDiameter: item.outerDiameter,
          outerDiameterUnit: item.outerDiameterUnit,
          quantityUnit: item.quantityUnit,
        }));
      } else if (queryItems[0].queryId.queryType === 3) {
        var data = JSON.stringify(queryItems);
        data = JSON.parse(data);
        // console.log(data)
        var Alldata = data.map((item) => ({
          queryId: item.queryId.id,
          userId: item.userId,
          queryNumber: item.queryId.queryNumber,
          queryItemId: item.id,
          queryImage: item.queryId.queryImage,
          queryType: item.queryId.queryType,
          isconvertedToOrder: item.queryId.isconvertedToOrder,
          isRetail: item.queryId.isRetail,
          category: item.categoryId,
          material: item.material,
          notes: item.queryId.note,
          quantity: item.quantity,
          length: item.length,
          lengthUnit: item.lengthUnit,
          width: item.width,
          widthUnit: item.widthUnit,
          height: item.height,
          heightUnit: item.heightUnit,
          innerDiameter: item.innerDiameter,
          innerDiameterUnit: item.innerDiameterUnit,
          outerDiameter: item.outerDiameter,
          outerDiameterUnit: item.outerDiameterUnit,
          quantityUnit: item.quantityUnit,
        }));
      }

      // console.log("Alldata ", Alldata);

      // Return the result
      return res.status(200).send({
        status: 1,
        statusCode: 200,
        msg: "Items  fetched successfully!",
        data: Alldata,
      });
    } catch (error) {
      console.error("Error fetching items details:", error);
      return res.status(500).send({
        status: 0,
        statusCode: 500,
        msg: "Server Error",
        error: error.message,
      });
    }
  };

  EditQuery = async (req, res, next) => {
    try {
      // Loop through each order and fetch the items associated with it
      var { queryId, reply } = req.body;

      // console.log("order id ....", orderId);
      // Find all items related to the current order by orderId

      const queryUpdate = await db.queryOrder.findOne({ _id: queryId });
      // console.log("items", items);

      if (queryUpdate) {
        queryUpdate.reply = reply || queryUpdate.reply;
        queryUpdate.isReplied = 1;
        queryUpdate.repliedAt = new Date();
        await queryUpdate.save();
      }
      // console.log("after order dada.....",orderData)

      // Return the result
      return res.status(200).send({
        status: 1,
        statusCode: 200,
        msg: "Query updated successfully!",
        data: queryUpdate,
      });
    } catch (error) {
      console.error("Error fetching when updating query:", error);
      return res.status(500).send({
        status: 0,
        statusCode: 500,
        msg: "Server Error",
        error: error.message,
      });
    }
  };

  EditQueryItem = async (req, res, next) => {
    try {
      // Loop through each order and fetch the items associated with it
      // var {
      //   itemId,
      //   rate,
      //   queryId,
      //   weight,
      //   outerDiameter,
      //   innerDiameter,
      //   length,
      //   height,
      //   width,
      // } = req.body;

      var { itemObj } = req.body;

      console.log("itemObj ....", itemObj);
      try {
        // const itemUpdate = await db.queryItem.findOne({ _id: itemId });
        itemObj.map(async (item) => {
          //RATE UPDATED..
          if (item.rate || item.rate == "" || item.rate == null) {
            // console.log("rate updated....", item.rate);
            const itemUpdate = await db.queryItem.findOne({ _id: item.itemId });
            // console.log("items", itemUpdate);
            if (itemUpdate) {
              itemUpdate.rate =
                item.rate == null || item.rate == "" ? null : item.rate;
              itemUpdate.weight = item.weight || itemUpdate.weight;
              await itemUpdate.save();
            }
          }

          //IF OUTERDIAMETER UPDATED
          if (item.outerDiameter) {
            console.log("Outer Diameter updated....");
            const itemUpdate = await db.queryItem.findOne({ _id: item.itemId });
            // console.log("items", itemUpdate);

            if (itemUpdate) {
              itemUpdate.outerDiameter =
                item.outerDiameter || itemUpdate.outerDiameter;

              itemUpdate.isOuterDiameterEdited = 1;

              await itemUpdate.save();

              // await db.queryOrder.findByIdAndUpdate(queryId, { isReplied: 1 });
            }
          }

          //IF INNERDIAMETER UPDATED
          if (item.innerDiameter) {
            console.log("innerDiameter updated....");
            const itemUpdate = await db.queryItem.findOne({ _id: item.itemId });
            // console.log("items", itemUpdate);

            if (itemUpdate) {
              itemUpdate.innerDiameter =
                item.innerDiameter || itemUpdate.innerDiameter;

              itemUpdate.isInnerDiameterEdited = 1;

              await itemUpdate.save();

              // await db.queryOrder.findByIdAndUpdate(queryId, { isReplied: 1 });
            }
          }

          //IF LENGTH UPDATED
          if (item.length) {
            console.log("length updated....");
            const itemUpdate = await db.queryItem.findOne({ _id: item.itemId });
            // console.log("items", itemUpdate);

            if (itemUpdate) {
              itemUpdate.length = item.length || itemUpdate.length;
              itemUpdate.isLengthEdited = 1;
              await itemUpdate.save();

              // await db.queryOrder.findByIdAndUpdate(queryId, { isReplied: 1 });
            }
          }

          //IF HEIGHT UPDATED
          if (item.height) {
            console.log("height updated....");
            const itemUpdate = await db.queryItem.findOne({ _id: item.itemId });
            // console.log("items", itemUpdate);

            if (itemUpdate) {
              itemUpdate.height = item.height || itemUpdate.height;
              itemUpdate.isHeightEdited = 1;
              await itemUpdate.save();

              // await db.queryOrder.findByIdAndUpdate(queryId, { isReplied: 1 });
            }
          }

          //IF WIDH UPDATED
          if (item.width) {
            console.log("width updated....", item.width);
            const itemUpdate = await db.queryItem.findOne({ _id: item.itemId });
            // console.log("items", itemUpdate);

            if (itemUpdate) {
              itemUpdate.width = item.width || itemUpdate.height;
              itemUpdate.isWidthEdited = 1;
              await itemUpdate.save();

              // await db.queryOrder.findByIdAndUpdate(queryId, { isReplied: 1 });
            }
          }
        });

        // var finalItem = await db.queryItem.findOne({ _id: itemId });

        return res.status(200).send({
          status: 1,
          statusCode: 200,
          msg: "Query updated successfully!",
          // data: finalItem,
        });
      } catch (error) {
        console.error(error);
      }
    } catch (error) {
      console.error("Error fetching when updating query:", error);
      return res.status(500).send({
        status: 0,
        statusCode: 500,
        msg: "Server Error",
        error: error.message,
      });
    }
  };

  EditRateNA = async (req, res, next) => {
    try {
      // Loop through each order and fetch the items associated with it
      var { queryItemId, NAtype } = req.query;

      const itemDetail = await db.queryItem.findOne({ _id: queryItemId });

      //RATE UPDATED..
      if (itemDetail) {
        await db.queryItem.findByIdAndUpdate(queryItemId, {
          isRateNA: NAtype == 1 ? true : false,
          rate: null,
        });

        return res.status(200).send({
          status: 1,
          statusCode: 200,
          msg: "Rate Update to N/A",
          data: itemDetail,
        });
      } else {
        return res.status(200).send({
          status: 1,
          statusCode: 200,
          msg: "Query Item Not Found",
        });
      }
    } catch (error) {
      console.error("Error fetching when updating query:", error);
      return res.status(500).send({
        status: 0,
        statusCode: 500,
        msg: "Server Error",
        error: error.message,
      });
    }
  };

  QueryToOrderConvert = async (req, res, next) => {
    try {
      // Loop through each order and fetch the items associated with it
      var { queryId } = req.body;
      var orderNumber = orderCounter.counter();
      // console.log("order id ....", orderId);
      // Find all items related to the current order by orderId

      const query = await db.queryItem.find({ queryId: queryId });

      if (query) {
        const queryData = await db.queryItem
          .find({ queryId: queryId })
          .populate("queryId");

        if (queryData[0].queryId.queryType == 1) {
          var queryItems = await db.queryItem
            .find({
              queryId: queryId,
              // userId: currentUser._id,
            })
            .populate("queryId")
            .populate("categoryId", "category");
          // console.log("Order namee.....", orderItems);

          const userId = queryItems[0].queryId.userId;
          const contactPerson = req.body.contactPerson;
          const addressTitle = req.body.addressTitle;
          const orderName = req.body.orderName;
          const orderType = queryItems[0].queryId.queryType;
          const isRetail = queryItems[0].queryId.isRetail;
          const isPickup = req.body.isPickup;
          const address = req.body.address;
          const notes = queryItems[0].queryId.note;

          const items = queryItems.map((data) => ({
            category_id: data.categoryId.id,
            material: data.material,
            length: data.length,
            lengthUnit: data.lengthUnit,
            width: data.width,
            widthUnit: data.widthUnit,
            outerDiameter: data.outerDiameter,
            outerDiameterUnit: data.outerDiameterUnit,
            innerDiameter: data.innerDiameter,
            innerDiameterUnit: data.innerDiameterUnit,
            height: data.height,
            heightUnit: data.heightUnit,
            quantity: data.quantity,
            quantityUnit: data.quantityUnit,
          }));

          var data = {
            order: {
              userId: userId,
              contactPerson: contactPerson,
              addressTitle: addressTitle,
              orderName: orderName,
              orderType: orderType,
              // orderImage: orderImage,
              address: address,
              isRetail: isRetail,
              isPickup: isPickup,
              notes: notes,

              items: items,
            },
          };

          var orderItems = data.order.items;

          // Create order
          var saveOrder = await db.order.create({
            userId: data.order.userId,
            isRetail: data.order.isRetail,
            isPickup: data.order.isPickup,
            orderType: data.order.orderType,
            orderName: orderName || "0",
            orderNumber: data.order.orderNumber || "",
            note: data.order.notes || "",
            address: data.order.address || "",
            addressTitle: data.order.addressTitle || "",
            contactPerson: data.order.contactPerson || "",
          });

          // // Iterate over the items
          await Promise.all(
            orderItems.map(async (item) => {
              await db.item.create({
                userId: data.order.userId,
                orderId: saveOrder._id,
                categoryId: item.category_id || null,
                material: item.material || "",
                length: item.length || "",
                height: item.height || "",
                width: item.width || "",
                outerDiameter: item.outerDiameter || "",
                innerDiameter: item.innerDiameter || "",
                heightUnit: item.heightUnit || "",
                innerDiameterUnit: item.innerDiameterUnit || "",
                outerDiameterUnit: item.outerDiameterUnit || "",
                lengthUnit: item.lengthUnit || "",
                widthUnit: item.widthUnit || "",
                quantity: item.quantity || "",
                quantityUnit: item.quantityUnit || "",
              });
            })
          );

          await db.queryOrder.findByIdAndUpdate(queryId, {
            isconvertedToOrder: true,
          });

          return res.status(200).send({
            status: 1,
            statusCode: 200,
            msg: "Query converted to order successfully!",
            data: data,
          });
        }
        if (queryData[0].queryId.queryType == 2) {
          var queryItems = await db.queryItem
            .find({
              queryId: queryId,
              // userId: currentUser._id,
            })
            .populate("queryId")
            .populate("categoryId", "category");
          // console.log("Order namee.....", orderItems);

          const userId = queryItems[0].queryId.userId;
          const orderType = queryItems[0].queryId.queryType;
          const isRetail = queryItems[0].queryId.isRetail;
          const orderImage = queryItems[0].queryId.queryImage;
          const contactPerson = req.body.contactPerson;
          const addressTitle = req.body.addressTitle;
          const orderName = req.body.orderName;
          const isPickup = req.body.isPickup;
          const address = req.body.address;
          const notes = queryItems[0].queryId.note;

          const items = [];

          var data = {
            order: {
              userId: userId,
              contactPerson: contactPerson,
              addressTitle: addressTitle,
              orderName: orderName,
              orderType: orderType,
              orderImage: orderImage,
              address: address,
              isRetail: isRetail,
              isPickup: isPickup,
              notes: notes,

              items: items,
            },
          };

          var saveOrder = await db.order.create({
            userId: data.order.userId,
            contactPerson: data.order.contactPerson || "",
            addressTitle: data.order.addressTitle || "",
            orderName: data.order.orderName || "",
            orderNumber: orderNumber,
            note: data.order.notes || "",
            address: data.order.address || "",
            isPickup: data.order.isPickup,
            isRetail: data.order.isRetail,
            orderType: data.order.orderType,
            orderImage: data.order.orderImage || "",
          });

          // Iterate over the items

          await db.item.create({
            userId: data.order.userId,
            orderId: saveOrder._id,
            categoryId: null,
          });

          await db.queryOrder.findByIdAndUpdate(queryId, {
            isconvertedToOrder: true,
          });

          return res.status(200).send({
            status: 1,
            statusCode: 200,
            msg: "Query converted to order successfully!",
            data: data,
          });
        }
        if (queryData[0].queryId.queryType == 3) {
          var queryItems = await db.queryItem
            .find({
              queryId: queryId,
              // userId: currentUser._id,
            })
            .populate("queryId")
            .populate("categoryId", "category");
          // console.log("Order namee.....", orderItems);

          const userId = queryItems[0].queryId.userId;
          const orderType = queryItems[0].queryId.queryType;
          const isRetail = queryItems[0].queryId.isRetail;
          const orderImage = queryItems[0].queryId.queryImage;
          const contactPerson = req.body.contactPerson;
          const addressTitle = req.body.addressTitle;
          const orderName = req.body.orderName;
          const isPickup = req.body.isPickup;
          const address = req.body.address;
          const notes = queryItems[0].queryId.note;

          const items = [];

          var data = {
            order: {
              userId: userId,
              contactPerson: contactPerson,
              addressTitle: addressTitle,
              orderName: orderName,
              orderType: orderType,
              orderImage: orderImage,
              address: address,
              isRetail: isRetail,
              isPickup: isPickup,
              notes: notes,

              items: items,
            },
          };

          var saveOrder = await db.order.create({
            userId: data.order.userId,
            contactPerson: data.order.contactPerson || "",
            addressTitle: data.order.addressTitle || "",
            orderName: orderName,
            note: data.order.notes || "",
            address: data.order.address || "",
            isRetail: data.order.isRetail,
            isPickup: data.order.isPickup,
            orderType: data.order.orderType,
          });
          // Iterate over the items

          await db.item.create({
            userId: data.order.userId,
            orderId: saveOrder._id,
            categoryId: null,
          });

          await db.queryOrder.findByIdAndUpdate(queryId, {
            isconvertedToOrder: true,
          });

          return res.status(200).send({
            status: 1,
            statusCode: 200,
            msg: "Query converted to order successfully!",
            data: data,
          });
        }
      } else {
        console.log("errorrrrrr");
        throw new httpException(400, "Query not found for conversion");
      }

      // console.log("after order dada.....",orderData)

      // Return the result
    } catch (error) {
      console.error("Error fetching when updating query:", error);
      return res.status(500).send({
        status: 0,
        statusCode: 500,
        msg: "Server Error",
        error: error.message,
      });
    }
  };
  SendToReplyQuery = async (req, res, next) => {
    try {
      const { queryId } = req.query;

      const queryData = await db.queryOrder.findByIdAndUpdate(queryId, {
        isReplied: 1,
        repliedAt: new Date(),
      });

      if (!queryData) {
        throw new httpException(400, "Query not found");
      }

      return res.status(200).send({
        status: 1,
        statusCode: 200,
        msg: "Converted to  replied query successfully!!",
      });
    } catch (error) {
      console.error("Error fetching when sending reply:", error);
      return res.status(500).send({
        status: 0,
        statusCode: 500,
        msg: "Server Error",
        error: error.message,
      });
    }
  };
}

module.exports = new queryController();
