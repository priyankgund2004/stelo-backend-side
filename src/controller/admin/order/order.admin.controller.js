const jwt = require("jsonwebtoken");
const fs = require("fs");
const db = require("../../../models");
const path = require("path");
const dotenv = require("dotenv");
const { validationResult, body } = require("express-validator");
const httpException = require("../../../utils/httpExeption.utils");
const commonUtils = require("../../../utils/common.utils");
const { log } = require("console");
const { stringify } = require("querystring");
dotenv.config();

class orderController {
  ShowRetailsOrderDetails = async (req, res, next) => {
    try {
      // Fetch all orders
      const orders = await db.order.find({ isRetail: true }).populate([
        {
          path: "userId",
          select: [
            "firstName",
            "lastName",
            "mobile",
            "email",
            "companyName",
            "isGstVerified",
          ],
        },
      ]);

      var orderType1 = orders
        .filter((order) => order.orderType === 1)
        .map((order) => order._id);

      var items = await db.item.find({ orderId: { $in: orderType1 } });
      // .populate("categoryId");
      // Prepare an array to store orders with their items
      // console.log("order type 1 item..", items);
      const ordersWithItems = [];

      // Loop through each order and fetch the items associated with it
      for (const order of orders) {
        // console.log("Order in for loop", order);
        // Find all items related to the current order by orderId
        if (order.orderType === 2) {
          ordersWithItems.push({
            _id: order._id,
            orderName: order.orderName,
            orderName: order.orderName,
            orderNumber: order.orderNumber,
            orderImage: order.orderImage,
            orderType: order.orderType,
            isRetail: order.isRetail,
            isPickup: order.isPickup,
            isAccept: order.isAccept,
            address: order.address,
            notes: order.note,
            type: order.type,
            userId: order.userId,
            createdAt: order.createdAt,
            acceptedAt: order.acceptedAt,
            rejectedAt: order.rejectedAt,
            processedAt: order.processedAt,
            readyToShippedAt: order.readyToShippedAt,
            shippedAt: order.shippedAt,
            deliveredAt: order.deliveredAt,
            isOrderOpened: order.isOrderOpened,
            items: [],
          });
        } else if (order.orderType === 1) {
          // const items = await db.item
          //   .find({ orderId: order._id })
          //   .populate("categoryId");
          var orderItems = items.filter(
            (item) => item.orderId.toString() == order._id.toString()
          );

          console.log("order items", orderItems);
          // console.log("item for orders...", orderItems);

          // Create a structured response for the order with its items
          ordersWithItems.push({
            _id: order._id,
            orderName: order.orderName,
            orderNumber: order.orderNumber,
            orderType: order.orderType,
            notes: order.note,
            type: order.type,
            userId: order.userId,
            isRetail: order.isRetail,
            isPickup: order.isPickup,
            isAccept: order.isAccept,
            address: order.address,
            isOrderOpened: order.isOrderOpened,
            createdAt: order.createdAt,
            acceptedAt: order.acceptedAt,
            rejectedAt: order.rejectedAt,
            processedAt: order.processedAt,
            readyToShippedAt: order.readyToShippedAt,
            shippedAt: order.shippedAt,
            deliveredAt: order.deliveredAt,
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
              quantityUnit: item.quantityUnit,
            })),
          });
        } else if (order.orderType === 3) {
          ordersWithItems.push({
            _id: order._id,
            orderName: order.orderName,
            orderNumber: order.orderNumber,
            orderType: order.orderType,
            isRetail: order.isRetail,
            isPickup: order.isPickup,
            isAccept: order.isAccept,
            address: order.address,
            notes: order.note,
            type: order.type,
            userId: order.userId,
            isOrderOpened: order.isOrderOpened,
            createdAt: order.createdAt,
            acceptedAt: order.acceptedAt,
            rejectedAt: order.rejectedAt,
            processedAt: order.processedAt,
            readyToShippedAt: order.readyToShippedAt,
            shippedAt: order.shippedAt,
            deliveredAt: order.deliveredAt,
            items: [],
          });
        }
      }

      var datas = JSON.stringify(ordersWithItems);
      datas = JSON.parse(datas);
      console.log("order final data", datas);

      var Alldata = datas.map((data) => ({
        orderId: data._id,
        orderType: data.orderType,
        orderName: data.orderName,
        orderNumber: data.orderNumber,
        isPickup: data.isPickup,
        isAccept: data.isAccept,
        type: data.type,
        orderImage: data.orderImage,
        isRetail: data.isRetail,
        notes: data.notes,
        userName: data.userId.firstName + " " + data.userId.lastName,
        contact: data.userId.mobile,
        email: data.userId.email,
        companyName: data.userId.companyName,
        isGstVerified: data.userId.isGstVerified,
        isOrderOpened: data.isOrderOpened,
        items: data.items,
      }));

      var finalData = Alldata.reverse();

      // console.log("====================================");
      // console.log(Alldata);
      // console.log("====================================");
      // Return the result
      return res.status(200).send({
        status: 1,
        statusCode: 200,
        msg: "Order details fetched successfully!",
        data: finalData,
      });
    } catch (error) {
      console.error("Error fetching order details:", error);
      return res.status(500).send({
        status: 0,
        statusCode: 500,
        msg: "Server Error",
        error: error.message,
      });
    }
  };

  // ShowRetailsOrderDetails = async (req, res, next) => {
  //   try {
  //     // Fetch all retail orders and populate user details
  //     const orders = await db.order.find({ isRetail: true }).populate({
  //       path: "userId",
  //       select: ["firstName", "lastName", "mobile", "email", "companyName"],
  //     });

  //     // Separate orders by orderType
  //     const orderType1Ids = orders.filter((order) => order.orderType === 1).map((order) => order._id);
  //     const orderType2Orders = orders.filter((order) => order.orderType === 2);
  //     const orderType3Orders = orders.filter((order) => order.orderType === 3);

  //     // Fetch items for orderType 1 in bulk
  //     const items = await db.item.find({ orderId: { $in: orderType1Ids } }).populate("categoryId");

  //     // Group items by orderId for quick lookup
  //     const itemsGroupedByOrderId = items.reduce((acc, item) => {
  //       acc[item.orderId] = acc[item.orderId] || [];
  //       acc[item.orderId].push(item);
  //       return acc;
  //     }, {});

  //     // Prepare the final response
  //     const ordersWithItems = orders.map((order) => {
  //       if (order.orderType === 1) {
  //         // Add items for orderType 1
  //         const itemsForOrder = itemsGroupedByOrderId[order._id] || [];
  //         return {
  //           _id: order._id,
  //           orderName: order.orderName,
  //           orderType: order.orderType,
  //           notes: order.note,
  //           type: order.type,
  //           userId: order.userId,
  //           isRetail: order.isRetail,
  //           isPickup: order.isPickup,
  //           isAccept: order.isAccept,
  //           address: order.address,
  //           createdAt: order.createdAt,
  //           acceptedAt: order.acceptedAt,
  //           rejectedAt: order.rejectedAt,
  //           processedAt: order.processedAt,
  //           readyToShippedAt: order.readyToShippedAt,
  //           shippedAt: order.shippedAt,
  //           deliveredAt: order.deliveredAt,
  //           items: itemsForOrder.map((item) => ({
  //             categoryId: item.categoryId.category,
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
  //         };
  //       } else if (order.orderType === 2) {
  //         // Handle orderType 2 (no items)
  //         return {
  //           _id: order._id,
  //           orderName: order.orderName,
  //           orderImage: order.orderImage,
  //           orderType: order.orderType,
  //           isRetail: order.isRetail,
  //           isPickup: order.isPickup,
  //           isAccept: order.isAccept,
  //           address: order.address,
  //           notes: order.note,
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
  //         };
  //       } else if (order.orderType === 3) {
  //         // Handle orderType 3 (no items)
  //         return {
  //           _id: order._id,
  //           orderName: order.orderName,
  //           orderType: order.orderType,
  //           isRetail: order.isRetail,
  //           isPickup: order.isPickup,
  //           isAccept: order.isAccept,
  //           address: order.address,
  //           notes: order.note,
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
  //         };
  //       }
  //     });

  //     // Map response structure for final output
  //     const Alldata = ordersWithItems.map((data) => ({
  //       orderId: data.id,
  //       orderType: data.orderType,
  //       orderName: data.orderName,
  //       isAccept: data.isAccept,
  //       type: data.type,
  //       orderImage: data.orderImage,
  //       isRetail: data.isRetail,
  //       notes: data.notes,
  //       userName: data.userId.firstName + " " + data.userId.lastName,
  //       contact: data.userId.mobile,
  //       email: data.userId.email,
  //       companyName: data.userId.companyName,
  //       items: data.items,
  //     }));

  //     // Send response
  //     return res.status(200).send({
  //       status: 1,
  //       statusCode: 200,
  //       msg: "Order details fetched successfully!",
  //       data: Alldata,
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

  ShowBulkOrderDetails = async (req, res, next) => {
    try {
      // Fetch all orders
      const orders = await db.order.find({ isRetail: false }).populate([
        {
          path: "userId",
          select: ["firstName", "lastName", "mobile", "email"],
        },
      ]);

      var orderType1 = orders
        .filter((order) => order.orderType === 1)
        .map((order) => order._id);

      var items = await db.item.find({ orderId: { $in: orderType1 } });

      // console.log("order table details", orders);
      // Prepare an array to store orders with their items
      const ordersWithItems = [];

      // Loop through each order and fetch the items associated with it
      for (const order of orders) {
        // Find all items related to the current order by orderId
        if (order.orderType === 2) {
          ordersWithItems.push({
            _id: order._id,
            orderName: order.orderName,
            orderNumber: order.orderNumber,
            orderImage: order.orderImage,
            orderType: order.orderType,
            isRetail: order.isRetail,
            isPickup: order.isPickup,
            isAccept: order.isAccept,
            address: order.address,
            notes: order.note,
            type: order.type,
            userId: order.userId,
            isOrderOpened: order.isOrderOpened,
            createdAt: order.createdAt,
            acceptedAt: order.acceptedAt,
            rejectedAt: order.rejectedAt,
            processedAt: order.processedAt,
            readyToShippedAt: order.readyToShippedAt,
            shippedAt: order.shippedAt,
            deliveredAt: order.deliveredAt,
            items: [],
          });
        } else if (order.orderType === 1) {
          // const items = await db.item
          //   .find({ orderId: order._id })
          //   .populate("categoryId");

          // console.log("item check", items);
          var orderItems = items.filter(
            (item) => item.orderId.toString() == order._id.toString()
          );

          console.log("order items", orderItems);
          // Create a structured response for the order with its items
          ordersWithItems.push({
            _id: order._id,
            orderName: order.orderName,
            orderNumber: order.orderNumber,
            orderType: order.orderType,
            notes: order.note,
            type: order.type,
            userId: order.userId,
            isRetail: order.isRetail,
            isPickup: order.isPickup,
            isAccept: order.isAccept,
            address: order.address,
            isOrderOpened: order.isOrderOpened,
            createdAt: order.createdAt,
            acceptedAt: order.acceptedAt,
            rejectedAt: order.rejectedAt,
            processedAt: order.processedAt,
            readyToShippedAt: order.readyToShippedAt,
            shippedAt: order.shippedAt,
            deliveredAt: order.deliveredAt,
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
              quantityUnit: item.quantityUnit,
            })),
          });
        } else if (order.orderType === 3) {
          ordersWithItems.push({
            _id: order._id,
            orderName: order.orderName,
            orderNumber: order.orderNumber,
            orderType: order.orderType,
            isRetail: order.isRetail,
            isPickup: order.isPickup,
            isAccept: order.isAccept,
            address: order.address,
            notes: order.note,
            type: order.type,
            userId: order.userId,
            isOrderOpened: order.isOrderOpened,
            createdAt: order.createdAt,
            acceptedAt: order.acceptedAt,
            rejectedAt: order.rejectedAt,
            processedAt: order.processedAt,
            readyToShippedAt: order.readyToShippedAt,
            shippedAt: order.shippedAt,
            deliveredAt: order.deliveredAt,
            items: [],
          });
        }
      }
      // console.log("order with items", ordersWithItems);
      var datas = JSON.stringify(ordersWithItems);
      datas = JSON.parse(datas);
      // console.log("order final data", datas);
      var Alldata = datas.map((data) => ({
        orderId: data._id,
        orderType: data.orderType,
        orderName: data.orderName,
        orderNumber: data.orderNumber,
        isPickup: data.isPickup,
        isAccept: data.isAccept,
        type: data.type,
        orderImage: data.orderImage,
        isRetail: data.isRetail,
        notes: data.notes,
        userName: data.userId.firstName + " " + data.userId.lastName,
        contact: data.userId.mobile,
        email: data.userId.email,
        companyName: data.userId.companyName,
        isOrderOpened: data.isOrderOpened,
        items: data.items,
      }));

      var finalData = Alldata.reverse();
      // console.log("====================================");
      // console.log(Alldata);
      // console.log("====================================");

      // Return the result
      return res.status(200).send({
        status: 1,
        statusCode: 200,
        msg: "Order details fetched successfully!",
        data: finalData,
      });
    } catch (error) {
      console.error("Error fetching order details:", error);
      return res.status(500).send({
        status: 0,
        statusCode: 500,
        msg: "Server Error",
        error: error.message,
      });
    }
  };

  EditImgOrder = async (req, res, next) => {
    try {
      var currentUser = req.currentUser;

      // Get the 'order' data from the query params

      try {
        var data = req.body.order;
        var items = req.body.order.items;
        console.log("Data from item", data);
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
      //
      //
      var editedOrder = await db.order.findOne({
        _id: data.orderId,
      });

      console.log(editedOrder);

      if (editedOrder) {
        // editedOrder.orderName = data.name;
        editedOrder.address = data.address;
        editedOrder.isFormDisabled = data.isFormDisabled;
        await editedOrder.save();
      }

      var editedItem = await db.item.deleteOne({ orderId: data.orderId });

      // // Iterate over the items
      await Promise.all(
        items.map(async (item) => {
          await db.item.create({
            userId: editedOrder.userId,
            orderId: data.orderId,
            categoryId: item.category || null,
            material: item.material || "",
            length: item.length || "",
            height: item.height || "",
            width: item.width || "",
            outerDiameter: item.outerDiameter || "",
            innerDiameter: item.innerDiameter || "",
            quantity: item.quantity || "",
            heightUnit: item.heightUnit || "",
            innerDiameterUnit: item.innerDiameterUnit || "",
            outerDiameterUnit: item.outerDiameterUnit || "",
            lengthUnit: item.lengthUnit || "",
            widthUnit: item.widthUnit || "",
            quantityUnit: item.quantityUnit || "",
          });
        })
      );

      // var orderID = {
      //   orderId: saveOrder._id,
      // };

      return res.status(201).send({
        status: 1,
        statusCode: 201,
        msg: "Order Updated successfully!",
        // data: orderID,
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

  GetOrderItems = async (req, res, next) => {
    try {
      // Loop through each order and fetch the items associated with it
      var orderId = req.query.orderId;
      // Find all items related to the current order by orderId

      const items = await db.item
        .find({ orderId: orderId })
        // .populate("categoryId", "category")
        .populate("orderId")
        .populate("userId")
        .populate("categoryId");

      var Alldata = "commented";
      // Create a structured response for the order with its items
      // console.log("get Items", items);
      if (items[0].orderId == null) {
        // i do this beaause some time order delete from order table but that order's item still in the item table so when i fetch items there no occur errors
        Alldata = [];
      }
      if (items[0].orderId.orderType === 2) {
        var data = JSON.stringify(items);
        data = JSON.parse(data);
        console.log(data);
        var Alldata = data.map((item) => ({
          mobile: item.userId.mobile,
          email: item.userId.email,
          firstName: item.userId.firstName,
          lastName: item.userId.lastName,
          companyName: item.userId.companyName,
          gst: item.userId.gst,
          orderId: item.orderId.id,
          itemId: item.id,
          orderName: item.orderId.orderName,
          orderNumber: item.orderId.orderNumber,
          isFormDisabled: item.orderId.isFormDisabled,
          orderType: item.orderId.orderType,
          statusType: item.orderId.type,
          note: item.orderId.note,
          isPickup: item.orderId.isPickup,
          isRetail: item.orderId.isRetail,
          orderImage: item.orderId.orderImage,
          address: item.orderId.address,
          addressTitle: item.orderId.addressTitle,
          contactPerson: item.orderId.contactPerson,
          category: item.categoryId ? item.categoryId._id : null,
          categoryName: item.categoryId ? item.categoryId.category : null,
          material: item.material,
          quantity: item.quantity,
          length: item.length,
          width: item.width,
          height: item.height,
          innerDiameter: item.innerDiameter,
          outerDiameter: item.outerDiameter,
          heightUnit: item.heightUnit,
          widthUnit: item.widthUnit,
          lengthUnit: item.lengthUnit,
          innerDiameterUnit: item.innerDiameterUnit,
          outerDiameterUnit: item.outerDiameterUnit,
          quantityUnit: item.quantityUnit,
        }));
      } else if (items[0].orderId.orderType === 1) {
        const itemsWithNoImg = await db.item
          .find({ orderId: orderId })
          .populate("categoryId", "category")
          .populate("userId")
          .populate("orderId");

        var data = JSON.stringify(itemsWithNoImg);
        data = JSON.parse(data);

        console.log("data :- ", data);

        var Alldata = data.map((item) => ({
          mobile: item.userId.mobile,
          email: item.userId.email,
          firstName: item.userId.firstName,
          lastName: item.userId.lastName,
          orderId: item.orderId.id,
          orderName: item.orderId.orderName,
          orderNumber: item.orderId.orderNumber,
          itemId: item.id,
          orderType: item.orderId.orderType,
          statusType: item.orderId.type,
          isRetail: item.orderId.isRetail,
          notes: item.orderId.note,
          isPickup: item.orderId.isPickup,
          orderImage: item.orderId.orderImage,
          address: item.orderId.address,
          addressTitle: item.orderId.addressTitle,
          companyName: item.userId.companyName,
          gst: item.userId.gst,
          contactPerson: item.orderId.contactPerson,
          category: item.categoryId.category,
          material: item.material,
          quantity: item.quantity,
          length: item.length,
          width: item.width,
          height: item.height,
          innerDiameter: item.innerDiameter,
          outerDiameter: item.outerDiameter,
          heightUnit: item.heightUnit,
          widthUnit: item.widthUnit,
          lengthUnit: item.lengthUnit,
          innerDiameterUnit: item.innerDiameterUnit,
          outerDiameterUnit: item.outerDiameterUnit,
          quantityUnit: item.quantityUnit,
        }));
      } else if (items[0].orderId.orderType === 3) {
        var data = JSON.stringify(items);
        data = JSON.parse(data);
        // console.log(data)
        var Alldata = data.map((item) => ({
          mobile: item.userId.mobile,
          email: item.userId.email,
          firstName: item.userId.firstName,
          lastName: item.userId.lastName,
          companyName: item.userId.companyName,
          gst: item.userId.gst,
          orderId: item.orderId.id,
          itemId: item.id,
          orderName: item.orderId.orderName,
          orderNumber: item.orderId.orderNumber,
          orderType: item.orderId.orderType,
          statusType: item.orderId.type,
          note: item.orderId.note,
          isPickup: item.orderId.isPickup,
          isRetail: item.orderId.isRetail,
          orderImage: item.orderId.orderImage,
          address: item.orderId.address,
          addressTitle: item.orderId.addressTitle,
          contactPerson: item.orderId.contactPerson,
          category: item.categoryId,
          material: item.material,
          quantity: item.quantity,
          length: item.length,
          width: item.width,
          height: item.height,
          innerDiameter: item.innerDiameter,
          outerDiameter: item.outerDiameter,
          heightUnit: item.heightUnit,
          widthUnit: item.widthUnit,
          lengthUnit: item.lengthUnit,
          innerDiameterUnit: item.innerDiameterUnit,
          outerDiameterUnit: item.outerDiameterUnit,
          quantityUnit: item.quantityUnit,
        }));
      }

      // console.log("Alldata", Alldata);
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

  EditItemData = async (req, res, next) => {
    try {
      // Loop through each order and fetch the items associated with it
      // var itemId = req.body.itemId;
      // var orderId = req.body.orderId;
      // console.log("order id ....", orderId);
      // Find all items related to the current order by orderId

      const itemData = req.body;
      console.log("ItemData");

      for (const item of itemData) {
        //admin cant edit category and material of the item
        const itemUpdate = await db.item.findOneAndUpdate(
          { _id: item.itemId },
          {
            length: item.length,
            height: item.height,
            width: item.width,
            outerDiameter: item.outerDiameter,
            innerDiameter: item.innerDiameter,
            quantity: item.quantity,
            heightUnit: item.heightUnit,
            innerDiameterUnit: item.innerDiameterUnit,
            outerDiameterUnit: item.outerDiameterUnit,
            lengthUnit: item.lengthUnit,
            widthUnit: item.widthUnit,
            quantityUnit: item.quantityUnit,
          },
          { new: true } // Return the updated document
        );

        await db.order.updateOne(
          { _id: item.orderId },
          {
            updatedOrder: 1,
            type: 6, // Assuming type 6 is for updated orders
          }
        );
      }

      // const items = await db.item.findOne({ _id: itemId });
      // // console.log("items", items);
      // const orderData = await db.order.findOne({ _id: orderId });
      // // console.log("before order dada....",orderData)
      // if (orderData) {
      //   orderData.updatedOrder = 1;
      //   orderData.type = 6;
      //   await orderData.save();
      // }
      // // console.log("after order dada.....",orderData)

      // if (items) {
      //   items.categoryId = req.body.categoryId || items.categoryId;
      //   items.material = req.body.material || items.material;
      //   items.height = req.body.height || items.height;
      //   items.width = req.body.width || items.width;
      //   items.length = req.body.length || items.length;
      //   items.innerDiameter = req.body.innerDiameter || items.innerDiameter;
      //   items.outerDiameter = req.body.outerDiameter || items.outerDiameter;
      //   items.quantity = req.body.quantity || items.quantity;
      //   await items.save();
      // }

      // Return the result
      return res.status(200).send({
        status: 1,
        statusCode: 200,
        msg: "Items  fetched successfully!",
        // data: items,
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

  OrderAccept = async (req, res, next) => {
    var errors = validationResult(req);
    if (!errors.isEmpty()) {
      errors = commonUtils.mergeErrors(errors.errors);
      throw new httpException(400, "Validation failed", {
        errors: errors,
      });
    } else {
      var orderId = req.query.orderId;
      var orderData = await db.order.findOne({ _id: orderId });

      //type 0 for Order Rejected , 1 for Order Accepted , 2 for Processing , 3 for Ready to ship , 4 for Shipping ,5 for Delivered
      if (orderData) {
        orderData.isAccept = 1;
        // orderData.type = 1;
        orderData.type = 2; // we make flag value 2 because when order accepted then the order is going to processing directly so we have to make it 2 instead of 1
        orderData.acceptedAt = new Date();
        orderData.processedAt = new Date();
        orderData.save();
        var data = JSON.stringify(orderData);
        data = JSON.parse(data);

        res.status(200).send({
          status: 1,
          statusCode: 200,
          msg: "Order Accepted Successfully!!",
          data: data,
        });
      } else {
        res.status(400).send({
          status: 0,
          statusCode: 400,
          msg: "Order Not Found",
        });
      }
    }
  };

  OrderReject = async (req, res, next) => {
    var errors = validationResult(req);
    if (!errors.isEmpty()) {
      errors = commonUtils.mergeErrors(errors.errors);
      throw new httpException(400, "Validation failed", {
        errors: errors,
      });
    } else {
      var { orderId, note } = req.query;
      // console.log(note)
      var orderData = await db.order.findOne({ _id: orderId });

      if (orderData) {
        orderData.isAccept = 0;
        orderData.rejectedAt = new Date();
        orderData.type = 0;
        orderData.cancelOrderNote = note;
        orderData.save();

        var data = JSON.stringify(orderData);
        data = JSON.parse(data);

        res.status(200).send({
          status: 1,
          statusCode: 200,
          msg: "Order Rejected Successfully!!",
          data: data,
        });
      } else {
        res.status(400).send({
          status: 0,
          statusCode: 400,
          msg: "Order Not Found",
        });
      }
    }
  };

  OrderProcessing = async (req, res, next) => {
    var errors = validationResult(req);
    if (!errors.isEmpty()) {
      errors = commonUtils.mergeErrors(errors.errors);
      throw new httpException(400, "Validation failed", {
        errors: errors,
      });
    } else {
      var orderId = req.query.orderId;
      var orderData = await db.order.findOne({ _id: orderId });

      if (orderData) {
        orderData.type = 2;
        orderData.processedAt = new Date();
        orderData.save();

        var data = JSON.stringify(orderData);
        data = JSON.parse(data);

        res.status(200).send({
          status: 1,
          statusCode: 200,
          msg: "Now Order Status is Processing !!!!",
          data: data,
        });
      } else {
        res.status(400).send({
          status: 0,
          statusCode: 400,
          msg: "Order Not Found",
        });
      }
    }
  };

  OrderReadyToShip = async (req, res, next) => {
    var errors = validationResult(req);
    if (!errors.isEmpty()) {
      errors = commonUtils.mergeErrors(errors.errors);
      throw new httpException(400, "Validation failed", {
        errors: errors,
      });
    } else {
      var orderId = req.query.orderId;
      var orderData = await db.order.findOne({ _id: orderId });

      if (orderData) {
        orderData.type = 3;
        orderData.readyToShippedAt = new Date();
        orderData.save();

        var data = JSON.stringify(orderData);
        data = JSON.parse(data);

        res.status(200).send({
          status: 1,
          statusCode: 200,
          msg: "Now Order Status is Ready to ship !!!!",
          data: data,
        });
      } else {
        res.status(400).send({
          status: 0,
          statusCode: 400,
          msg: "Order Not Found",
        });
      }
    }
  };

  OrderShipping = async (req, res, next) => {
    var errors = validationResult(req);
    if (!errors.isEmpty()) {
      errors = commonUtils.mergeErrors(errors.errors);
      throw new httpException(400, "Validation failed", {
        errors: errors,
      });
    } else {
      var orderId = req.body.orderId;
      var vehicleNo = req.body.vehicleNo || "";
      vehicleNo = vehicleNo.toUpperCase();
      var orderData = await db.order.findOne({ _id: orderId });

      if (orderData) {
        orderData.type = 4;
        orderData.vehicleNo = vehicleNo;
        orderData.shippedAt = new Date();
        orderData.save();

        var data = JSON.stringify(orderData);
        data = JSON.parse(data);

        res.status(200).send({
          status: 1,
          statusCode: 200,
          msg: "Now Order Status is Shipping !!!!",
          data: data,
        });
      } else {
        res.status(400).send({
          status: 0,
          statusCode: 400,
          msg: "Order Not Found",
        });
      }
    }
  };

  OrderDelivered = async (req, res, next) => {
    var errors = validationResult(req);
    if (!errors.isEmpty()) {
      errors = commonUtils.mergeErrors(errors.errors);
      throw new httpException(400, "Validation failed", {
        errors: errors,
      });
    } else {
      var orderId = req.query.orderId;
      var orderData = await db.order.findOne({ _id: orderId });

      if (orderData) {
        orderData.type = 5;
        orderData.deliveredAt = new Date();
        orderData.save();

        var data = JSON.stringify(orderData);
        data = JSON.parse(data);

        res.status(200).send({
          status: 1,
          statusCode: 200,
          msg: "Now Order Status is delivered !!",
          data: data,
        });
      } else {
        res.status(400).send({
          status: 0,
          statusCode: 400,
          msg: "Order Not Found",
        });
      }
    }
  };
  OrderReadyToPickup = async (req, res, next) => {
    var errors = validationResult(req);
    if (!errors.isEmpty()) {
      errors = commonUtils.mergeErrors(errors.errors);
      throw new httpException(400, "Validation failed", {
        errors: errors,
      });
    } else {
      var orderId = req.query.orderId;
      var orderData = await db.order.findOne({ _id: orderId });

      if (orderData) {
        orderData.type = 7;
        orderData.readyToPickUpedAt = new Date();
        orderData.save();

        var data = JSON.stringify(orderData);
        data = JSON.parse(data);

        res.status(200).send({
          status: 1,
          statusCode: 200,
          msg: "Now Order Status is ready to pickup !!",
          data: data,
        });
      } else {
        res.status(400).send({
          status: 0,
          statusCode: 400,
          msg: "Order Not Found",
        });
      }
    }
  };
  OrderPickupDone = async (req, res, next) => {
    var errors = validationResult(req);
    if (!errors.isEmpty()) {
      errors = commonUtils.mergeErrors(errors.errors);
      throw new httpException(400, "Validation failed", {
        errors: errors,
      });
    } else {
      var orderId = req.query.orderId;
      var orderData = await db.order.findOne({ _id: orderId });

      if (orderData) {
        orderData.type = 8;
        orderData.pickUpDonedAt = new Date();
        orderData.save();

        var data = JSON.stringify(orderData);
        data = JSON.parse(data);

        res.status(200).send({
          status: 1,
          statusCode: 200,
          msg: "Now Order Status is pickUp done !!",
          data: data,
        });
      } else {
        res.status(400).send({
          status: 0,
          statusCode: 400,
          msg: "Order Not Found",
        });
      }
    }
  };

  GetOrderStatus = async (req, res, next) => {
    var orderId = req.query.orderId;
    var orderData = await db.order.findOne({ _id: orderId });

    if (orderData) {
      var data = {
        statusType: orderData.type,
      };

      res.status(200).send({
        status: 1,
        statusCode: 200,
        msg: "Order Status Fetch Successfully!!!!",
        data: data,
      });
    } else {
      res.status(400).send({
        status: 0,
        statusCode: 400,
        msg: "Order Status Not Found",
      });
    }
  };

  UpdateOrderOpenStatus = async (req, res, next) => {
    var orderId = req.query.orderId;
    var orderData = await db.order.findOne({ _id: orderId });

    if (orderData) {
      await db.order.findByIdAndUpdate(orderId, { isOrderOpened: 1 });

      res.status(200).send({
        status: 1,
        statusCode: 200,
        msg: "Order Read Successfully!!!!",
      });
    } else {
      res.status(400).send({
        status: 0,
        statusCode: 400,
        msg: "Order  Not Found",
      });
    }
  };
}

module.exports = new orderController();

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

--------------
material table
---------------
steel,id
gold,id
titanium,id
platinium,id

----------
material table
---------



*/
