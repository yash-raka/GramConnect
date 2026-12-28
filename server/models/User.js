/**
 * ============================================================================
 * FILE: server/models/User.js
 * PURPOSE: Mongoose schema for Citizen and Panchayat Admin accounts stored in
 *          MongoDB Atlas. Handles secure password hashing using bcryptjs.
 * ============================================================================
 */

const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

/**
 * UserSchema - Represents both Villagers (role: 'citizen') and Panchayat
 *              Officials (role: 'admin').
 */
const UserSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Full name is required'],
      trim: true,
    },
    email: {
      type: String,
      required: [true, 'Email address is required'],
      unique: true,
      lowercase: true,
      trim: true,
    },
    phoneNumber: {
      type: String,
      required: [true, 'Phone number is required'],
      trim: true,
    },
    password: {
      type: String,
      required: [true, 'Password is required'],
      minlength: 6,
      select: false, // Never return hashed password in queries by default
    },
    role: {
      type: String,
      enum: ['citizen', 'admin'],
      default: 'citizen',
    },
    village: {
      type: String,
      default: 'Rampur Gram Panchayat',
      trim: true,
    },
    ward: {
      type: String,
      default: 'Ward 1',
      trim: true,
    },
    department: {
      type: String,
      default: 'General Administration',
      trim: true,
    },
  },
  {
    timestamps: true,
    toJSON: {
      virtuals: true,
      transform: function (doc, ret) {
        ret.id = ret._id.toString();
        delete ret._id;
        delete ret.__v;
        delete ret.password;
        return ret;
      },
    },
  }
);

/**
 * Pre-save hook: Automatically hashes plain-text password with a salt factor
 * of 10 whenever a new user registers or updates their password.
 */
UserSchema.pre('save', async function () {
  if (!this.isModified('password')) return;
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
});

/**
 * comparePassword - Verifies a candidate plain-text password against the
 *                   stored bcrypt hash during login.
 */
UserSchema.methods.comparePassword = async function (candidatePassword) {
  return bcrypt.compare(candidatePassword, this.password);
};

module.exports = mongoose.model('User', UserSchema);
