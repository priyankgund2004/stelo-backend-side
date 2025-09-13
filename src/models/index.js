const dbConfig = require("../config/db.config");
const mongoose = require("mongoose");

const db = {};

db.mongoose = mongoose;
db.url = dbConfig.url;

//login
db.user = require("./user.model.js")(mongoose);
db.userOtp = require("./user.otp.model.js")(mongoose);
//address
db.address = require("./address.model.js")(mongoose);
//category
db.category = require("./category.model.js")(mongoose);
//material
db.material = require("./material.model.js")(mongoose);
//chat
db.channel = require("./chat.chanel.model.js")(mongoose);
db.message = require("./chat.message.model.js")(mongoose);
db.userDevice = require("./user.device.model.js")(mongoose);
db.orderBill = require("./orderBill.model.js")(mongoose);
//order
db.order = require("./order.model.js")(mongoose);
db.counter = require("./counter.model.js")(mongoose);
db.item = require("./item.model.js")(mongoose);
//notification
db.notification = require("./notification.model.js")(mongoose);
//Query
db.queryOrder = require("./query.order.model.js")(mongoose);
db.queryItem = require("./query.item.model.js")(mongoose);

module.exports = db;
