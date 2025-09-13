const jwt = require("jsonwebtoken");
const mongoose = require("mongoose");
const fs = require("fs");
const db = require("../../../models");
const path = require("path");
const dotenv = require("dotenv");
const { validationResult, body } = require("express-validator");
const commonUtils = require("../../../utils/common.utils");
const httpException = require("../../../utils/httpExeption.utils");
const { log } = require("console");
const { stringify } = require("querystring");
const { type } = require("os");
dotenv.config();

class notificationController {
  StoreNotification = async (req, res, next) => {
    try {
      var orderId = req.query.orderId;

      var orderDetails = await db.order.findOne({ _id: orderId });
      // console.log("Store Notification Order Data.....", orderDetails);

      if (orderDetails) {
        //delete the notification for same order say only last added notification for that order if we have to add new notification for that order we ave to delete previous noti..
        var orderData = await db.notification.findOne({ orderId: orderId });
        if (orderData) {
          await db.notification.deleteOne({ orderId: orderId });
        }
        //when we update the order then we update the field 'updateOrder' to 1 so we can know the order is updated so we have to store updated order notification data and when we chnaged a "updateOrder" then we call this api to addd notification in notification table
        if (orderDetails.updatedOrder === 1) {
          // console.log("call updated ordr portion......");

          var notificationDetails = await db.notification.create({
            orderId: orderId,
            userId: orderDetails.userId,
            title: "Order Updated",
            description: "Waiting for your approval",
            notifyType: 2,
            isAprroveOrder: -1,
          });
          // Why we chnaged the updatedOrder value 0 ? Here we add notitfication for "order is updated" so the user is either approve that updated order or desapprove that order. so when we update order then the notification is sent to that user and we update that value to 0 . Only because if user is order approve then we have to directly accept the order and if not then we have to reject the order. so from user side we have 2 API for approve-updated-order and disapprove-updated-order .if user is approve order then we call this api in that approve-order api and we chnaged a type of that order to 2 so when we call this api from approve-updated-order api so they can check the condition and accept order and delete the "updated order" notification and same for disapprove order .
          if (orderDetails) {
            orderDetails.updatedOrder = 0;
            orderDetails.save();
          }
        } else if (orderDetails.updatedOrder === 0) {
          // console.log("call acept/reject ordr portion......");

          if (orderDetails.type == 2) {
            var title = "Approved";
            var description = `Your Order name ${orderDetails.orderName} has been approved!!`;
            var notifyType = 1;
          } else if (orderDetails.type == 0) {
            // console.log("call Disapproved ordr portion......");

            var title = "Disapproved";
            var description = `Your Order name ${orderDetails.orderName} has been disapproved!!`;
            var notifyType = 0;
          }

          var notificationDetails = await db.notification.create({
            orderId: orderDetails._id,
            userId: orderDetails.userId,
            title: title,
            description: description,
            notifyType: notifyType,
            isAprroveOrder: null,
          });

          return res.status(201).send({
            status: 1,
            statusCode: 201,
            msg: "Notification Store Successfully!!",
            data: notificationDetails,
          });
        }
      } else {
        return res.status(400).send({
          status: 0,
          statusCode: 400,
          msg: "Notification Not Store For This Order!!",
        });
      }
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

  OrderStatusNotification = async (req, res, next) => {
    const { orderId, statusType } = req.query; // 'field' should be 'shipping', 'readyToShip', or 'delivered'

    // const orderObjectId = new mongoose.Types.ObjectId(orderId);
    console.log("Order ID:- ", orderId);

    const statusMsg =
      statusType == 1
        ? "ready to ship"
        : statusType == 2
        ? "shipping"
        : statusType == 3
        ? "delivered"
        : statusType == 4
        ? "ready to pickup"
        : "pickup done";

    console.log("Status Message", statusMsg);

    if (!statusType) {
      return res.status(400).json({ message: "Invalid field to update" });
    }

    var orderData = await db.order.findById(orderId);
    // console.log("Order Data", orderData);

    try {
      if (!orderData) {
        return res.status(404).json({ message: "Order not found" });
      } else {
        const orderNotification = await db.notification.findOneAndUpdate(
          { orderId: orderId }, // Find the order by orderId
          {
            isAprroveOrder: null,
            isRead: 0,
            title: "Order status updated!!!",
            description: `Your status of the order ${orderData.orderName} has been updated to ${statusMsg}`,
            notifyType: 3,
          }, // Update the specified field to 1
          { new: true } // Return the updated document
        );

        res
          .status(200)
          .json({ message: `updated successfully`, orderNotification });
      }
    } catch (error) {
      console.error(error);
      res.status(500).json({ message: "Internal Server Error" });
    }
  };
}

module.exports = new notificationController();
