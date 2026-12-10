import mongoose, { Schema } from "mongoose";

const resourceSchema = new Schema(
  {
    title: { type: String, required: true },
    type: { type: String, enum: ["Notice", "Resource"], default: "Notice" },
    description: { type: String, required: true },
    link: { type: String },
    postedBy: { type: Schema.Types.ObjectId, ref: "User" },
  },
  { timestamps: true }
);

const Resource = mongoose.model("Resource", resourceSchema);
export default Resource;
