const mongoose = require('mongoose')
const validator = require('validator')
const bcrypt = require('bcryptjs')
const { UnauthenticatedError } = require('../errors')

const UserSchema = new mongoose.Schema({
    name: {
        type: String,
        required: [true, 'Provide name'],
        minlength: 3,
        maxlength: 50,
    },
    email: {
        type: String,
        required: [true, 'Provide email'],
        validate: {
            validator: validator.isEmail,
            message: 'Please provide valid email'
        },
        unique: true,
    },
    password: {
        type: String,
        required: [true, 'Provide password'],
        minlength: 6,
    },
    role: {
        type: String, 
        enum: ['admin', 'user'],
        default: 'user'
    }
})


//hashes password
UserSchema.pre('save', async function() {
  if (!this.isModified('password')) return 
  const salt = await bcrypt.genSalt(10)
  this.password = await bcrypt.hash(this.password, salt)
})

//returns true if passwords match
UserSchema.methods.comparePassword = async function(candidatePassword, next) {
  const isMatch = await bcrypt.compare(candidatePassword, this.password)
  return isMatch
}


const UserModel = mongoose.model('user', UserSchema)

module.exports = UserModel