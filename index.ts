import express from 'express';
import http from 'http';
import { Server, Socket } from 'socket.io';
import path from 'path';
import { projectRoot } from './utils/path.js';
import Game from './Entities/Game.js';
import { Direction } from './Enum/Direction.js';
import { Door } from './Entities/Door.js';
import { Point } from './Entities/Point.js';

const app = express();
app.use(express.static(path.join(projectRoot, 'public')));

const server = http.createServer(app);
const io = new Server(server, {
    cors: { 
        origin: "*",
        methods: ["GET", "POST"]
    }
});

const game = new Game(30, 30);

const players: { [socketId: string]: number } = {};

async function initGame() {
    try {
        await game.loadLevel(0);
        broadcastGameState();
    } catch (error) {
        console.error('Failed to initialize game:', error);
    }
}

function convertElementToData(element: Point) {
    const elementData = {
        x: element.getX(),
        y: element.getY(),
        color: element.getColor(),
        shape: element.getShape(),
        zIndex: element.getZIndex(),
        isDoor: false,
        isOpen: false
    };

    if (element instanceof Door) {
        elementData.isDoor = true;
        elementData.isOpen = element.getIsOpen();
    }

    return elementData;
}

function getGameState() {
    const elements = game.getElements();
    const elementsDataForClient = [];

    for (let i = 0; i < elements.length; i++) {
        const elementData = convertElementToData(elements[i]);
        elementsDataForClient.push(elementData);
    }

    return {
        level: game.getLevel(),
        elements: elementsDataForClient
    };
}

function broadcastGameState() {
    const state = getGameState();
    io.emit('gameState', state);
}

function assignRoleToPlayer(socket: Socket) {
    const numberOfPlayers = Object.keys(players).length;
    
    if (numberOfPlayers === 0) {
        players[socket.id] = 1;
        socket.emit('playerRole', { role: 'player1' });
        // console.log('Player 1 assigned to:', socket.id);
    } else if (numberOfPlayers === 1) {
        players[socket.id] = 2;
        socket.emit('playerRole', { role: 'player2' });
        // console.log('Player 2 assigned to:', socket.id);
    } else {
        socket.emit('playerRole', { role: 'spectator' });
        // console.log('Spectator assigned to:', socket.id);
    }
}

function movePlayer1(key: string) {
    if (key === 'z') {
        game.movePlayer1(Direction.UP);
    } else if (key === 's') {
        game.movePlayer1(Direction.DOWN);
    } else if (key === 'q') {
        game.movePlayer1(Direction.LEFT);
    } else if (key === 'd') {
        game.movePlayer1(Direction.RIGHT);
    }
}

function movePlayer2(key: string) {
    if (key === 'arrowup') {
        game.movePlayer2(Direction.UP);
    } else if (key === 'arrowdown') {
        game.movePlayer2(Direction.DOWN);
    } else if (key === 'arrowleft') {
        game.movePlayer2(Direction.LEFT);
    } else if (key === 'arrowright') {
        game.movePlayer2(Direction.RIGHT);
    }
}

server.listen(3000, () => {
    console.log('Server is running on port 3000');
    initGame();
});

io.on('connection', (socket: Socket) => {
    // console.log('connected:', socket.id);

    assignRoleToPlayer(socket);

    const state = getGameState();
    socket.emit('gameState', state);

    socket.on('keyPress', (data: { key: string }) => {
        const playerNumber = players[socket.id];

        if (!playerNumber) {
            return;
        }

        const key = data.key.toLowerCase();

        if (playerNumber === 1) {
            movePlayer1(key);
        } else if (playerNumber === 2) {
            movePlayer2(key);
        }

        broadcastGameState();
    });

    socket.on('disconnect', () => {
        console.log('A user disconnected:', socket.id);
        delete players[socket.id];
    });
}); 

