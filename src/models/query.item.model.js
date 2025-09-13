// Export a Mongoose model configuration for a "users_devices" model
module.exports = (mongoose) => {
  // Define the schema for the "users_devices" model
  const schema = new mongoose.Schema(
    {
      userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "users",
      },
      queryId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "query_orders",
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
      isHeightEdited: {
        type: Number,
        default: 0, // 0: No, 1: Yes
      },
      heightUnit: {
        type: String,
        default: "",
      },
      innerDiameter: {
        type: Number,
        default: null,
      },
      isInnerDiameterEdited: {
        type: Number,
        default: 0, // 0: No, 1: Yes
      },
      innerDiameterUnit: {
        type: String,
        default: "",
      },
      outerDiameter: {
        type: Number,
        default: null,
      },
      isOuterDiameterEdited: {
        type: Number,
        default: 0, // 0: No, 1: Yes
      },
      outerDiameterUnit: {
        type: String,
        default: "",
      },
      length: {
        type: Number,
        default: null,
      },
      isLengthEdited: {
        type: Number,
        default: 0, // 0: No, 1: Yes
      },
      lengthUnit: {
        type: String,
        default: "",
      },
      width: {
        type: Number,
        default: null,
      },
      isWidthEdited: {
        type: Number,
        default: 0, // 0: No, 1: Yes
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

      rate: {
        type: Number,
        default: null,
      },
      isRateNA: {
        type: Boolean,
        default: false, // true: N/A, false: not N/A
      },
      
      weight: {
        type: Number,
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
  return mongoose.model("query_items", schema);
};
