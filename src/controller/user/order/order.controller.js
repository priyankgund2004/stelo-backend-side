const jwt = require("jsonwebtoken");
const fs = require("fs");
const db = require("../../../models");
const path = require("path");
const dotenv = require("dotenv");
const { validationResult, body } = require("express-validator");
const commonUtils = require("../../../utils/common.utils");
const httpException = require("../../../utils/httpExeption.utils");
const generateOrderNumber = require("../../../utils/generateOrderNumber.utils");
const { log, count } = require("console");
dotenv.config();

class dashboardController {
  CreateOrder = async (req, res, next) => {
    try {
      var orderNumber = await generateOrderNumber.counter();
      var currentUser = req.currentUser;
      console.log("Current User ID:", currentUser);
      // Get the 'order' data from the query params
      if (currentUser.isGstVerified === -1) {
        return res.status(400).send({
          status: 0,
          statusCode: 400,
          msg: "Your GST verification is in progress. Please wait until it is approved.",
        });
      } else if (currentUser.isGstVerified === 0) {
        return res.status(400).send({
          status: 0,
          statusCode: 400,
          msg: "Your GST number was disapproved.",
        });
      } else {
        try {
          var data = req.body.order;
          // console.log(data);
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
            msg: "No order data provided. Please pass a valid JSON object.",
          });
        }
        // orderType 1 for form order , 2 for image order , 3 for note order
        if (data.orderType === 2) {
          var saveOrder = await db.order.create({
            userId: currentUser._id,
            contactPerson: data.contactPerson || "",
            addressTitle: data.addressTitle || "",
            orderName: data.name || "",
            orderNumber: orderNumber,
            note: data.notes || "",
            address: data.address || "",
            isPickup: data.isPickup,
            isRetail: data.isRetail,
            orderType: data.orderType,
            orderImage: data.orderImage || "",
            isOrderOpened: 0,
          });

          // Iterate over the items

          await db.item.create({
            userId: currentUser._id,
            orderId: saveOrder._id,
            categoryId: null,
          });

          var orderID = {
            orderId: saveOrder._id,
          };
        } else if (data.orderType === 1) {
          var items = data.items;
          // Check if 'order_name' or 'items' are missing
          if (!data.name || !Array.isArray(items) || items.length === 0) {
            return res.status(400).send({
              status: 0,
              statusCode: 400,
              msg: "Order name or notes or items are missing in the request data.",
            });
          }
          // console.log(data.isRetail)
          // Create order
          var saveOrder = await db.order.create({
            userId: currentUser._id,
            contactPerson: data.contactPerson || "",
            addressTitle: data.addressTitle || "",
            orderName: data.name || "",
            orderNumber: orderNumber,
            note: data.notes || "",
            address: data.address || "",
            isPickup: data.isPickup,
            isRetail: data.isRetail,
            orderType: data.orderType,
            isOrderOpened: 0,
          });

          // Iterate over the items
          await Promise.all(
            items.map(async (item) => {
              await db.item.create({
                userId: currentUser._id,
                orderId: saveOrder._id,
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

          var orderID = {
            orderId: saveOrder._id,
          };
        } else if (data.orderType === 3) {
          var saveOrder = await db.order.create({
            userId: currentUser._id,
            contactPerson: data.contactPerson || "",
            addressTitle: data.addressTitle || "",
            orderName: data.name || "",
            orderNumber: orderNumber,
            note: data.notes || "",
            address: data.address || "",
            isRetail: data.isRetail,
            isPickup: data.isPickup,
            orderType: data.orderType,
            isOrderOpened: 0,
          });

          // Iterate over the items

          await db.item.create({
            userId: currentUser._id,
            orderId: saveOrder._id,
            categoryId: null,
          });

          var orderID = {
            orderId: saveOrder._id,
          };
        }

        return res.status(201).send({
          status: 1,
          statusCode: 201,
          msg: "Order created successfully!",
          data: orderID,
        });
      }
    } catch (error) {
      console.error("Error creating order:", error);
      return res.status(500).send({
        status: 0,
        statusCode: 500,
        msg: "Server Error",
        error: error.message,
      });
    }
  };

  UploadImageForOrder = (req, res, next) => {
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

  GetOrder = async (req, res, next) => {
    try {
      var { orderId } = req.query;
      // console.log("orderId is ",orderId)
      var currentUser = req.currentUser;
      // console.log(currentUser._id)

      if (!orderId) {
        return res.status(400).send({
          status: 0,
          statusCode: 400,
          msg: "orderID is Required ",
        });
      }

      // var checkImageAvail = await db.item
      //   .find()
      //   .populate("orderId");

      var checkImageAvail = await db.item
        .findOne({
          orderId: orderId,
          // userId: currentUser._id,
        })
        .populate("orderId");
      // console.log(checkImageAvail);

      if (!checkImageAvail || checkImageAvail.length === 0) {
        return res.status(400).send({
          status: 0,
          statusCode: 400,
          msg: "No Items Found For This Order",
        });
      }

      // readyToPickUpedAt: order.readyToPickUpedAt,
      // pickUpDonedAt: order.pickUpDonedAt,

      if (checkImageAvail.orderId.orderType === 2) {
        const _id = checkImageAvail.orderId._id;
        const userId = checkImageAvail.orderId.userId;
        const contactPerson = checkImageAvail.orderId.contactPerson;
        const addressTitle = checkImageAvail.orderId.addressTitle;
        const orderName = checkImageAvail.orderId.orderName;
        const orderNumber = checkImageAvail.orderId.orderNumber;
        const orderType = checkImageAvail.orderId.orderType;
        const orderImage = checkImageAvail.orderId.orderImage;
        const isRetail = checkImageAvail.orderId.isRetail;
        const isPickup = checkImageAvail.orderId.isPickup;
        const address = checkImageAvail.orderId.address;
        const notes = checkImageAvail.orderId.note;
        const vehicleNo = checkImageAvail.orderId.vehicleNo;
        const cancellationNote = checkImageAvail.orderId.cancelOrderNote;
        const type = checkImageAvail.orderId.type;
        const createdAt = checkImageAvail.orderId.createdAt;
        const acceptedAt = checkImageAvail.orderId.acceptedAt;
        const rejectedAt = checkImageAvail.orderId.rejectedAt;
        const processedAt = checkImageAvail.orderId.processedAt;
        const readyToShippedAt = checkImageAvail.orderId.readyToShippedAt;
        const shippedAt = checkImageAvail.orderId.shippedAt;
        const deliveredAt = checkImageAvail.orderId.deliveredAt;
        const readyToPickUpedAt = checkImageAvail.orderId.readyToPickUpedAt;
        const pickUpDonedAt = checkImageAvail.orderId.pickUpDonedAt;

        var data = {
          order: {
            orderId: _id,
            userId: userId,
            contactPerson: contactPerson,
            addressTitle: addressTitle,
            orderName: orderName,
            orderNumber: orderNumber,
            orderType: orderType,
            orderImage: orderImage,
            address: address,
            isRetail: isRetail,
            isPickup: isPickup,
            notes: notes,
            vehicleNo: vehicleNo,
            cancellationNote: cancellationNote,
            type: type,
            createdAt: createdAt,
            acceptedAt: acceptedAt,
            rejectedAt: rejectedAt,
            processedAt: processedAt,
            readyToShippedAt: readyToShippedAt,
            shippedAt: shippedAt,
            deliveredAt: deliveredAt,
            readyToPickUpedAt: readyToPickUpedAt,
            pickUpDonedAt: pickUpDonedAt,
            items: [],
          },
        };
      } else if (checkImageAvail.orderId.orderType === 1) {
        var orderItems = await db.item
          .find({
            orderId: orderId,
            // userId: currentUser._id,
          })
          .populate("orderId")
          .populate("categoryId", "category");
        console.log("Order namee.....", orderItems);

        const _id = orderItems[0].orderId._id;
        const userId = orderItems[0].orderId.userId;
        const contactPerson = orderItems[0].orderId.contactPerson;
        const addressTitle = orderItems[0].orderId.addressTitle;
        const orderName = orderItems[0].orderId.orderName;
        const orderNumber = orderItems[0].orderId.orderNumber;
        const orderType = orderItems[0].orderId.orderType;
        const isRetail = orderItems[0].orderId.isRetail;
        const isPickup = orderItems[0].orderId.isPickup;
        const address = orderItems[0].orderId.address;
        const notes = orderItems[0].orderId.note;
        const cancellationNote = orderItems[0].orderId.cancelOrderNote;
        const type = orderItems[0].orderId.type;
        const vehicleNo = orderItems[0].orderId.vehicleNo;
        const createdAt = orderItems[0].orderId.createdAt;
        const acceptedAt = orderItems[0].orderId.acceptedAt;
        const rejectedAt = orderItems[0].orderId.rejectedAt;
        const processedAt = orderItems[0].orderId.processedAt;
        const readyToShippedAt = orderItems[0].orderId.readyToShippedAt;
        const shippedAt = orderItems[0].orderId.shippedAt;
        const deliveredAt = orderItems[0].orderId.deliveredAt;
        const readyToPickUpedAt = orderItems[0].orderId.readyToPickUpedAt;
        const pickUpDonedAt = orderItems[0].orderId.pickUpDonedAt;

        const items = orderItems.map((data) => ({
          categoryName: data.categoryId.category,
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
            orderId: _id,
            userId: userId,
            contactPerson: contactPerson,
            addressTitle: addressTitle,
            orderName: orderName,
            orderNumber: orderNumber,
            orderType: orderType,
            // orderImage: orderImage,
            address: address,
            isRetail: isRetail,
            isPickup: isPickup,
            notes: notes,
            cancellationNote: cancellationNote,
            type: type,
            vehicleNo: vehicleNo,
            createdAt: createdAt,
            acceptedAt: acceptedAt,
            rejectedAt: rejectedAt,
            processedAt: processedAt,
            readyToShippedAt: readyToShippedAt,
            shippedAt: shippedAt,
            deliveredAt: deliveredAt,
            readyToPickUpedAt: readyToPickUpedAt,
            pickUpDonedAt: pickUpDonedAt,
            items: items,
          },
        };
      } else if (checkImageAvail.orderId.orderType === 3) {
        const _id = checkImageAvail.orderId._id;
        const userId = checkImageAvail.orderId.userId;
        const contactPerson = checkImageAvail.orderId.contactPerson;
        const addressTitle = checkImageAvail.orderId.addressTitle;
        const orderName = checkImageAvail.orderId.orderName;
        const orderNumber = checkImageAvail.orderId.orderNumber;
        const orderType = checkImageAvail.orderId.orderType;
        const orderImage = checkImageAvail.orderId.orderImage;
        const isRetail = checkImageAvail.orderId.isRetail;
        const isPickup = checkImageAvail.orderId.isPickup;
        const address = checkImageAvail.orderId.address;
        const notes = checkImageAvail.orderId.note;
        const vehicleNo = checkImageAvail.orderId.vehicleNo;
        const cancellationNote = checkImageAvail.orderId.cancelOrderNote;
        const type = checkImageAvail.orderId.type;
        const createdAt = checkImageAvail.orderId.createdAt;
        const acceptedAt = checkImageAvail.orderId.acceptedAt;
        const rejectedAt = checkImageAvail.orderId.rejectedAt;
        const processedAt = checkImageAvail.orderId.processedAt;
        const readyToShippedAt = checkImageAvail.orderId.readyToShippedAt;
        const shippedAt = checkImageAvail.orderId.shippedAt;
        const deliveredAt = checkImageAvail.orderId.deliveredAt;
        const readyToPickUpedAt = checkImageAvail.orderId.readyToPickUpedAt;
        const pickUpDonedAt = checkImageAvail.orderId.pickUpDonedAt;

        var data = {
          order: {
            orderId: _id,
            userId: userId,
            orderName: orderName,
            orderNumber: orderNumber,
            orderType: orderType,
            // orderImage: orderImage,
            address: address,
            isRetail: isRetail,
            isPickup: isPickup,
            notes: notes,
            cancellationNote: cancellationNote,
            type: type,
            vehicleNo: vehicleNo,
            createdAt: createdAt,
            acceptedAt: acceptedAt,
            rejectedAt: rejectedAt,
            processedAt: processedAt,
            readyToShippedAt: readyToShippedAt,
            shippedAt: shippedAt,
            deliveredAt: deliveredAt,
            readyToPickUpedAt: readyToPickUpedAt,
            pickUpDonedAt: pickUpDonedAt,
            items: [],
          },
        };
      }

      return res.status(200).send({
        status: 1,
        statusCode: 200,
        msg: "Order Details Fetched Successfully!!",
        data: data,
      });
    } catch (error) {
      console.error("Error creating order:", error);
      return res.status(500).send({
        status: 0,
        statusCode: 500,
        msg: "Server Error",
        error: error.message,
      });
    }
  };

  // ShowOrderDetailsByUser = async (req, res, next) => {

  //   try {
  //     // Fetch all orders
  //     var { userId, statusType } = req.query;
  //     // console.log("Order Type", statusType);

  //     const orders = await db.order.find({
  //       userId: userId,
  //     });

  //     var orderType1 = orders
  //       .filter((order) => order.orderType === 1)
  //       .map((order) => order._id);

  //     var items = await db.item
  //       .find({ orderId: { $in: orderType1 } })
  //       .populate("categoryId");

  //     // console.log("Orders Items...", items);

  //     // console.log("order table details",orders)
  //     // Prepare an array to store orders with their items
  //     const ordersWithItems = [];

  //     // // Loop through each order and fetch the items associated with it
  //     for (const order of orders) {
  //       // Find all items related to the current order by orderId

  //       if (order.orderType === 2) {
  //         ordersWithItems.push({
  //           _id: order._id,
  //           orderName: order.orderName,
  //           orderImage: order.orderImage,
  //           orderType: order.orderType,
  //           isRetail: order.isRetail,
  //           isPickup: order.isPickup,
  //           address: order.address,
  //           notes: order.note,
  //           cancellationNote: order.cancelOrderNote,
  //           type: order.type,
  //           userId: order.userId,
  //           createdAt: order.createdAt,
  //           acceptedAt: order.acceptedAt,
  //           rejectedAt: order.rejectedAt,
  //           processedAt: order.processedAt,
  //           readyToShippedAt: order.readyToShippedAt,
  //           shippedAt: order.shippedAt,
  //           deliveredAt: order.deliveredAt,
  //           items: [],
  //         });
  //       } else if (order.orderType === 1) {
  //         // console.log("Single Order....", order);
  //         // const items = await db.item;
  //         //   .find({ orderId: order._id })
  //         //   .populate("categoryId");

  //         // console.log("Single item....", items);

  //         // console.log("item check", items);

  //         var orderItems = items.filter(
  //           (item) => item.orderId.toString() == order._id.toString()
  //         );

  //         // Create a structured response for the order with its items
  //         ordersWithItems.push({
  //           _id: order._id,
  //           orderName: order.orderName,
  //           orderType: order.orderType,
  //           notes: order.note,
  //           cancellationNote: order.cancelOrderNote,
  //           type: order.type,
  //           userId: order.userId,
  //           isRetail: order.isRetail,
  //           isPickup: order.isPickup,
  //           address: order.address,
  //           createdAt: order.createdAt,
  //           acceptedAt: order.acceptedAt,
  //           rejectedAt: order.rejectedAt,
  //           processedAt: order.processedAt,
  //           readyToShippedAt: order.readyToShippedAt,
  //           shippedAt: order.shippedAt,
  //           deliveredAt: order.deliveredAt,
  //           items: orderItems.map((item) => ({
  //             categoryName: item.categoryId.category,
  //             material: item.material,
  //             outerDiameter: item.outerDiameter,
  //             outerDiameterUnit: item.outerDiameterUnit,
  //             innerDiameter: item.innerDiameter,
  //             innerDiameterUnit: item.innerDiameterUnit,
  //             length: item.length,
  //             lengthUnit: item.lengthUnit,
  //             height: item.height,
  //             heightUnit: item.heightUnit,
  //             width: item.width,
  //             widthUnit: item.widthUnit,
  //             quantity: item.quantity,
  //           })),
  //         });
  //       } else if (order.orderType === 3) {
  //         ordersWithItems.push({
  //           _id: order._id,
  //           orderName: order.orderName,
  //           orderType: order.orderType,
  //           isRetail: order.isRetail,
  //           isPickup: order.isPickup,
  //           address: order.address,
  //           notes: order.note,
  //           cancellationNote: order.cancelOrderNote,
  //           type: order.type,
  //           userId: order.userId,
  //           createdAt: order.createdAt,
  //           acceptedAt: order.acceptedAt,
  //           rejectedAt: order.rejectedAt,
  //           processedAt: order.processedAt,
  //           readyToShippedAt: order.readyToShippedAt,
  //           shippedAt: order.shippedAt,
  //           deliveredAt: order.deliveredAt,
  //           items: [],
  //         });
  //       }
  //     }

  //     var datas = JSON.stringify(ordersWithItems);
  //     datas = JSON.parse(datas);
  //     // console.log("order final data", datas);
  //     var Alldata = datas.map((data) => ({
  //       orderId: data._id,
  //       userId: data.userId,
  //       orderName: data.orderName,
  //       orderType: data.orderType,
  //       orderImage: data.orderImage,
  //       address: data.address,
  //       isAccept: data.isAccept,
  //       isRetail: data.isRetail,
  //       isPickup: data.isPickup,
  //       notes: data.notes,
  //       cancellationNote: data.cancellationNote,
  //       type: data.type,
  //       createdAt: data.createdAt,
  //       acceptedAt: data.acceptedAt,
  //       rejectedAt: data.rejectedAt,
  //       processedAt: data.processedAt,
  //       readyToShippedAt: data.readyToShippedAt,
  //       shippedAt: data.shippedAt,
  //       deliveredAt: data.deliveredAt,
  //       items: data.items,
  //     }));

  //     // console.log("data s response....",datas)

  //     //here user can pass statusType and we have to give that type data of any login user for get order by order status
  //     var filterData = Alldata.filter((data) => data.type == statusType);

  //     return res.status(200).send({
  //       status: 1,
  //       statusCode: 200,
  //       msg: "Order details fetched successfully!",
  //       data: filterData,
  //     });
  //   } catch (error) {
  //     console.error("Error fetching order details:", error);
  //     return res.status(500).send({
  //       status: 0,
  //       statusCode: 500,
  //       msg: "Server Error",
  //       error: error.message,
  //     });
  //   }
  // };

  // Get Materials

  ShowOrderDetailsByUser = async (req, res, next) => {
    try {
      // Fetch all or ders
      var userId = req.query.userId;
      var statusType = parseInt(req.query.statusType);
      console.log("statusType", statusType);
      // var pending = -1 || 6;
      // var rejected = 0;
      // var accepted = 1 || 2 || 3 || 4 || 7;
      // var completed = 5 || 8;

      var statusTypeArr = {
        1: [-1, 6],
        2: [0],
        3: [1, 2, 3, 4, 7],
        4: [5, 8],
      };

      var status = statusTypeArr[statusType] || [];

      console.log("Status :-", status);

      const timeoutLimit = 5000; // Set a timeout limit for the operation (in milliseconds)

      // Create a promise that resolves the operation within a time frame or rejects
      const fetchOrdersPromise = new Promise(async (resolve, reject) => {
        try {
          const orders = await db.order.find({ userId: userId });

          var orderType1 = orders
            .filter((order) => order.orderType === 1)
            .map((order) => order._id);

          var items = await db.item
            .find({ orderId: { $in: orderType1 } })
            .populate("categoryId");

          const ordersWithItems = [];
          for (const order of orders) {
            if (order.orderType === 2) {
              ordersWithItems.push({
                _id: order._id,
                contactPerson: order.contactPerson,
                addressTitle: order.addressTitle,
                orderName: order.orderName,
                orderNumber: order.orderNumber,
                orderImage: order.orderImage,
                orderType: order.orderType,
                isRetail: order.isRetail,
                isPickup: order.isPickup,
                address: order.address,
                notes: order.note,
                cancellationNote: order.cancelOrderNote,
                type: order.type,
                userId: order.userId,
                createdAt: order.createdAt,
                acceptedAt: order.acceptedAt,
                rejectedAt: order.rejectedAt,
                processedAt: order.processedAt,
                readyToShippedAt: order.readyToShippedAt,
                shippedAt: order.shippedAt,
                deliveredAt: order.deliveredAt,
                readyToPickUpedAt: order.readyToPickUpedAt,
                pickUpDonedAt: order.pickUpDonedAt,
                items: [],
              });
            } else if (order.orderType === 1) {
              // console.log("Order data.......", order);
              var orderItems = items.filter(
                (item) => item.orderId.toString() == order._id.toString()
              );

              ordersWithItems.push({
                _id: order._id,
                contactPerson: order.contactPerson,
                addressTitle: order.addressTitle,
                orderName: order.orderName,
                orderNumber: order.orderNumber,
                orderType: order.orderType,
                notes: order.note,
                cancellationNote: order.cancelOrderNote,
                type: order.type,
                userId: order.userId,
                isRetail: order.isRetail,
                isPickup: order.isPickup,
                address: order.address,
                createdAt: order.createdAt,
                acceptedAt: order.acceptedAt,
                rejectedAt: order.rejectedAt,
                processedAt: order.processedAt,
                readyToShippedAt: order.readyToShippedAt,
                shippedAt: order.shippedAt,
                deliveredAt: order.deliveredAt,
                readyToPickUpedAt: order.readyToPickUpedAt,
                pickUpDonedAt: order.pickUpDonedAt,
                items: orderItems.map((item) => ({
                  categoryName: item.categoryId.category,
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
                })),
              });
            } else if (order.orderType === 3) {
              ordersWithItems.push({
                _id: order._id,
                contactPerson: order.contactPerson,
                addressTitle: order.addressTitle,
                orderName: order.orderName,
                orderNumber: order.orderNumber,
                orderType: order.orderType,
                isRetail: order.isRetail,
                isPickup: order.isPickup,
                address: order.address,
                notes: order.note,
                cancellationNote: order.cancelOrderNote,
                type: order.type,
                userId: order.userId,
                createdAt: order.createdAt,
                acceptedAt: order.acceptedAt,
                rejectedAt: order.rejectedAt,
                processedAt: order.processedAt,
                readyToShippedAt: order.readyToShippedAt,
                shippedAt: order.shippedAt,
                deliveredAt: order.deliveredAt,
                readyToPickUpedAt: order.readyToPickUpedAt,
                pickUpDonedAt: order.pickUpDonedAt,
                items: [],
              });
            }
          }

          resolve(ordersWithItems);
        } catch (err) {
          reject(err);
        }
      }); // data or err

      const timeoutPromise = new Promise((_, reject) =>
        setTimeout(() => reject(new Error("Request Timeout")), timeoutLimit)
      ); //

      // Resolve either fetch or timeout
      const ordersWithItems = await Promise.race([
        fetchOrdersPromise,
        timeoutPromise,
      ]);

      const datas = JSON.parse(JSON.stringify(ordersWithItems));
      var Alldata = datas.map((data) => ({
        orderId: data._id,
        userId: data.userId,
        contactPerson: data.contactPerson,
        addressTitle: data.addressTitle,
        orderName: data.orderName,
        orderNumber: data.orderNumber,
        orderType: data.orderType,
        orderImage: data.orderImage,
        address: data.address,
        isAccept: data.isAccept,
        isRetail: data.isRetail,
        isPickup: data.isPickup,
        notes: data.notes,
        cancellationNote: data.cancellationNote,
        type: data.type,
        createdAt: data.createdAt,
        acceptedAt: data.acceptedAt,
        rejectedAt: data.rejectedAt,
        processedAt: data.processedAt,
        readyToShippedAt: data.readyToShippedAt,
        shippedAt: data.shippedAt,
        deliveredAt: data.deliveredAt,
        readyToPickUpedAt: data.readyToPickUpedAt,
        pickUpDonedAt: data.pickUpDonedAt,
        items: data.items,
      }));

      var filterData = Alldata.filter((data) => status.includes(data.type));
      console.log(filterData);
      var finalData = filterData.reverse();
      return res.status(200).send({
        status: 1,
        statusCode: 200,
        count: filterData.length,
        msg: "Order details fetched successfully!",
        data: finalData,
      });
    } catch (error) {
      if (error.message === "Request Timeout") {
        return res.status(408).send({
          status: 0,
          statusCode: 408,
          msg: "The request took too long to process. Please try again.",
        });
      }
      console.error("Error fetching order details:", error);
      return res.status(500).send({
        status: 0,
        statusCode: 500,
        msg: "Server Error",
        error: error.message,
      });
    }
  };

  ConvertPickupToDelivery = async (req, res, next) => {
    try {
      var { orderId, address, contactPerson, addressTitle } = req.body;

      var data = await db.order.findOne({
        _id: orderId,
      });

      if (data) {
        data.isPickup = false;
        data.type = 3;
        data.contactPerson = contactPerson;
        data.addressTitle = addressTitle;
        data.address = address;
        data.readyToShippedAt = Date.now();
        data.readyToPickUpedAt = null;

        data.save();

        return res.status(200).send({
          status: 1,
          statusCode: 200,
          msg: "Order Converted Successfully!",
          data: data,
        });
      } else {
        return res.status(400).send({
          status: 0,
          statusCode: 400,
          msg: "No Order Found",
        });
      }
    } catch (error) {
      console.error("Error fetching  When Getting Material !!:", error);
      return res.status(500).send({
        status: 0,
        statusCode: 500,
        msg: "Server Error",
        error: error.message,
      });
    }
  };

  GetMaterial = async (req, res, next) => {
    try {
      var data = await db.material.find();

      return res.status(200).send({
        status: 1,
        statusCode: 200,
        msg: "Material Fetched Successfully!",
        data: data,
      });
    } catch (error) {
      console.error("Error fetching  When Getting Material !!:", error);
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
