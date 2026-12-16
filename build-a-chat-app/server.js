import http from 'http';
import fs from 'fs';
import { WebSocketServer } from 'ws';

const PORT = 3001;
const server = http.createServer((req, res) => {
    fs.readFile("./public/index.html", (err, data) => {
        res.writeHead(200, {"Content-Type": "text/html"});
        res.end(data);
    });
});

const wss = new WebSocketServer({ server });

wss.on('connection', (socket, req) => {
    const username = new URL(req.url, "http://localhost").searchParams.get("username");
    const joinData = { type: "system", text: `${username} joined` };
    const joinMessage = JSON.stringify(joinData);

    wss.clients.forEach((client) => {
        if (client.readyState === 1) {
            client.send(joinMessage);
        }
    });

    socket.on('message', (data) => {
        const incomingData = JSON.parse(data);
        const chatData = { type: "chat", username: incomingData.username, text: incomingData.text };
        const chatMessage = JSON.stringify(chatData);

        wss.clients.forEach((client) => {
            if (client.readyState === 1) {
                client.send(chatMessage);
            }
        });
    });

    socket.on('close', () => {
        const leaveData = { type: "system", text: `${username} left` };
        const leaveMessage = JSON.stringify(leaveData);
        wss.clients.forEach((client) => {
            if (client.readyState === 1) {
                client.send(leaveMessage);
            }
    })
});

    console.log("New client connected");
});

server.listen(PORT, () => console.log("Chat server running at http://localhost:3001"));
