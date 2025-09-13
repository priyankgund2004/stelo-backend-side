const mongoose = require("mongoose");
const crypto = require("crypto");
const { validationResult } = require("express-validator");
const jwt = require("jsonwebtoken");
const dotenv = require("dotenv");
const axios = require("axios");
const fs = require("fs");
const commonUtils = require("../../../utils/common.utils");
const httpException = require("../../../utils/httpExeption.utils");
const db = require("../../../models");
const { log } = require("console");
dotenv.config();

class chatController {
  CreateAddress = async (req, res, next) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        const mergedErrors = commonUtils.mergeErrors(errors.errors);
        throw new httpException(400, "Validation failed", {
          errors: mergedErrors,
        });
      } else {
        const userId = req.currentUser._id;
        // console.log(userId)

        const address_detail = await db.address.find({
          userId: userId,
        });

        if (address_detail.length === 0) {
          const addressDetails = await db.address.create({
            userId: userId,
            contactPerson: req.body.contactPerson,
            addressTitle: req.body.addressTitle,
            addressLine1: req.body.addressLine1,
            addressLine2: req.body.addressLine2,
            city: req.body.city,
            pincode: req.body.pincode,
            isDefault: true,
            state: req.body.state,
            country: req.body.country,
          });

          res.status(201).json({
            msg: "Address stored successfully",
            type: "sucess",
            status: 1,
            statusCode: 201,
            data: addressDetails,
          });
        } else {
          const addressDetails = await db.address.create({
            userId: userId,
            contactPerson: req.body.contactPerson,
            addressTitle: req.body.addressTitle,
            addressLine1: req.body.addressLine1,
            addressLine2: req.body.addressLine2,
            city: req.body.city,
            pincode: req.body.pincode,
            isDefault: false,
            state: req.body.state,
            country: req.body.country,
          });

          res.status(201).json({
            msg: "Address stored successfully",
            type: "sucess",
            status: 1,
            statusCode: 201,
            data: addressDetails,
          });
        }
      }
    } catch (error) {
      // Handle any errors that occur during the process
      next(error);
    }
  };

  EditAddress = async (req, res, next) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        const mergedErrors = commonUtils.mergeErrors(errors.errors);
        throw new httpException(400, "Validation failed", {
          errors: mergedErrors,
        });
      } else {
        const userId = req.currentUser._id;
        // console.log(req.body.addressId)

        const addressDetails = await db.address.findOne({
          _id: req.body.addressId,
        });

        // console.log(addressDetails);

        if (addressDetails) {
          addressDetails.contactPerson =
            req.body.contactPerson || addressDetails.contactPerson;

          addressDetails.addressTitle =
            req.body.addressTitle || addressDetails.addressTitle;

          addressDetails.addressLine1 =
            req.body.addressLine1 || addressDetails.addressLine1;

          addressDetails.addressLine2 =
            req.body.addressLine2 || addressDetails.addressLine2;

          addressDetails.city = req.body.city || addressDetails.city;
          addressDetails.state = req.body.state || addressDetails.state;

          addressDetails.country = req.body.country || addressDetails.country;

          addressDetails.pincode = req.body.pincode || addressDetails.pincode;

          await addressDetails.save();

          res.status(200).json({
            msg: "Address updated successfully",
            type: "sucess",
            status: 1,
            statusCode: 201,
            data: addressDetails,
          });
        } else {
          res.status(400).json({
            msg: "Address not found for updation ",
            type: "error",
            status: 0,
            statusCode: 400,
          });
        }

        // const addressDetails = await db.address.create({
        //   userId: userId,
        //   addressLine1: req.body.addressLine1,
        //   addressLine2: req.body.addressLine2,
        //   city: req.body.city,
        //   pincode: req.body.pincode,
        //   state: req.body.state,
        //   country: req.body.country,
        // });

        res.status(201).json({
          msg: "Address stored successfully",
          type: "sucess",
          status: 1,
          statusCode: 201,
          data: addressDetails,
        });
      }
    } catch (error) {
      // Handle any errors that occur during the process
      next(error);
    }
  };

  GetAddress = async (req, res, next) => {
    try {
      const userId = req.currentUser._id;
      // console.log(userId)

      const addressDetails = await db.address
        .find({
          userId: userId,
        })
        .populate("userId");

      // console.log(addressDetails)

      var datas = JSON.stringify(addressDetails);
      datas = JSON.parse(datas);

      // contactPerson: req.body.contactPerson,
      // addressTitle: req.body.addressTitle,

      var data = datas.map((address) => ({
        addressId: address.id,
        userId: address.userId.id,
        companyName: address.userId.companyName,
        contactPerson: address.contactPerson,
        addressTitle: address.addressTitle,
        addressLine1: address.addressLine1,
        addressLine2: address.addressLine2,
        city: address.city,
        state: address.state,
        country: address.country,
        pincode: address.pincode,
        isDefault: address.isDefault,
      }));

      res.status(200).json({
        msg: "Address fetched  successfully",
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

  DeleteAddress = async (req, res, next) => {
    try {
      const userId = req.currentUser._id;
      const { addressId } = req.query;
      // console.log(userId)

      const deletedDetail = await db.address.deleteOne({
        _id: addressId,
      });

      if (deletedDetail.deletedCount === 0) {
        return res.status(400).send({
          type: "error",
          status: 400,
          message: "Address details not found for deletion.",
        });
      }

      res.status(200).json({
        msg: "Address deleted successfully!!",
        type: "sucess",
        status: 1,
        statusCode: 200,
      });
    } catch (error) {
      // Handle any errors that occur during the process
      next(error);
    }
  };

  setDefaultAddress = async (req, res, next) => {
    var { addressId } = req.query;
    const userId = req.currentUser._id;
    // console.log("current user",userId)
    var addressFalse = await db.address.updateMany(
      { userId: userId },
      { $set: { isDefault: false } }
    );

    // console.log(addressFalse);
    var address_detail = await db.address.findOne({
      _id: addressId,
      userId: userId,
    });

    // console.log(address_detail);

    if (address_detail) {
      address_detail.isDefault = true;
      await address_detail.save();

      res.status(200).send({
        type: "success",
        status: 200,
        message: "Address set as default.",
        data: address_detail,
      });
    } else {
      res.status(400).send({
        type: "error",
        status: 400,
        message: "Entered address is  not for this User.",
      });
    }
  };
}

module.exports = new chatController();
