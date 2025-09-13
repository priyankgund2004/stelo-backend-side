const jwt = require("jsonwebtoken");
const fs = require("fs");
const db = require("../../../models");
const path = require("path");
const dotenv = require("dotenv");
const { validationResult, body } = require("express-validator");
const commonUtils = require("../../../utils/common.utils");
const httpException = require("../../../utils/httpExeption.utils");
const generateOrderNumber = require("../../../utils/generateOrderNumber.utils");
const { log } = require("console");

dotenv.config();

class loginController {
  SignIn = async (req, res, next) => {
    var errors = validationResult(req);
    if (!errors.isEmpty()) {
      errors = commonUtils.mergeErrors(errors.errors);
      throw new httpException(400, "Validation Failed", {
        errors: errors,
      });
    } else {
      var input = req.body.emailOrPhone;
      var otp = 1234;

      //regex
      var emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      var mobileRegex = /^\d{10}$/;
      var status;
      var statusCode;
      var msg;
      // check the input is emil or not
      if (emailRegex.test(input)) {
        var checkData = await db.userOtp.findOne({
          email: input,
        });

        //delete exist email
        if (checkData) {
          await db.userOtp.deleteOne({
            email: input,
          });
        }

        // check user is active or not
        var availData = await db.user.findOne({
          email: input,
        });

        if (availData) {
          if (availData.isActive) {
            var data = await db.userOtp.create({
              email: input,
              otp: otp,
            });

            status = 1;
            statusCode = 200;
            msg = "Otp Sent Successfully!!";
          } else {
            status = 0;
            statusCode = 400;
            msg = "Your account has been blocked !!";
          }
        } else {
          var data = await db.userOtp.create({
            email: input,
            otp: otp,
          });

          status = 1;
          statusCode = 200;
          msg = "Otp Sent Successfully!!";
        }

        // check the input is mobile or not
      } else if (mobileRegex.test(input)) {
        var checkData = await db.userOtp.findOne({
          mobile: input,
        });

        //if the mobile is alredy used then delete the mobile from otp and restore mobile and otp
        if (checkData) {
          await db.userOtp.deleteOne({
            mobile: input,
          });
        }

        // check user is active or not
        var availData = await db.user.findOne({
          mobile: input,
        });

        if (availData) {
          if (availData.isActive) {
            var data = await db.userOtp.create({
              mobile: input,
              otp: otp,
            });

            status = 1;
            statusCode = 200;
            msg = "Otp Sent Successfully!!";
          } else {
            status = 0;
            statusCode = 400;
            msg = "Your account has been blocked !!";
          }
        } else {
          var data = await db.userOtp.create({
            mobile: input,
            otp: otp,
          });

          status = 1;
          statusCode = 200;
          msg = "Otp Sent Successfully!!";
        }
      } else {
        throw new httpException(400, "Invalid email or mobile number");
      }
      return res.status(200).send({
        status: status,
        statusCode: statusCode,
        msg: msg,
      });
    }
  };

  OtpVerify = async (req, res, next) => {
    var errors = validationResult(req);
    if (!errors.isEmpty()) {
      errors = commonUtils.mergeErrors(errors.errors);
      throw new httpException(400, "Validation Failed", {
        errors: errors,
      });
    } else {
      // await generateOrderNumber.queryCounter();
      var { otp } = req.body;
      var input = req.body.emailOrPhone;
      var emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      var mobileRegex = /^\d{10}$/;
      var checkData = null;
      if (emailRegex.test(input)) {
        checkData = await db.userOtp.findOne({
          email: input,
          otp: otp,
        });
      } else if (mobileRegex.test(input)) {
        checkData = await db.userOtp.findOne({
          mobile: input,
          otp: otp,
        });
      }

      //data not found in table then below
      if (!checkData) {
        return res.status(400).send({
          status: 0,
          statusCode: 400,
          msg: "Incorrect Otp ",
        });
      }

      //generate token

      // save the mobile or email in user table

      var isInputExist;
      var status;
      var userData;

      if (checkData) {
        if (emailRegex.test(input)) {
          isInputExist = await db.user.findOne({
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
        } else if (mobileRegex.test(input)) {
          isInputExist = await db.user.findOne({
            mobile: input,
          });

          if (isInputExist) {
            status = 200;
          }
          if (!isInputExist) {
            userData = await db.user.create({
              mobile: input,
            });
            status = 201;
          }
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
          avtar: data.avtar,
          userType: data.userType,
          isGstVerified: data.isGstVerified,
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

        var secretKey = process.env.SECRET_KEY || "";
        var expireTime = 24 * 30 * 365 * 2;
        const clientIP = req.connection.remoteAddress;

        const userDevice = new db.userDevice({
          userId: allData.id,
          ipAddress: clientIP,
        });
        await userDevice.save();

        var payload = {
          emailOrPhone: input,
          userId: allData.id,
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
  UserUpdate = async (req, res, next) => {
    var errors = validationResult(req);
    if (!errors.isEmpty()) {
      errors = commonUtils.mergeErrors(errors.errors);
      throw new httpException(400, "Validation failed", {
        errors: errors,
      });
    } else {
      var currentUser = req.currentUser;

      var user = await db.user.findOne({
        _id: currentUser._id,
      });
      console.log("user", user);

      if (user) {
        (user.email = currentUser.email),
          (user.mobile = currentUser.mobile || user.mobile),
          (user.avtar = req.body.avtar || user.avtar),
          (user.firstName = req.body.firstName || user.firstName),
          (user.lastName = req.body.lastName || user.lastName);
        await user.save();

        var data = JSON.stringify(user);
        data = JSON.parse(data);

        var allData = {
          id: data.id,
          mobile: data.mobile,
          email: data.email,
          firstName: data.firstName,
          avtar: data.avtar,
          lastName: data.lastName,
          userType: data.userType,
          gstDetails:
            currentUser.gst == "" && currentUser.companyName == ""
              ? null
              : {
                  gst: data.gst,
                  companyName: data.companyName,
                },
          createdAt: data.createdAt,
          updatedAt: data.updatedAt,
        };

        res.status(200).send({
          status: 1,
          statusCode: 200,
          msg: "User edit successfully.",
          data: allData,
        });
      } else {
        res.status(400).send({
          status: 1,
          statusCode: 400,
          msg: "User Not Found.",
        });
      }
    }
  };

  RemoveAvtar = async (req, res, next) => {
    var currentUser = req.currentUser;

    await db.user.updateOne({ _id: currentUser._id }, { $set: { avtar: "" } });

    var user = await db.user.findOne({
      _id: currentUser._id,
    });

    var data = JSON.stringify(user);
    data = JSON.parse(data);

    var allData = {
      id: data.id,
      mobile: data.mobile,
      email: data.email,
      firstName: data.firstName,
      avtar: data.avtar,
      lastName: data.lastName,
      userType: data.userType,
      gstDetails:
        currentUser.gst == "" && currentUser.companyName == ""
          ? null
          : {
              gst: data.gst,
              companyName: data.companyName,
            },
      createdAt: data.createdAt,
      updatedAt: data.updatedAt,
    };

    // res.send({ imageName: req.file.filename });
    return res.status(200).send({
      status: 1,
      statusCode: 200,
      msg: "Profile picture has been removed successfully!",
      data: allData,
    });
  };

  GetProfile = async (req, res, next) => {
    var currentUser = req.currentUser;
    console.log("currentUser", currentUser);

    var user = await db.user.findOne({
      _id: currentUser._id,
    });
    console.log("user", user);

    if (!user) {
      return res.status(400).send({ message: "No user found!!" });
    }

    var data = JSON.stringify(user);
    data = JSON.parse(data);

    var allData = {
      id: data.id,
      mobile: data.mobile,
      email: data.email,
      firstName: data.firstName,
      avtar: data.avtar,
      lastName: data.lastName,
      userType: data.userType,
      isGstVerified: data.isGstVerified,
      gstDetails:
        currentUser.gst == "" && currentUser.companyName == ""
          ? null
          : {
              gst: data.gst,
              companyName: data.companyName,
            },
      createdAt: data.createdAt,
      updatedAt: data.updatedAt,
    };

    // res.send({ imageName: req.file.filename });
    return res.status(200).send({
      status: 1,
      statusCode: 200,
      msg: "User profile getting successfully!",
      data: allData,
    });
  };

  UploadAvtar = async (req, res, next) => {
    if (!req.file) {
      return res.status(400).send({ message: "No file uploaded." });
    }

    var currentUser = req.currentUser;

    var user = await db.user.findOne({
      _id: currentUser._id,
    });
    console.log("user", user);

    if (user) {
      (user.avtar = req.file.filename || user.avtar), await user.save();
    }
    var data = JSON.stringify(user);
    data = JSON.parse(data);

    var allData = {
      id: data.id,
      mobile: data.mobile,
      email: data.email,
      firstName: data.firstName,
      avtar: data.avtar,
      lastName: data.lastName,
      userType: data.userType,
      gstDetails:
        currentUser.gst == "" && currentUser.companyName == ""
          ? null
          : {
              gst: data.gst,
              companyName: data.companyName,
            },
      createdAt: data.createdAt,
      updatedAt: data.updatedAt,
    };

    // res.send({ imageName: req.file.filename });
    return res.status(201).send({
      status: 1,
      statusCode: 201,
      msg: "Image Uploaded successfully!",
      data: allData,
    });
  };

  GstUpdate = async (req, res, next) => {
    var errors = validationResult(req);
    if (!errors.isEmpty()) {
      errors = commonUtils.mergeErrors(errors.errors);
      throw new httpException(400, "Validation failed", {
        errors: errors,
      });
    } else {
      var currentUser = req.currentUser;

      var userData = await db.user.findOne({
        _id: currentUser._id,
      });

      if (userData) {
        userData.gst = req.body.gst || "";
        userData.companyName = req.body.companyName || "";
        userData.save();

        var data = JSON.stringify(userData);
        data = JSON.parse(data);

        var allData = {
          id: data.id,
          mobile: data.mobile,
          email: data.email,
          firstName: data.firstName,
          lastName: data.lastName,
          avtar: data.avtar,
          userType: data.userType,
          gstDetails: {
            gst: data.gst,
            companyName: data.companyName,
          },
          createdAt: data.createdAt,
          updatedAt: data.updatedAt,
        };

        res.status(200).send({
          status: 1,
          statusCode: 200,
          msg: "GST Number Added",
          data: allData,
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

  UserStatusCount = async (req, res, next) => {
    try {
      const userId = req.currentUser._id;
      // console.log(userId)

      const getNotification = await db.notification.countDocuments({
        isRead: 0,
        userId,
      });

      // console.log("count notification", getNotification);

      var data = {
        notificationWithoutReadMsg: getNotification,
      };
      res.status(200).json({
        msg: "status fetched  successfully",
        type: "sucess",
        status: 1,
        statusCode: 200,
        data: data,
      });
    } catch (error) {
      // Handle any errors that occur during the process
      next(error);
    }
  };
}

module.exports = new loginController();
