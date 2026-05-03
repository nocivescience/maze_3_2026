class Cell {
    public visited: boolean = false;
    public walls = { top: true, right: true, bottom: true, left: true };

    constructor(public r: number, public c: number) {}

    draw(ctx: CanvasRenderingContext2D, size: number) {
        const x = this.c * size;
        const y = this.r * size;
        
        ctx.strokeStyle = "#ffffff";
        ctx.lineWidth = 2;

        if (this.walls.top)    this.line(ctx, x, y, x + size, y);
        if (this.walls.right)  this.line(ctx, x + size, y, x + size, y + size);
        if (this.walls.bottom) this.line(ctx, x, y + size, x + size, y + size);
        if (this.walls.left)   this.line(ctx, x, y, x, y + size);

        if (this.visited) {
            ctx.fillStyle = "#34495e";
            ctx.fillRect(x + 2, y + 2, size - 4, size - 4);
        }
    }

    private line(ctx: CanvasRenderingContext2D, x1: number, y1: number, x2: number, y2: number) {
        ctx.beginPath();
        ctx.moveTo(x1, y1);
        ctx.lineTo(x2, y2);
        ctx.stroke();
    }
}

class Maze {
    private grid: Cell[] = [];
    private stack: Cell[] = [];
    private current: Cell;
    private cellSize = 30;
    private cols: number;
    private rows: number;

    constructor(private canvas: HTMLCanvasElement, private ctx: CanvasRenderingContext2D) {
        this.cols = Math.floor(canvas.width / this.cellSize);
        this.rows = Math.floor(canvas.height / this.cellSize);

        for (let r = 0; r < this.rows; r++) {
            for (let c = 0; c < this.cols; c++) {
                this.grid.push(new Cell(r, c));
            }
        }
        this.current = this.grid[0];
    }

    index(r: number, c: number) {
        if (r < 0 || c < 0 || r >= this.rows || c >= this.cols) return -1;
        return c + r * this.cols;
    }

    async generate() {
        this.current.visited = true;

        while (true) {
            const next = this.checkNeighbors(this.current);
            if (next) {
                next.visited = true;
                this.stack.push(this.current);
                this.removeWalls(this.current, next);
                this.current = next;
            } else if (this.stack.length > 0) {
                this.current = this.stack.pop()!;
            } else {
                break;
            }

            this.draw();
            await new Promise(res => setTimeout(res, 20)); // Delay de animación
        }
    }

    removeWalls(a: Cell, b: Cell) {
        const x = a.c - b.c;
        if (x === 1) { a.walls.left = false; b.walls.right = false; }
        else if (x === -1) { a.walls.right = false; b.walls.left = false; }
        
        const y = a.r - b.r;
        if (y === 1) { a.walls.top = false; b.walls.bottom = false; }
        else if (y === -1) { a.walls.bottom = false; b.walls.top = false; }
    }

    checkNeighbors(cell: Cell) {
        const neighbors: Cell[] = [];
        const { r, c } = cell;

        [
            this.grid[this.index(r - 1, c)],
            this.grid[this.index(r, c + 1)],
            this.grid[this.index(r + 1, c)],
            this.grid[this.index(r, c - 1)]
        ].forEach(n => { if (n && !n.visited) neighbors.push(n); });

        return neighbors.length > 0 ? neighbors[Math.floor(Math.random() * neighbors.length)] : undefined;
    }

    draw() {
        this.ctx.fillStyle = "#1a1a1a";
        this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
        this.grid.forEach(cell => cell.draw(this.ctx, this.cellSize));
        
        // Resaltar el cursor actual
        this.ctx.fillStyle = "#e74c3c";
        this.ctx.fillRect(this.current.c * this.cellSize + 5, this.current.r * this.cellSize + 5, this.cellSize - 10, this.cellSize - 10);
    }
}

// Inicialización
const canvas = document.getElementById("mazeCanvas") as HTMLCanvasElement;
const ctx = canvas.getContext("2d")!;
const maze = new Maze(canvas, ctx);
maze.generate();