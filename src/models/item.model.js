// Export a Mongoose model configuration for a "users_devices" model
module.exports = (mongoose) => {
  // Define the schema for the "users_devices" model
  const schema = new mongoose.Schema(
    {
      userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "users",
      },
      orderId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "orders",
      },
      categoryId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "categories",
        
      },
      material: {
        type: String,
        default: "",
      },
      height: {
        type: Number,
        default: "",
        
      },
      heightUnit: {
        type: String,
        default: "",
      },
      innerDiameter: {
        type: Number,
        default: "",
      },
      innerDiameterUnit: {
        type: String,
        default: "",
      },
      outerDiameter: {
        type: Number,
        default: "",
      },
      outerDiameterUnit: {
        type: String,
        default: "",
      },
      length: {
        type: Number,
        default: null,
      },
      lengthUnit: {
        type: String,
        default: "",
      },
      width: {
        type: Number,
        default: null,
      },
      widthUnit: {
        type: String,
        default: "",
      },
      quantity: {
        type: Number,
        default: null,
      },
      quantityUnit: {
        type: String,
        default: "",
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
  return mongoose.model("items", schema);
};
