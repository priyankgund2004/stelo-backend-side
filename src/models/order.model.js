// Export a Mongoose model configuration for a "users_devices" model
module.exports = (mongoose) => {
  // Define the schema for the "users_devices" model
  const schema = new mongoose.Schema(
    {
      userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "users",
      },
      orderNumber: {
        type: String,
        default: "0",
      },
      orderName: {
        type: String,
        default: "",
      },
      contactPerson: {
        type: Number,
        default: null,
      },
      addressTitle: {
        type: String,
        default: "",
      },
      isPickup: {
        type: Boolean,
        default: true,
      },
      isAccept: {
        type: Number,
        default: -1, //for order when admin  -1 for pending , 0 for reject , 1 for accept  Order
      },
      isRetail: {
        type: Boolean,
        default: true,
      },
      note: {
        type: String,
        default: "",
      },
      orderImage: {
        type: String,
        default: "",
      },
      orderType: {
        //  1 for form order , 2 for image order , 3 for notes order
        type: Number,
        default: 1,
      },
      type: {
        type: Number, // -1 for Pending Order ,  0 for Order Rejected , 1 for Order Accepted , 2 for Processing , 3 for Ready to ship , 4 for Shipping ,5 for Delivered , 6 for Updated Order , 7 for Ready to PickUp , 8 for PickUp Done
        default: -1,
      },
      address: {
        type: String,
        default: "",
      },
       vehicleNo: {
        type: String,
        default: "",
      },
      //  vehicleNo: {
      //   type: String,
      //   default: "",
      // },
      isFormDisabled: {
        type: Number,
        default: 0, // 0 for false form is open , 1 for true means form is disable
      },
      cancelOrderNote: {
        type: String,
        default: "",
      },
      updatedOrder: {
        type: Number, //  1 for Order is  updated , 0 for not updated
        default: 0,
      },
      isOrderOpened: {
        type: Number, //  1 for Order is  yes , 0 for not no
        default: 0,
      },
      acceptedAt: {
        type: Date,
        default: "",
      },
      rejectedAt: {
        type: Date,
        default: "",
      },
      processedAt: {
        type: Date,
        default: "",
      },
      readyToShippedAt: {
        type: Date,
        default: "",
      },
      shippedAt: {
        type: Date,
        default: "",
      },
      deliveredAt: {
        type: Date,
        default: "",
      },
      readyToPickUpedAt: {
        type: Date,
        default: "",
      },
      pickUpDonedAt: {
        type: Date,
        default: "",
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
  return mongoose.model("orders", schema);
};
