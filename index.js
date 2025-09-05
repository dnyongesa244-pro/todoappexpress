//const express = require('express');
import express from "express";
const app = express();
import mongoose from "mongoose";
//const { use } = require('react');
import cors from 'cors';
// const db = "mongodb://localhost:27017/todoApp";
import doten from "dotenv";
doten.config();
const db = process.env.db;
import bcryptjs from "bcrypt";
import users from "./models/users.js";
import tasks from "./models/tasks.js";


app.use(express.json());
app.use(cors());
mongoose.connect(db).then(() => {
    console.log("Database connected succesfuly");
    app.listen(3000, () => {
        console.log('Server is running on port 3000');
    });
}).catch(err => {
    console.error('Database connection error:', err);
});


app.post('/register', async (req, res) => {
    console.log("Register endpoint hit");
    const { username, email, password } = req.body;
    if (username == null || username == "") {
        return res.status(501).json("User name required");
    } if (email == null || email == "") {
        return res.status(500).json("Email required");
    } if (password == null || password == "") {
        return res.status(501).json("password required");
    }

    try {
        const existingUser = await users.findOne( {email});
        const existingUsername = await users.findOne( {username});
        console.log("Existing user:", existingUser);
        if (existingUser) {
            return res.status(401).json("elmail already registered");
        } if (existingUsername) {
            return res.status(401).json("Username already taken");
        }
        
        const hashedPassword = await bcryptjs.hash(password, 10);
        const newUser = new users({
            username,
            email,
            password: hashedPassword
        });
        await newUser.save();
        res.status(200).json("User registered succesfully");
        
    } catch (err) {
        console.log("Error", err);
        return res.status(500).json("Internal server error");
    }
});

app.post("/login", async (req, res) => {
    console.log("Login hit");
    const { username, password } = req.body;

    if (!username) {
        return res.status(501).json("Username required");
    } if (!password) {
        return res.status(501).json("Passwprd required");
    }

    try {
        const user = await users.findOne({ username });

        if (!user) {
            return res.status(404).json("User not found");
        }

        const ismatch = await bcryptjs.compare(password, user.password);
        if (ismatch) {
            return res.status(200).json("Login seccesfully");
        } else {
            return res.status(401).json("Invalid username or password");
        }
    } catch (err) {
        res.status(500).json("Server side error");
        console.log("error: ", err)
    }


});


app.post('/addtask', (req, res) => {
    console.log("Add task endpoint hit");
    const { title, description } = req.body;
    if (title == null || title == "") {
        return res.status(501).json("Title required");
    } if (description == null || description == "") {
        return res.status(501).json("Description required");
    }

    try {
        const newTask = new tasks({
            title,
            description,
            completed: false
        });
        newTask.save();
        res.status(200).json("Task added succesfully");
    } catch (err) {
        console.log("Error", err);
        return res.status(500).json("Internal `server error");
    }

});

app.get("/gettasks", async (req, res) => {
    try {
        const response = await tasks.find();
        console.log(response);
        res.status(200).json(response);
    } catch (err) {
        res.status(500).json("Internal server error");
    }
});

app.delete("/delete/:id", async (req, res) => {
    const { id } = req.params;
    if (!id) {
        return res.status(501).json("id required");
    }

    try {
        const response = await tasks.findByIdAndDelete(id);
        console.log(response);
        if (!response) {
            return res.status(404).json("Task not found");
        } else {
            return res.status(200).json("Task deleted Succesfully");
        }
    } catch (err) {
        console.log(err);
        return res.status(500).json("Internal server error");
    }
});

app.put("/updateTask/:id", async (req, res) => {
    const { id } = req.params;
    const { title, description } = req.body;
    if (title == null || title == "") {
        return res.status(501).json("Title required");
    } if (description == null || description == "") {
        return res.status(501).json("Description required");
    }

    try {
        const response = await tasks.findByIdAndUpdate(id, { title, description });
        console.log(response);
        if (!response) {
            return res.status(404).json("Task not found");
        } else {
            return res.status(200).json("Task updated Succesfully");
        }
    } catch (err) {
        console.log(err);
        return res.status(500).json("Internal server error");
    }
});

app.put("/markComplete/:id", async (req, res) => {
    const taskId = req.params.id;
    console.log("Task id:", taskId);
    try {
        var response = await tasks.findByIdAndUpdate(taskId, { completed: true });
        if (!response) {
            return res.status(404).json("Task not found");
        } else {
            return res.status(200).json("Task marked completed succesfully");
        }
    } catch (err) {
        console.log(err);
        return res.status(500).json("Internal server error");
    }
});