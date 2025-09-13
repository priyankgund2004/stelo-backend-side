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
  CreateChannel = async (req, res, next) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        const mergedErrors = commonUtils.mergeErrors(errors.errors);
        throw new httpException(400, "Validation failed", {
          errors: mergedErrors,
        });
      } else {
        const { userId, adminId } = req.body;
        let statusCode = 200;
        let channel = await db.channel.findOne({
          participants: { $all: [userId, adminId] },
        });

        if (!channel) {
          statusCode = 201;
          // Create a new channel
          channel = await db.channel.create({
            participants: [userId, adminId],
          });
        }

        return res.status(statusCode).send({
          statusCode: statusCode,
          status: 1,
          message: "Channel fetched successfully",
          channel,
        });
      }
    } catch (error) {
      console.error("Error fetching/creating channel:", error);
      return res.status(500).send({
        status: 0,
        message: "Server error",
      });
    }
  };

  AddMessage = async (req, res, next) => {
    const { channelId, senderId, message, queryId, type } = req.body;
    try {
      const newMessage = await db.message.create({
        channelId,
        queryId,
        senderId,
        message,
        type,
      });

      // Optionally update the channel's last message
      await db.channel.findByIdAndUpdate(channelId, {
        lastMessage: message,
        lastMessageTime: new Date(),
      });

      if (type === 1) {
        const query = await db.queryOrder.findById(queryId);

        if (query && query.isReplied !== 1) {
          // Update `isReplied` to 1 only if it was previously 0 or undefined
          await db.queryOrder.findByIdAndUpdate(queryId, {
            isReplied: 1,
            repliedAt: new Date(),
          });
        }
      }

      return res.status(201).send({
        statusCode: 201,
        status: 1,
        message: "Message sent successfully",
        data: newMessage,
      });
    } catch (error) {
      console.error("Error adding message:", error);
      return res.status(500).send({
        status: 0,
        message: "Server error",
      });
    }
  };

  GetMessage = async (req, res, next) => {
    const { queryId } = req.query;

    try {
      const messages = await db.message
        .find({ queryId })
        .sort({ timestamp: 1 });

      return res.status(200).send({
        statusCode: 200,
        status: 1,
        message: "Messages fetched successfully",
        data: messages,
      });
    } catch (error) {
      console.error("Error fetching messages:", error);
      return res.status(500).send({
        statusCode: 500,
        status: 0,
        message: "Server error",
      });
    }
  };

  QueryImgUpload = (req, res, next) => {
    if (!req.file) {
      return res.status(400).send({ message: "No file uploaded." });
    }
    res.send({ imageName: req.file.filename });
  };
}

module.exports = new chatController();

/* 
thakor amaratji bhagaji
*/
