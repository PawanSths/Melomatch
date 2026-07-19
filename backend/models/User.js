const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
  },
  email: {
    type: String,
    required: true,
    unique: true,
    validate: {
      validator: function (value) {
        
        return /@(?:(?:gmail)|(?:yahoo)|(?:hotmail)|(?:outlook))\.[a-zA-Z]{2,5}$/.test(value);//email ma @ cha ki chaina check garne
      }
      
    },
  },
  password: {
    type: String,
    required: true,
  },
  followedUsers: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
  isAdmin:{
    type:Boolean,
    default:false
  }
  
});

const User = mongoose.model('User', userSchema);

module.exports = User;
