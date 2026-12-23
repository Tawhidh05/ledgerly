import mongoose, { Schema, type InferSchemaType, type Model } from "mongoose";

const userSchema = new Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 60 },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    passwordHash: { type: String, required: true },
  },
  { timestamps: true }
);

export type UserAttrs = InferSchemaType<typeof userSchema>;

const User: Model<UserAttrs> = mongoose.models.User ?? mongoose.model<UserAttrs>("User", userSchema);
export default User;
