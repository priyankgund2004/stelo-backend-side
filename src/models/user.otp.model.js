// Export a Mongoose model configuration for a "users_devices" model
module.exports = (mongoose) => {
  // Define the schema for the "users_devices" model
  const schema = new mongoose.Schema({
    mobile: {
      type: Number,
      default: "",
    },
    email: {
      type: String,
      default: "",
    },
    otp: {
      type: Number,
      require: true,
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
  return mongoose.model("users-otp", schema);
};
