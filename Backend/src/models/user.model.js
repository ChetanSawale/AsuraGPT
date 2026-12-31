const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
    email:{
        type: String,
        required: true,
        unique: true
    },
    fullname: {
        firstname: {
            type: String,
            required: true  
        },
        lastname: {
            type: String,
            default: ""
        }
    },
    password: {
        type: String    
    },
    // Set for accounts created/linked via Sign in with Google.
    // Google users have no password; googleId is Google's stable user id ("sub").
    googleId: {
        type: String,
        unique: true,
        sparse: true
    },
    avatar: {
        type: String,
        default: ""
    }
},
    {
        timestamps: true
    }
)

const userModel = mongoose.model('user', userSchema);

module.exports = userModel;