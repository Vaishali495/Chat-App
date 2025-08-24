const express = require('express');
const app = express();
const jwt = require('jsonwebtoken');
const cookieParser = require("cookie-parser");
const secret = 'mySecret@key';

app.use(cookieParser());

function isLogin(req,res,next){
    const token = req.cookies.userToken;

    if (!token) {
        return res.redirect('/login'); 
    }
    jwt.verify(token,secret,(err,decoded) => {
        if(err){
            return res.redirect('/login');
        }
        // req.email = decoded.email;
        next();
    })
}

module.exports = isLogin;