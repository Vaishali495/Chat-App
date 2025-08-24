const express = require('express');
const http = require('http');
const PORT = 3000;
const path = require('path');
const cookieParser = require('cookie-parser');
const initSocket = require('./sockets/socket.js');

const app = express();
const server = http.createServer(app);
const io = initSocket(server);       //bind socket.io with the HTTP server

//middlewares
app.use(express.json());                              
app.use(express.urlencoded({ extended: true })); 
app.use(express.static("./public")); 
app.use(cookieParser());
app.set('view engine', 'ejs');
app.set("views", path.join(__dirname, "./views"));

// for mongoDb connection
const {connectMongoDb} = require('./config/connection.js');
connectMongoDb("mongodb://localhost:27017/ChatApp");

//Routes Definition
const indexRoutes = require('./routes/indexRoutes.js');

app.use('/',indexRoutes);

server.listen(PORT,() => {
    console.log("Server started on",PORT);
})