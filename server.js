const express = require("express");
const http = require("http");
const { Server } = require("socket.io");
const path = require("path");

const app = express();
const server = http.createServer(app);
const io = new Server(server, { cors: { origin: "*" } });
app.use(express.static(path.join(__dirname, "public")));

const rooms = new Map();
const MAX_PLAYERS = 6;
const COLORS = ["#ff595e", "#1982c4", "#8ac926", "#ffca3a", "#9b5de5", "#f15bb5"];

function cleanName(s) {
  return String(s || "Rider").replace(/[<>]/g, "").trim().slice(0, 14) || "Rider";
}
function roomCode() {
  return Math.random().toString(36).slice(2, 6).toUpperCase();
}
function makeRoom(code) {
  return { code, players: {}, package: { x: 160 + Math.random()*480, y: 120 + Math.random()*300 }, delivered: 0 };
}
function publicRoom(room) {
  return {
    code: room.code,
    players: Object.values(room.players).map(p => ({
      id:p.id, name:p.name, x:p.x, y:p.y, angle:p.angle, color:p.color, score:p.score
    })),
    package: room.package,
    delivered: room.delivered
  };
}

io.on("connection", socket => {
  socket.on("createRoom", ({name}, cb) => {
    let code;
    do { code = roomCode(); } while (rooms.has(code));
    const room = makeRoom(code);
    rooms.set(code, room);
    join(socket, room, name, cb);
  });

  socket.on("joinRoom", ({code, name}, cb) => {
    const room = rooms.get(String(code || "").toUpperCase());
    if (!room) return cb?.({ok:false, error:"Room नहीं मिला। Code जाँचें।"});
    if (Object.keys(room.players).length >= MAX_PLAYERS) return cb?.({ok:false, error:"Room में 6 खिलाड़ी पूरे हो चुके हैं।"});
    join(socket, room, name, cb);
  });

  function join(sock, room, name, cb) {
    if (sock.data.room) leave(sock);
    const count = Object.keys(room.players).length;
    room.players[sock.id] = {
      id:sock.id, name:cleanName(name), x:120 + count*55, y:130 + count*45,
      angle:0, color:COLORS[count % COLORS.length], score:0,
      input:{up:false,down:false,left:false,right:false}
    };
    sock.data.room = room.code;
    sock.join(room.code);
    cb?.({ok:true, code:room.code, id:sock.id});
    io.to(room.code).emit("state", publicRoom(room));
  }

  socket.on("input", input => {
    const room = rooms.get(socket.data.room);
    const p = room?.players[socket.id];
    if (!p) return;
    p.input = {
      up:!!input.up, down:!!input.down,
      left:!!input.left, right:!!input.right
    };
  });

  socket.on("disconnect", () => leave(socket));
  function leave(sock) {
    const code = sock.data.room, room = rooms.get(code);
    if (!room) return;
    delete room.players[sock.id];
    sock.leave(code);
    sock.data.room = null;
    if (!Object.keys(room.players).length) rooms.delete(code);
    else io.to(code).emit("state", publicRoom(room));
  }
});

setInterval(() => {
  for (const room of rooms.values()) {
    for (const p of Object.values(room.players)) {
      const i = p.input, speed = 3.2;
      if (i.left) p.angle -= 0.065;
      if (i.right) p.angle += 0.065;
      const move = (i.up ? 1 : 0) - (i.down ? 1 : 0);
      p.x += Math.cos(p.angle) * speed * move;
      p.y += Math.sin(p.angle) * speed * move;
      p.x = Math.max(28, Math.min(772, p.x));
      p.y = Math.max(28, Math.min(492, p.y));
      const dx = p.x-room.package.x, dy = p.y-room.package.y;
      if (Math.hypot(dx,dy) < 28) {
        p.score += 1; room.delivered += 1;
        room.package = {x:70+Math.random()*630, y:70+Math.random()*380};
      }
    }
    io.to(room.code).emit("state", publicRoom(room));
  }
}, 50);

const PORT = process.env.PORT || 3000;
server.listen(PORT, () => console.log(`Desi Delivery Kalesh running on ${PORT}`));