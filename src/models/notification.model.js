// Export a Mongoose model configuration for a "users_devices" model
module.exports = (mongoose) => {
  // Define the schema for the "users_devices" model
  const schema = new mongoose.Schema(
    {
      orderId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "orders",
      },
      userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "users",
      },
      isAprroveOrder: {
        type: Number, // -1 for pending approval , 0 for disapprove oprder , 1 for approve order
        default: null,
      },
      isRead: {
        type: Number,
        default: 0,
      },
      title: {
        type: String,
        default: "",
      },
      description: {
        type: String,
        default: "",
      },
      notifyType: {
        type: Number,
        default: null, // 0 for rejected order , 1 for accepted order , 2 for updated order , 3 for order Status change
      },
    },
    {
      timestamps: true, // Automatically add "createdAt" and "updatedAt" timestamps to documents
    }
  );

  // Define how the schema should transform to JSON
  schema.set("toJSON", {
    transform: (doc, ret) => {
      ret.id = ret._id.toString();
      delete ret._id;
    },
  });

  // Create and return the "users_devices" model based on the schema
  return mongoose.model("notifications", schema);
};
