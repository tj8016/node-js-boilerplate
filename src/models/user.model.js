const mongoose = require('mongoose');
const Schema = mongoose.Schema;

const UserSchema = new Schema(
  {
    first_name: {type: String, required: true, trim: true},
    last_name: {type: String, required: true, trim: true},
    email: {type: String, required: true, trim: true},
    country_code: {type: String, required: true, trim: true},
    country_iso: {type: String, required: true, trim: true},
    phone_number: {type: String, required: true, trim: true},
    password: {type: String, required: true, trim: true, trim: true},
    profile_image_url: {type: String, trim: true},
    is_active: {type: Boolean, default: true},
    login_by: {
      type: String,
      trim: true,
      enum: ['google', 'facebook', 'email'],
    },
    account_type: {
      type: String,
      required: true,
      trim: true,
      enum: ['admin', 'user'],
    },
  },
  {timestamps: true},
);
const UserModel = mongoose.model('users', UserSchema);
module.exports = UserModel;
