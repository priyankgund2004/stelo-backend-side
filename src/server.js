const express = require("express");
const cors = require("cors");
const path = require("path");
const db = require("./models");
const errorMiddleware = require("./middleware/error.middleware");
const httpException = require("./utils/httpExeption.utils");
const http = require("http"); // Import the http module
const socketIo = require("socket.io"); // Import and initialize Socket.IO for real-time communication
const authSocket = require("./middleware/socket.auth.middleware");

const jwt = require("jsonwebtoken"); // Import JSON Web Token library

const app = express();
require("dotenv").config();

// build in middeware
app.use(express.json());
app.use(cors());
app.options("*", cors());

app.use(express.static(path.join(__dirname, "../public")));

db.mongoose
  .connect(db.url)
  .then(() => {
    console.log("Connected to the database 🔗🔗🔗!");
  })
  .catch((err) => {
    console.log("Cannot connect to the database!", err);
    process.exit();
  });

//users routes
app.use("/api/user", require("./routes/user/login/login.route"));
app.use("/api/order", require("./routes/user/order/order.route"));
app.use(
  "/api/notification",
  require("./routes/user/notification/notification.route")
);
app.use("/api/address", require("./routes/user/address/address.route"));
app.use("/api/query", require("./routes/user/query/query.route"));

//chat routes
app.use("/api/admin", require("./routes/user/chat/chat.route"));

//admin routes
app.use("/api/admin", require("./routes/admin/dashboard/dashboard.route"));
app.use("/api/admin", require("./routes/admin/category/category.route"));
app.use("/api/admin", require("./routes/admin/order/order.admin.route"));
app.use("/api/admin", require("./routes/admin/material/materials.admin.route"));
app.use(
  "/api/admin",
  require("./routes/admin/notification/notification.admin.route")
);
app.use("/api/admin", require("./routes/admin/query/query.admin.route"));

app.use(errorMiddleware);

app.get("/refresh", (req, res) => {
  res.send("refresh data !!!");
});

app.all("*", (req, res, next) => {
  const err = new httpException(404, "Endpoint Not Found");
  next(err);
});

const server = http.createServer(app);

// starting the server
const io = socketIo(server, {
  cors: {
    origin: "*", // Single origin
    methods: ["GET", "POST"],
  },
});
// const userSocketMap = new Map();
//it makes io accessible in routes and controllers
// app.use((req, res, next) => {
//   req.io = io;
//   next();
// });
// io.use(async (socket, next) => {
//   const token = socket.handshake.query.token; // Get the token key from the client

//   if (token !== undefined) {
//     // Validate the token and get the user ID

//     const validUser = await isValidUserToken(token);
//     // console.log(validUser)
//     if (validUser) {
//       // If the token is valid, bind the socket to the user ID
//       const socketId = socket.id;

//       if (typeof userSocketMap[validUser["userId"]] !== "undefined") {
//         userSocketMap[validUser["userId"]][validUser["userDeviceId"]] =
//           socketId;
//       } else {
//         userSocketMap[validUser["userId"]] = {};
//         userSocketMap[validUser["userId"]][validUser["userDeviceId"]] =
//           socketId;
//       }

//       socket["userId"] = validUser["userId"];
//       socket["userDeviceId"] = validUser["userDeviceId"];

//       return next(); // Allow the connection
//     }
//   }

//   // If the token is not valid, reject the connection
//   return next(new Error("Authentication failed."));
// });

// require('./socketHandlers')(io);
// io.on("connection", async (socket) => {
//   console.log("user connected");
//   let userId = socket["userId"];
//   let userDeviceId = socket["userDeviceId"];

//   if (userId != "server") {
//     await db.user.findByIdAndUpdate(userId, {
//       isOnline: true,
//       lastOnlineTime: new Date(),
//     });

//     await db.userDevice.findByIdAndUpdate(userDeviceId, {
//       isOnline: true,
//       lastOnlineTime: new Date(),
//     });
//   }

//   socket.on("send-message", async (data) => {
//     // var jsonMessage = JSON.parse(data);
//     console.log("getting from admin side", data);

//     const { message, image, channelId } = data;
//     data["senderUserId"] === socket["userId"];

//     const channel = await db.chatChannel.findById(channelId);

//     console.log(channel);

//     for (let index = 0; index < channel.userIds.length; index++) {
//       // console.log(channel.userIds[index]);
//       const sockets = getUserSockets(channel.userIds[index]);
//       // console.log(sockets);
//       emitDataToSockets(sockets, "receive-message", data);
//     }
//     const newMessage = new db.chatMessage({
//       channelId: channelId,
//       senderUserId: userId,
//       image: image,
//       message: message,
//     });
//     await newMessage.save();
//   });

//   // socket.on("receive-message", async (data) => {
//   //   // emitDataToSockets(sockets, 'receive-message', data);
//   //   console.log("Admin side receive msg: ", data);
//   //   emitDataToSockets("receive-message", data);
//   // });

//   // socket.on("receive-message", (data) => {
//   //   console.log("recieve message",data)
//   //   const sockets = getUserSockets(userId);
//   //   emitDataToSockets(sockets, "send-message", data);
//   // });

//   //Handle Admin Sending a Bill
//   // socket.on("send-bill", async (data) => {
//   //   var jsonData = JSON.parse(data);
//   //   const { targetUserId, message } = jsonData;
//   //   const billData = new db.orderBill({
//   //     userId: targetUserId,
//   //     // bill: billAmount,
//   //     message: message,
//   //   });

//   //   await billData.save();

//   //   // Notify the user
//   //   const targetSockets = Object.values(
//   //     userSocketMap.get(targetUserId) || {}
//   //   );
//   //   targetSockets.forEach((socketId) => {
//   //     console.log("====================================");
//   //     console.log(message);
//   //     console.log("====================================");
//   //     io.to(socketId).emit("receive-bill", { message });
//   //   });
//   // });

//   // Handle disconnection
//   socket.on("disconnect", async () => {
//     console.log("User Disconnected");
//   });

//   function emitDataToSockets(targetSocketIds, event, data) {
//     targetSocketIds.forEach((targetSocketId) => {
//       console.log("target socketId", targetSocketId);
//       io.to(targetSocketId).emit(event, data);
//       // console.log(`Message sent to socket ID ${targetSocketId}: ${data}`);
//     });
//   }

//   function getUserSockets(Id) {
//     Id = Id + "";

//     var userSockets = [];
//     if (typeof userSocketMap[Id] !== "undefined") {
//       for (const userDeviceIdL in userSocketMap[Id]) {
//         userSockets.push(userSocketMap[Id][userDeviceIdL]);
//         // console.log("====================================");
//         // console.log(userSockets);
//         // console.log("====================================");
//       }
//     }
//     return userSockets;
//   }
// });

// async function isValidUserToken(token) {
//   if (token === "serverClient4") {
//     return { userId: "server", userDeviceId: "server" };
//   }

//   // Validate the token using the authSocket middleware
//   const validUser = await authSocket(token);

//   if (validUser) {
//     return {
//       userId: validUser.currentUser._id.toString(),
//       userDeviceId: validUser.currentUserDevice._id.toString(),
//     };
//   } else {
//     return false;
//   }
// }
io.on("connection", (socket) => {
  console.log("A user connected:", socket.id);

  // Handle disconnection
  socket.on("disconnect", () => {
    console.log("User disconnected:", socket.id);
  });
});

const port = process.env.PORT || 6000;
server.listen(port, () =>
  console.log(`🏃🏃🚀server is running  on PORT : ${port}!`)
);
// const port = process.env.PORT || 6000;
// app.listen(port, () =>
//   console.log(`🏃🏃🚀server is running  on PORT : ${port}!`)
// );
module.exports = io;
