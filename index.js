const express = require('express');
const session = require('express-session');
const mongoose = require("mongoose");
const path = require('path');
const bcrypt = require('bcryptjs');

const app = express();
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, 'public')));

// Use express-session middleware
app.use(session({
    secret: 'your_secret_key',
    resave: false,
    saveUninitialized: false
}));

const URI = 'mongodb+srv://dibyajyotinayak063:WbfreRFsbvfQXq70@cluster0.knxs1kr.mongodb.net/?retryWrites=true&w=majority&appName=Cluster0';

async function connectDB() {
    try {
        await mongoose.connect(URI);
        console.log("Connected to the database");
    } catch (error) {
        console.error("Error connecting to the database:", error);
    }
}
connectDB();

const LogInSchema = new mongoose.Schema({
    name: String,
    email: String,
    password: String
});

const LogInCollection = mongoose.model("LogInCollection", LogInSchema);

app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, '/login.htm'));
});

app.get('/bmi', (req, res) => {
    res.sendFile(path.join(__dirname, '/index.html'));
});

app.get('/home', (req, res) => {
    res.sendFile(path.join(__dirname, '/fitnesssports.html'));
});
app.get('/signup', (req, res) => {
    res.sendFile(path.join(__dirname, '/signup.htm'));
});

app.post("/signup", async (req, res) => {
    try {
        const { name, email, password, cnfpswd } = req.body;
        
        if (!name || !email || !password || !cnfpswd) {
            return res.status(400).json({ error: "All fields are required" });
        }

        if (password !== cnfpswd) {
            return res.status(400).json({ error: "Passwords do not match" });
        }

        const hashedPassword = await bcrypt.hash(password, 10);
        
        const data = new LogInCollection({
            name: name,
            email: email,
            password: hashedPassword,
        });

        await data.save();

        // Set session data after signup
        req.session.user = { email: data.email, name: data.name };

        res.status(201).redirect("/");
    } catch (error) {
        console.error("Error signing up:", error);
        res.status(500).json({ error: "Internal Server Error" });
    }
});

app.post("/login", async (req, res) => {
    try {
        const { email, password } = req.body;

        console.log("Login attempt with email:", email);

        const user = await LogInCollection.findOne({ email });

        if (!user) {
            console.log("User not found");
            return res.status(400).json({ error: "User not found" });
        }

        const passwordMatch = await bcrypt.compare(password, user.password);

        if (!passwordMatch) {
            console.log("Incorrect password");
            return res.status(400).json({ error: "Incorrect password" });
        }

        console.log("Login successful");

        // Set session data after successful login
        req.session.user = { email: user.email, name: user.name };

        res.redirect('/home');
    } catch (error) {
        console.error("Error logging in:", error);
        res.status(500).json({ error: "Internal Server Error" });

        
    }
});

const PORT = process.env.PORT || 3001;
app.listen(PORT, () => {
    console.log(`Server is running on port http://localhost:${PORT}`);
});
