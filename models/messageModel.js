const mongoose = require('mongoose');

const messageSchema = new mongoose.Schema(
	{
		senderId: {
			type: mongoose.Schema.Types.ObjectId,
			ref: "user",
			required: true,
		},
		receiverId: {
			type: mongoose.Schema.Types.ObjectId,
			ref: "user",
			required: true,
		},
		message: {
			type: String,
			required: true,
		},
	},{ timestamps: true });   		//Add createdAt and updatedAt automatically

const message = mongoose.model("message", messageSchema);
module.exports =  message;