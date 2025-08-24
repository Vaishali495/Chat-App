const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
    username: { 
        type: String, 
        required: true, 
        unique: true 
    },
    email: { 
        type: String, 
        required: true, 
        unique: true 
    },
    password: { 
        type: String, 
        required: true 
    },
    gender: {
        type: String, 
        enum: ["male", "female"],
    },
    isOnline: { 
        type: Boolean, 
        default: false 
    },
    profilePicture: { 
        type: String,
        default: '/images/profileImg.png',
    },
    socketId: {
        type: String,
    },
});

const user = mongoose.model('user', userSchema);
module.exports = user;