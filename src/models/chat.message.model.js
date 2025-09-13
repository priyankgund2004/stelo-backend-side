// Export a Mongoose model configuration for a "users_devices" model
module.exports = (mongoose) => {
  // Define the schema for the "users_devices" model
  const schema = new mongoose.Schema({
    channelId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "channels",
      default: null,
    },
    queryId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "query_orders",
    },
    type: {  // type 1 for admin messsage , type 0 for user message
      type: Number,
      default: 0,
    },
    message: {
      type: String,
      default: "",
    },
    senderId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "users",
    },
    timestamp: {
      type: Date,
      default: Date.now,
    },
  });

  // Define how the schema should transform to JSON
  schema.set("toJSON", {
    transform: (doc, ret) => {
      ret.id = ret._id.toString();
      delete ret._id;
    },
  });

  // Create and return the "users_devices" model based on the schema
  return mongoose.model("messages", schema);
};
