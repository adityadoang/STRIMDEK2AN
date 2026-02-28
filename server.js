const express = require("express");
const http = require("http");
const { Server } = require("socket.io");
const multer = require("multer");
const path = require("path");

const app = express();
const server = http.createServer(app);
const io = new Server(server);

app.use(express.static("public"));
app.use(express.json());

/* ===== UPLOAD SETUP ===== */
const storage = multer.diskStorage({
  destination: "./public/uploads/",
  filename: (req, file, cb) => {
    cb(null, Date.now() + path.extname(file.originalname));
  }
});

const upload = multer({ storage });

app.post("/upload", upload.single("media"), (req, res) => {
  res.json({ file: "/uploads/" + req.file.filename });
});

/* ===== SOCKET ===== */
let memes = [];

io.on("connection", (socket) => {
  socket.emit("init", memes);

  socket.on("addMeme", (meme) => {
    memes.push(meme);
    io.emit("updateMemes", memes);
  });

  socket.on("toggleMeme", (id) => {
    memes = memes.map(m => {
      if (m.id === id) {
        m.active = !m.active;
      }
      return m;
    });
    io.emit("updateMemes", memes);
  });

  socket.on("updateMemeSettings", (updated) => {
    memes = memes.map(m => m.id === updated.id ? updated : m);
    io.emit("updateMemes", memes);
  });

  socket.on("deleteMeme", (id) => {
    memes = memes.filter(m => m.id !== id);
    io.emit("updateMemes", memes);
  });
});

server.listen(3000, () => {
  console.log("Server running on http://localhost:3000");
});