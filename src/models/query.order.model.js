// Export a Mongoose model configuration for a "users_devices" model
module.exports = (mongoose) => {
  // Define the schema for the "users_devices" model
  const schema = new mongoose.Schema(
    {
      userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "users",
      },
      queryNumber: {
        type: String,
        default: "QUERY000000000",
      },
      isRetail: {
        type: Boolean,
        default: true,
      },
      note: {
        type: String,
        default: "",
      },
      reply: {
        type: String,
        default: "",
      },
      isReplied: {
        type: Number,
        default: 0, // 0 for not replied by admin , 1 for replied by admin
      },
      isSeen: {
        type: Number,
        default: 0, // 0 query seen by user , 1 for not seen by user
      },
      queryType: {
        type: Number,
        default: 1, //  1 for form order , 2 for image order , 3 for notes order
      },
      queryImage: {
        type: String,
        default: "",
      },
      repliedAt: {
        type: Date,
        default: "",
      },
      isconvertedToOrder: {
        type: Boolean,
        default: "false",
      },

      // addressId: {
      //   type: mongoose.Schema.Types.ObjectId,
      //   ref: "users",
      // },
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
  return mongoose.model("query_orders", schema);
};
