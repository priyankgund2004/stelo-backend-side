// Export a Mongoose model configuration for a "users_devices" model
module.exports = (mongoose) => {
  // Define the schema for the "users_devices" model
  const schema = new mongoose.Schema(
    {
      mobile: {
        type: Number,
        default: "",
      },
      email: {
        type: String,
        default: "",
      },
      avtar: {
        type: String,
        default: "", // Set default value to null
      },
      firstName: {
        type: String,
        default: "", // Set default value to null
      },
      lastName: {
        type: String,
        default: "",
      },
      gst: {
        type: String,
        default: "",
      },
      companyName: {
        type: String,
        default: "",
      },
      userType: {
        type: Number,
        default: 1, //1 for user , 0 for admin
      },
      isGstVerified: {
        type: Number,
        default: -1, // -1 for pending, 0 for disapproved, 1 for approved
      },
      isActive: {
        type: Boolean,
        default: true,
      },
      isOnline: {
        type: Boolean,
        default: false,
      },
      lastOnlineTime: {
        type: Date,
        default: null,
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
  return mongoose.model("users", schema);
};
