require("dotenv").config();
const express = require("express");
const cors = require("cors");
const mongoose = require("mongoose");

const app = express();

app.use(cors());
app.use(express.json());

mongoose.connect(
  "mongodb://gpanchdewari_db_user:ZsEvGNWozdVWN6L1@ac-pvpnsrl-shard-00-00.zsts8ob.mongodb.net:27017,ac-pvpnsrl-shard-00-01.zsts8ob.mongodb.net:27017,ac-pvpnsrl-shard-00-02.zsts8ob.mongodb.net:27017/HospitalProject?ssl=true&replicaSet=atlas-32wn6v-shard-0&authSource=admin&retryWrites=true&w=majority"
)
.then(() => console.log("MongoDB Connected ✅"))
.catch(err => console.log("DB Error:", err));

/* ================= SCHEMA + MODEL (MOVE HERE) ================= */
const appointmentSchema = new mongoose.Schema({
  name: String,
  email: String,
  phone: String,
  date: String,
  doctor: String
});

const Appointment = mongoose.model("Appointment", appointmentSchema);
const adminSchema = new mongoose.Schema({
  username: String,
  password: String
});

const Admin = mongoose.model("Admin", adminSchema);
// ✅ ADD USER SCHEMA HERE
const userSchema = new mongoose.Schema({
  name: String,
  email: String,
  password: String
});

const User = mongoose.model("User", userSchema);
/* ================= ROUTES ================= */

app.get("/", (req, res) => {
  res.send("Backend is working 🚀");
});

app.post("/appointment", async (req, res) => {
  try {
    const data = new Appointment(req.body);
    await data.save();

    console.log("Saved to DB:", data);

    res.json({ message: "Appointment saved in database ✅" });

  } catch (error) {
    res.status(500).json({ error: "Database error" });
  }
});

// ✅ ADD THIS NEW ROUTE HERE
app.get("/appointments", async (req, res) => {
  try {
    const appointments = await Appointment.find().sort({ _id: -1 });
    res.json(appointments);
  } catch (error) {
    res.status(500).json({ error: "Error fetching appointments" });
  }
});
// ================= ADMIN LOGIN =================
app.post("/admin/login", async (req, res) => {
  const { username, password } = req.body;

  try {
    const admin = await Admin.findOne({ username, password });

    if (!admin) {
      return res.status(401).json({
        success: false,
        message: "Invalid credentials ❌"
      });
    }

    res.json({
      success: true,
      message: "Login successful ✅"
    });

  } catch (err) {
    res.status(500).json({
      success: false,
      message: "Server error"
    });
  }
});

app.get("/create-admin", async (req, res) => {
  try {
    const admin = await Admin.create({
      username: "admin",
      password: "1234"
    });

    res.send("Admin created successfully ✅");

  } catch (err) {
    res.send("Error creating admin");
  }
});

// ================= USER REGISTER =================
app.post("/user/register", async (req, res) => {
  try {
    const { name, email, password } = req.body;

    const existingUser = await User.findOne({ email });

    if (existingUser) {
      return res.json({
        success: false,
        message: "User already exists"
      });
    }

    const user = new User({
      name,
      email,
      password
    });

    await user.save();

    res.json({
      success: true,
      message: "Registration successful"
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Server error"
    });
  }
});
// ================= USER LOGIN =================
app.post("/user/login", async (req, res) => {
  try {
    const { email, password } = req.body;

    console.log("Login Request:", email, password);

    const user = await User.findOne({ email, password });

    console.log("User Found:", user);

    if (!user) {
      return res.json({
        success: false,
        message: "Invalid email or password"
      });
    }

    res.json({
      success: true,
      message: "Login successful",
      user
    });

  } catch (error) {
    console.log("User Login Error:", error);

    res.status(500).json({
      success: false,
      message: "Server error"
    });
  }
});
// ================= USER APPOINTMENTS =================
app.get("/user/appointments/:email", async (req, res) => {
  try {
    const appointments = await Appointment.find({
      email: req.params.email
    }).sort({ _id: -1 });

    res.json(appointments);

  } catch (error) {
    res.status(500).json({
      error: "Error fetching appointments"
    });
  }
});
/* ================= SERVER ================= */
app.listen(5000, () => {
  console.log("Server running on port 5000");
});

// ================= AI CHATBOT =================
// ================= GEMINI AI CHATBOT =================
app.post("/chat", async (req, res) => {
  try {
    const { message } = req.body;

    if (!message) {
      return res.status(400).json({
        success: false,
        error: "Message is required"
      });
    }

    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${process.env.GEMINI_API_KEY}`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          systemInstruction: {
            parts: [
              {
                text: `
You are SmartCare AI Hospital Assistant.

Your role:
- Help patients understand hospital services
- Suggest suitable departments based on symptoms
- Guide patients to book appointments
- Be polite, simple, and professional
- Never give final medical diagnosis
- For serious symptoms like chest pain, breathing difficulty, stroke signs, heavy bleeding, severe injury, or unconsciousness, tell the user to contact emergency immediately

Available departments:
Heart Institute, Neurosciences, Cancer Care, Orthopaedics, Respiratory Care, Gastroenterology, Kidney Care, Mother & Child Care, General Medicine, Diagnostics & Lab, 24/7 Emergency.
                `
              }
            ]
          },
          contents: [
            {
              role: "user",
              parts: [
                {
                  text: message
                }
              ]
            }
          ]
        })
      }
    );

    const data = await response.json();

    if (!response.ok) {
      return res.status(response.status).json({
        success: false,
        error: data.error?.message || "Gemini API error"
      });
    }

    const reply =
      data.candidates?.[0]?.content?.parts?.[0]?.text ||
      "Sorry, I could not generate a response.";

    res.json({
      success: true,
      reply
    });

  } catch (error) {
    console.log("Gemini Chat Error:", error);

    res.status(500).json({
      success: false,
      error: "AI assistant server error"
    });
  }
});