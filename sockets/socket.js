const jwt = require('jsonwebtoken');
const secret = 'mySecret@key';
const socketIO = require('socket.io');
const userModel = require('../models/userModel');
const messageModel = require('../models/messageModel');
const userSocketMap = new Map();

//bind socket.io with the HTTP server
const initSocket = (server) => {
    const io = socketIO(server);
    
    io.on('connection',async (socket) => {
        console.log("User connected :",socket.id);
        const username = findUserName(socket);
        console.log("username =",username,'socketId =',socket.id);

        await saveSocketIdToDb(username,socket.id);
        await updateStatusToOnline(username);

        const connectedUsers = await findConnectedUsers();
        io.emit('connectedUsers', connectedUsers);
        
        socket.on('loadChatHistory',async ({senderId,currentReceiverId,}) => {
            const messages = await messageModel.find({
                $or: [
                    {senderId: senderId, receiverId: currentReceiverId},
                    {senderId: currentReceiverId, receiverId: senderId}
                ]
            }).sort({createdAt: 1});  //sort the messagesa acc. to time
            // console.log("messages :",messages);
            socket.emit('chatHistory', messages);
        });

        socket.on('sendMessage',async ({senderId,receiverId,receiverSocketId,content}) => {
            try {
                console.log("am in sendMessage");
                
                const newMessage = await messageModel.create({
                    senderId,
                    receiverId,
                    message: content,
                })
                console.log("newMessage =",newMessage);
                if (receiverSocketId) {
                    io.to(receiverSocketId).emit('receivedMsg', newMessage);
                }
                else{
                    console.log("Receiver's socket ID is not available.");
                    console.log("Receiver is offline, message stored.");
                }
                // io.emit('receivedMsg',newMessage); //send message to all
            } catch (error) {
                console.log("error :",error);
            }
        })

        socket.on('disconnect',async () => {
            updateStatusToOffline(username);
            updateSocketId(username);
            const connectedUsers = await findConnectedUsers();
            io.emit('connectedUsers', connectedUsers);
            console.log("User disconnected");
        })
    })

    return io;
}

function findUserName(socket){
    const token = socket.handshake.headers.cookie.split('=')[1];
    if(token){
        const decoded = jwt.verify(token,secret);
        const username = decoded.user.username;
        return username;
    }
    else{
        console.log("invalid token");
    }
}

async function findConnectedUsers(){
    const connectedUsers = await userModel.find({ isOnline: true });
    return connectedUsers;
}

async function updateStatusToOnline(username){
    await userModel.findOneAndUpdate(
        { username: username },
        { $set: { isOnline: true } }
    );
}

async function saveSocketIdToDb(username,socketId){
    await userModel.findOneAndUpdate(
        { username: username },
        { $set: { socketId: socketId } }
    );
}

async function updateSocketId(username){
    await userModel.findOneAndUpdate(
        { username: username },
        { $set: { socketId: null } }
    );
}

async function updateStatusToOffline(username){
    await userModel.findOneAndUpdate(
        { username: username },
        { $set: { isOnline: false } }
    );
}

module.exports = initSocket;