import mongoose from 'mongoose'
import bcrypt from 'bcryptjs'

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: [true, 'Name is required'], trim: true, minlength: 2, maxlength: 60 },
    email: {
      type: String,
      required: [true, 'Email is required'],
      unique: true,        // creates a unique index
      lowercase: true,
      trim: true,
    },
    password: { type: String, required: true, minlength: 8, select: false }, // hidden from queries by default
    role: { type: String, enum: ['customer', 'owner', 'admin'], default: 'customer', index: true },
    phone: { type: String, trim: true },

    status: { type: String, enum: ['active', 'suspended'], default: 'active' },
    isEmailVerified: { type: Boolean, default: false },
    isDemo: { type: Boolean, default: false }, // README demo logins: their password and profile cannot be changed
  },
  { timestamps: true } // adds createdAt and updatedAt
)

// Runs before every save: hash the password only if it changed
userSchema.pre('save', async function () {
  if (!this.isModified('password')) return
  this.password = await bcrypt.hash(this.password, 12)
})

// Compare a typed password with the stored hash
userSchema.methods.comparePassword = function (plainPassword) {
  return bcrypt.compare(plainPassword, this.password)
}

// Never send the password or __v to the client
userSchema.set('toJSON', {
  transform: (doc, ret) => {
    delete ret.password
    delete ret.__v
    return ret
  },
})

export default mongoose.model('User', userSchema)