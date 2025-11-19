import { Drawer } from "./Drawer.js";
export class Display {
    constructor(width, height, scale) {
        this.drawer = new Drawer(width, height, scale);
    }
    refreshScore(level) {
        let score = document.getElementById("score");
        if (score != null) {
            score.innerHTML = level.toString();
        }
    }
    draw(gameState) {
        this.drawer.clear();
        this.refreshScore(gameState.level);
        const elementsCopy = [...gameState.elements];
        const sortedElements = elementsCopy.sort((a, b) => a.zIndex - b.zIndex);
        for (let i = 0; i < sortedElements.length; i++) {
            this.drawElement(sortedElements[i]);
        }
    }
    drawElement(element) {
        if (element.isDoor && element.isOpen) {
            return;
        }
        const color = element.color;
        const shape = element.shape;
        if (shape === "circle") {
            this.drawer.drawCircle(element.x, element.y, color);
        }
        else if (shape === "square") {
            this.drawer.drawRectangle(element.x, element.y, color);
        }
    }
}
