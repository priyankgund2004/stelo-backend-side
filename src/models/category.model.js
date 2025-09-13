// Export a Mongoose model configuration for a "users_devices" model
module.exports = (mongoose) => {
  // Define the schema for the "users_devices" model
  const schema = new mongoose.Schema({
    category: {
      type: String,
    },
    //0 for disable and 1 for enable
    outerDiameter: {
      type: Boolean,
      default: false,
    },
    innerDiameter: {
      type: Boolean,
      default: false,
    },
    length: {
      type: Boolean,
      default: false,
    },
    heightAndWidth: {
      type: Boolean,
      default: false,
    },
    forRetail: {
      type: Boolean,
      default: true,
    },
    catSort: {
      type: Number,
      default: "1",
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
  return mongoose.model("categories", schema);
};
