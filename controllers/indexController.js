const express = require('express');
const app = express();
const bcrypt = require("bcrypt");
const userModel = require("../models/userModel");
const jwt = require('jsonwebtoken');
const cookieParser = require("cookie-parser");
const secret = 'mySecret@key';

app.use(cookieParser());

function findUserName(req){
    const token = req.cookies.userToken;
    const decoded = jwt.verify(token, secret);
    const user = decoded.user;
    const username = user.username;
    return username;
}

exports.handleHomeRoute = async function(req,res){
    try {
        const username = findUserName(req);
        // console.log("username =",username);
        const currentUser = await userModel.findOne({username: username});
        const userId = currentUser._id;
        // console.log("userID =",userId);

        const users = await userModel.find({});
        const updatedUsers = users.filter(user => user.username !== username);
        // console.log("All users =",updatedUsers);

        res.render('homePage',{userId,username,updatedUsers});
    } catch (error) {
        console.error('error :',error);
    }
}

exports.handleLoginGet = async function(req,res){
    try {
        res.render('loginPage',{message:null});
    } catch (error) {
        console.error('error :',error);
    }
}

exports.handleSignUpGet = async function(req,res){
    try {
        res.render('signupPage',{message:null});
    } catch (error) {
        console.error('error :',error);
    }
}

exports.handleSignUpPost = async function(req,res){
    try {
        // console.log('req.body =',req.body);
        const obj = req.body;
        let users = await userModel.find({username:obj.username});

        if(users.length == 0){
            const salt = await bcrypt.genSalt(10);
            const hashPass = await bcrypt.hash(obj.password, salt);
            await userModel.create({
                username:obj.username,
                email:obj.email,
                password:hashPass,
                gender:obj.gender,
                socketId:null,
            })
            res.render("loginPage",{message:null});
        }
        else{
            res.render("signUpPage",{message:'username Already exists'})
        }

    } catch (error) {
        console.error('error :',error)
    }
}

exports.handleLoginPost = async function(req,res){
    try {
       const username = req.body.username;
        const userPass = req.body.password;
        console.log("userPass =",userPass);
        const userObj = await userModel.findOne({username});
        if (!userObj) {
            return res.render('loginPage', { message: 'Invalid Username or Password' });
        }

        let result = await bcrypt.compare(userPass,userObj.password);
        if(!result){
            res.render('loginPage',{message:'Invalid Username or password'});
        }
        else{
            const token = jwt.sign({user: userObj},secret);
            res.cookie("userToken",token);
            // await userModel.findOneAndUpdate({username:username},{
            //     $set: {isOnline:true}
            // });
            res.redirect('/');
        }
        // console.log("handleLoginPost");
    } catch (error) {
        console.error('error in loginPost :',error)
    }
}

exports.handleProfileGet = async function(req,res) {
    // console.log("am in handleProfileGet");
    const username = findUserName(req);
    try {
        const user = await userModel.findOne({username});
        // console.log("user =",user);
        res.json({success:true,user});
    } catch (error) {
        console.error('error :',error);
    }
}

exports.handleLogOut = async function(req,res) {
    try {
        res.clearCookie('userToken');
        const username = findUserName(req);
        // await userModel.findOneAndUpdate({username:username},{
        //     $set: {isOnline:false}
        // });
        res.redirect('/login');
    } catch (error) {
        console.error('error :',error);
    }
}