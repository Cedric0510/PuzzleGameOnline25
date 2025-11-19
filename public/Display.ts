import { Drawer } from "./Drawer.js";

export class Display {
    protected drawer: Drawer;

    constructor(width: number, height: number, scale: number) {
        this.drawer = new Drawer(width, height, scale);
    }

    protected refreshScore(level: number): void {
        let score: HTMLElement | null = document.getElementById("score");
        if (score != null) {
            score.innerHTML = level.toString();
        }
    }

    public draw(gameState: any): void {
        this.drawer.clear();

        this.refreshScore(gameState.level);

        const elementsCopy = [...gameState.elements];
        const sortedElements = elementsCopy.sort((a: any, b: any) => a.zIndex - b.zIndex);

        for (let i = 0; i < sortedElements.length; i++) {
            this.drawElement(sortedElements[i]);
        }
    }

    private drawElement(element: any): void {
        if (element.isDoor && element.isOpen) {
            return;
        }

        const color = element.color;
        const shape = element.shape;

        if (shape === "circle") {
            this.drawer.drawCircle(element.x, element.y, color);
        } else if (shape === "square") {
            this.drawer.drawRectangle(element.x, element.y, color);
        }
    }
}
