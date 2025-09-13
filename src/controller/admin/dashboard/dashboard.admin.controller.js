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

class dashboardController {
  OtpSendAdmin = async (req, res, next) => {
    var errors = validationResult(req);
    if (!errors.isEmpty()) {
      errors = commonUtils.mergeErrors(errors.errors);
      throw new httpException(400, "Validation Failed", {
        errors: errors,
      });
    } else {
      var input = req.body.email;
      var otp = 2024;

      var checkData = await db.userOtp.findOne({
        email: input,
      });
      if (checkData) {
        await db.userOtp.deleteOne({
          email: input,
        });
        var data = await db.userOtp.create({
          email: input,
          otp: otp,
        });

        return res.status(200).send({
          status: 1,
          statusCode: 200,
          msg: "OTP Sent Successfully",
        });
      } else {
        throw new httpException(400, "Invalid email or mobile number");
      }
    }
  };
  
  OtpVerifyAdmin = async (req, res, next) => {
    var errors = validationResult(req);
    if (!errors.isEmpty()) {
      errors = commonUtils.mergeErrors(errors.errors);
      throw new httpException(400, "Validation Failed", {
        errors: errors,
      });
    } else {
      var { otp } = req.body;
      var input = req.body.email;

      var checkData = await db.userOtp.findOne({
        email: input,
        otp: otp,
      });

      //data not found in table then below
      if (!checkData) {
        return res.status(400).send({
          status: 0,
          statusCode: 400,
          msg: "Incorrect Otp ",
        });
      }

      // save the mobile or email in user table

      if (checkData) {
        var isInputExist = await db.user.findOne({
          email: input,
        });
        if (isInputExist) {
          status = 200;
        }
        if (!isInputExist) {
          userData = await db.user.create({
            email: input,
          });
          var status = 201;
        }

        var data = isInputExist ? isInputExist : userData;
        var data = JSON.stringify(data);
        data = JSON.parse(data);

        var allData = {
          id: data.id,
          mobile: data.mobile,
          email: data.email,
          firstName: data.firstName,
          lastName: data.lastName,
          userType: data.userType,
          gstDetails:
            data.gst == "" && data.companyName == ""
              ? null
              : {
                  gst: data.gst,
                  companyName: data.companyName,
                },
          createdAt: data.createdAt,
          updatedAt: data.updatedAt,
        };

        //generate token
        var secretKey = process.env.SECRET_KEY || "";
        var expireTime = 24 * 30 * 365 * 2;
        const clientIP = req.connection.remoteAddress;

        const userDevice = new db.userDevice({
          userId: data.id,
          ipAddress: clientIP,
        });
        await userDevice.save();

        var payload = {
          email: input,
          userId: data.id,
          userDeviceId: userDevice._id,
        };

        var token = jwt.sign(payload, secretKey, {
          expiresIn: expireTime + "h",
        });

        return res.status(status).send({
          status: 1,
          statusCode: status,
          token: token,
          msg: "OTP Matched",
          data: allData,
        });
      }
    }
  };

  GetUser = async (req, res, next) => {
    var errors = validationResult(req);
    if (!errors.isEmpty()) {
      errors = commonUtils.mergeErrors(errors.errors);
      throw new httpException(400, "Validation failed", {
        errors: errors,
      });
    } else {
      var userData = await db.user.find({
        userType: 1,
      });

      if (userData) {
        var data = JSON.stringify(userData);
        data = JSON.parse(data);

        var allData = data.map((item) => ({
          id1: item.id,
          id2: item.id,
          mobile: item.mobile,
          email: item.email,
          firstName: item.firstName,
          lastName: item.lastName,
          userType: item.userType,
          companyName: item.companyName,
          gst: item.gst,
          isGstVerified: item.isGstVerified,
          isOnline: item.isOnline,
          lastOnlineTime: item.lastOnlineTime,
          isActive: item.isActive,
          createdAt: item.createdAt,
        }));

        res.status(200).send({
          status: 1,
          statusCode: 200,
          msg: "User Get Successfully!!",
          data: allData,
        });
      } else {
        res.status(400).send({
          status: 0,
          statusCode: 400,
          msg: "User Not Found !!",
        });
      }
    }
  };

  UnblockUser = async (req, res, next) => {
    var userId = req.query.userId;
    var userData = await db.user.findOne({ _id: userId });

    if (userData) {
      userData.isActive = true;
      userData.save();

      res.status(200).send({
        status: 1,
        statusCode: 200,
        msg: "User Unblocked Successfully!!",
      });
    } else {
      res.status(400).send({
        status: 0,
        statusCode: 400,
        msg: "User Not Found",
      });
    }
  };

  BlockUser = async (req, res, next) => {
    var userId = req.query.userId;
    var userData = await db.user.findOne({ _id: userId });

    if (userData) {
      userData.isActive = false;
      userData.save();

      res.status(200).send({
        status: 1,
        statusCode: 200,
        msg: "User Blocked Successfully!!",
      });
    } else {
      res.status(400).send({
        status: 0,
        statusCode: 400,
        msg: "User Not Found",
      });
    }
  };

  ApproveGstStatus = async (req, res, next) => {
    var errors = validationResult(req);
    if (!errors.isEmpty()) {
      errors = commonUtils.mergeErrors(errors.errors);
      throw new httpException(400, "Validation failed", {
        errors: errors,
      });
    } else {
      var userId = req.query.userId;
      var userData = await db.user.findOne({ _id: userId });

      if (userData) {
        userData.isGstVerified = 1;
        userData.save();

        var data = JSON.stringify(userData);
        data = JSON.parse(data);

        res.status(200).send({
          status: 1,
          statusCode: 200,
          msg: "Gst Status Approved Successfully!!",
          data: data,
        });
      } else {
        res.status(400).send({
          status: 0,
          statusCode: 400,
          msg: "User Not Found",
        });
      }
    }
  };

  DisapproveGstStatus = async (req, res, next) => {
    var errors = validationResult(req);
    if (!errors.isEmpty()) {
      errors = commonUtils.mergeErrors(errors.errors);
      throw new httpException(400, "Validation failed", {
        errors: errors,
      });
    } else {
      var userId = req.query.userId;
      var userData = await db.user.findOne({ _id: userId });

      if (userData) {
        userData.isGstVerified = 0;
        userData.save();

        var data = JSON.stringify(userData);
        data = JSON.parse(data);

        res.status(200).send({
          status: 1,
          statusCode: 200,
          msg: "Gst Status Disapproved Successfully!!",
          data: data,
        });
      } else {
        res.status(400).send({
          status: 0,
          statusCode: 400,
          msg: "User Not Found",
        });
      }
    }
  };
}

module.exports = new dashboardController();

/* 

    user login :- otp sent , token generate & set in header , user update using token 
    admin login:- otp sent , token generate & set in header , 

*/
