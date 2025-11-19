import { Display } from "./Display.js";

const socket = io();

const display = new Display(30, 30, 20);

let myRole = 'spectator';

socket.on('connect', () => {
    console.log('Connected to server:', socket.id);
});

socket.on('disconnect', () => {
    console.log('Disconnected from server');
});

socket.on('playerRole', (data: { role: string }) => {
    myRole = data.role;
    console.log('My role:', myRole);
});

socket.on('gameState', (state: any) => {
    display.draw(state);
});

document.addEventListener('keydown', (event: KeyboardEvent) => {
    if (myRole === 'spectator') {
        return;
    }

    const key = event.key.toLowerCase();

    const isPlayer1Key = (key === 'z' || key === 's' || key === 'q' || key === 'd');
    const isPlayer2Key = (key === 'arrowup' || key === 'arrowdown' || key === 'arrowleft' || key === 'arrowright');

    if (myRole === 'player1' && isPlayer1Key) {
        socket.emit('keyPress', { key: key });
    }
    
    if (myRole === 'player2' && isPlayer2Key) {
        socket.emit('keyPress', { key: key });
    }
});

