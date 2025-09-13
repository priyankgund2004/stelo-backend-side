const jwt = require("jsonwebtoken");
const fs = require("fs");
const axios = require("axios");
const db = require("../../../models");
const path = require("path");
const dotenv = require("dotenv");
const { validationResult, body } = require("express-validator");
const commonUtils = require("../../../utils/common.utils");
const httpException = require("../../../utils/httpExeption.utils");
const { log } = require("console");
dotenv.config();

class notificationController {
  //Get Notification By UserId
  GetNotification = async (req, res, next) => {
    try {
      var currentUser = req.currentUser._id;
      // console.log("current user",currentUser._id)

      // var userId = req.query.userId;
      var notifyData = await db.notification.find({
        userId: currentUser,
      });

      var data = JSON.stringify(notifyData);
      data = JSON.parse(data);

      var Alldata = data.map((item) => ({
        id: item.id,
        orderId: item.orderId,
        title: item.title,
        description: item.description,
        notifyType: item.notifyType,
        isRead: item.isRead,
        createdAt: item.createdAt,
      }));
      return res.status(200).send({
        status: 1,
        statusCode: 200,
        msg: "Notifications Fetched  Successfully !!",
        data: Alldata,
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

  ApproveUpdatedItem = async (req, res, next) => {
    try {
      var orderId = req.query.orderId;
      // var notifyData = await db.notification.findOne({
      //   _id: notifyId,
      // });
      // console.log("Notify Data....", notifyData);

      var orderData = await db.order.findOne({
        _id: orderId,
      });
      if (orderData) {
        // console.log("Order Data....", orderData);

        if (orderData) {
          orderData.isAccept = 1;
          // orderData.type = 1;
          orderData.type = 2; // we make flag value 2 because when order accepted then the order is going to processing directly so we have to make it 2 instead of 1
          orderData.acceptedAt = new Date();
          orderData.processedAt = new Date();
          await orderData.save();
        }

        //Here 2 api for one is localhost and live api. We have use 2 database for local and live . So when we use local code then we have to use base_url either server_url. If we use alternate url for each other so we have to face conflict.
        var base_url = process.env.BASE_URL;

        var storeNotifyOrderApi = `${base_url}/api/admin/store-notification-admin`;

        // console.log(storeNotifyOrderApi);

        const response = await axios.get(
          `${storeNotifyOrderApi}?orderId=${orderId}`
        ); // Simple GET request
        // console.log("api response", response);

        return res.status(200).send({
          status: 1,
          statusCode: 200,
          msg: "Approved updated Order Successfully !!",
          // data: Alldata,
        });
      } else {
        return res.status(200).send({
          status: 1,
          statusCode: 200,
          msg: "This Notification Not Found !! !!",
          // data: Alldata,
        });
      }
    } catch (error) {
      console.error("Error fetching  When Update Order  !!:", error);
      return res.status(500).send({
        status: 0,
        statusCode: 500,
        msg: "Server Error",
        error: error.message,
      });
    }
  };

  DisapproveUpdatedItem = async (req, res, next) => {
    try {
      var orderId = req.query.orderId;
      

      var orderData = await db.order.findOne({
        _id: orderId,
      });
      if (orderData) {
        // console.log("Notify Data....", orderData);

        if (orderData) {
          orderData.isAccept = 0;
          orderData.rejectedAt = new Date();
          orderData.type = 0;
          orderData.cancelOrderNote =
            "The updated order items did not meet the user's requirements.";
          await orderData.save();
        }

        var base_url = process.env.BASE_URL;

        var storeNotifyOrderApi = `${base_url}/api/admin/store-notification-admin`;

        // console.log(storeNotifyOrderApi);

        const response = await axios.get(
          `${storeNotifyOrderApi}?orderId=${orderId}`
        ); // Simple GET request
        // console.log("api response", response);

        return res.status(200).send({
          status: 1,
          statusCode: 200,
          msg: "Disapproved updated Order Successfully !!",
          // data: Alldata,
        });
      } else {
        return res.status(200).send({
          status: 1,
          statusCode: 200,
          msg: "This Notification Not Found !! !!",
          // data: Alldata,
        });
      }
    } catch (error) {
      console.error("Error fetching  When Update Order  !!:", error);
      return res.status(500).send({
        status: 0,
        statusCode: 500,
        msg: "Server Error",
        error: error.message,
      });
    }
  };

  MarkAsReadNotification = async (req, res, next) => {
    try {
      var notifyId = req.query.notifyId;
      var notifyData = await db.notification.findOne({
        _id: notifyId,
      });

      if (notifyData) {
        notifyData.isRead = 1;
        await notifyData.save();

        return res.status(200).send({
          status: 1,
          statusCode: 200,
          msg: "Notification is mark as read Successfully !!",
          data: notifyData,
        });
      } else {
        return res.status(200).send({
          status: 1,
          statusCode: 200,
          msg: "This Notification Not Found !! !!",
          // data: Alldata,
        });
      }
    } catch (error) {
      console.error("Error fetching  When Update Order  !!:", error);
      return res.status(500).send({
        status: 0,
        statusCode: 500,
        msg: "Server Error",
        error: error.message,
      });
    }
  };
}

module.exports = new notificationController();

/*  */
/*  */
/*    */

/* ek kam krish ?? */
