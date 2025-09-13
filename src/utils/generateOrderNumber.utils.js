const db = require("../models");

exports.counter = async () => {
  const orderCounter = await db.counter.findOneAndUpdate(
    { name: "orderNumber" },
    { $inc: { count: 1 } },
    { new: true, upsert: true }
  );

  const paddedNum = orderCounter.count.toString().padStart(9, "0");

  return `#${paddedNum}`;

  // var prefix = "#";
  // var counter = 1;

  // const data = await db.order.find({}).sort({ createdAt: 1 });
  // console.log("data from fn", data.length);

  // for (let order of data) {
  //   var paddedNumber = counter.toString().padStart(9, "0"); // e.g., "000000001"
  //   var orderNumber = prefix + paddedNumber;
  //   console.log("OrderNumber.......", orderNumber);

  //   const result = await db.order.findByIdAndUpdate(
  //     order._id,
  //     {
  //       $set: { orderNumber: orderNumber },
  //     },
  //     { new: true }
  //   );

  //   console.log("result..", result);
  //   counter++;
  // }
};

exports.queryCounter = async () => {
  const orderCounter = await db.counter.findOneAndUpdate(
    { name: "queryNumber" },
    { $inc: { count: 1 } },
    { new: true, upsert: true }
  );

  const paddedNum = orderCounter.count.toString().padStart(9, "0");

  return `#QRY${paddedNum}`;

  // var prefix = "#QRY";
  // var counter = 1;

  // const data = await db.queryOrder.find({}).sort({ createdAt: 1 });
  // console.log("data from fn", data.length);

  // for (let order of data) {
  //   var paddedNumber = counter.toString().padStart(9, "0"); // e.g., "000000001"
  //   var queryNumber = prefix + paddedNumber;
  //   console.log("queryNumber.......", queryNumber);

  //   const result = await db.queryOrder.findByIdAndUpdate(
  //     order._id,
  //     {
  //       $set: { queryNumber: queryNumber },
  //     },
  //     { new: true }
  //   );

  //   console.log("result..", result);
  //   counter++;
  // }
};
