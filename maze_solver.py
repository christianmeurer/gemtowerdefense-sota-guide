import random
import math
import time
from collections import deque

GRID_W, GRID_H = 40, 40

RESTRICTED = [
    (0,4), (5,4), (7,4), (9,4), (7,6), (7,19), (7,21), (7,23), (9,21),
    (29,21), (31,19), (31,21), (31,23), (29,4), (31,4), (33,4), (31,6),
    (17,4), (19,4), (21,4), (19,6), (17,33), (19,33), (21,33), (19,31),
    (38,33)
]

WAYPOINTS = [
    (0, 4), (8, 4), (7, 22), (32, 22), (32, 4), (19, 4), (19, 34), (39, 34)
]

def is_restricted(x, y):
    # A tower placed at x,y occupies (x,y), (x+1,y), (x,y+1), (x+1,y+1)
    # The RESTRICTED list represents top-left coordinates of 2x2 blocked areas.
    for rx, ry in RESTRICTED:
        # Check if the 2x2 tower at (x,y) overlaps with the 2x2 restricted at (rx,ry)
        if not (x + 1 < rx or x > rx + 1 or y + 1 < ry or y > ry + 1):
            return True
    
    # Grid bounds
    if x < 0 or y < 0 or x >= GRID_W - 1 or y >= GRID_H - 1:
        return True
        
    return False

def get_grid(towers):
    grid = [[0 for _ in range(GRID_W)] for _ in range(GRID_H)]
    for tx, ty in towers:
        grid[ty][tx] = 1
        grid[ty+1][tx] = 1
        grid[ty][tx+1] = 1
        grid[ty+1][tx+1] = 1
    return grid

def find_path(grid, start, end):
    # simple BFS
    queue = deque([(start[0], start[1], 0)])
    visited = set([(start[0], start[1])])
    
    # Path allowed 8 directions? Game says:
    # Yes, 8 directions with corners! 
    # Check "g(t, i, o.x - 1, o.y - 1)" in game_source.js
    # EasyStar defaults: typically allows diagonal if adjacent aren't blocked?
    # Actually, let's just use 4-way for strictness to ensure we don't cheat corners if game doesn't allow it. 
    # But wait, game code: "p(a, o, -1, -1, s * v(o.x - 1, o.y - 1))" - it supports diagonals.
    
    dirs = [(0,1), (1,0), (0,-1), (-1,0), (1,1), (-1,-1), (1,-1), (-1,1)]
    
    while queue:
        x, y, dist = queue.popleft()
        if (x, y) == end:
            return dist
            
        for dx, dy in dirs:
            nx, ny = x + dx, y + dy
            if 0 <= nx < GRID_W and 0 <= ny < GRID_H:
                if grid[ny][nx] == 0 and (nx, ny) not in visited:
                    # Prevent corner cutting if both orthogonal sides are blocked
                    if dx != 0 and dy != 0:
                        if grid[y][nx] == 1 and grid[ny][x] == 1:
                            continue
                    
                    visited.add((nx, ny))
                    queue.append((nx, ny, dist + 1))
    
    return -1 # No path

def evaluate_maze(towers):
    grid = get_grid(towers)
    total_dist = 0
    for i in range(len(WAYPOINTS) - 1):
        dist = find_path(grid, WAYPOINTS[i], WAYPOINTS[i+1])
        if dist == -1: return -1
        total_dist += dist
    return total_dist

def optimize_maze(num_towers=40, max_iter=2000):
    towers = []
    
    print(f"Initializing random valid maze with {num_towers} towers...")
    # Add random towers that don't block
    attempts = 0
    while len(towers) < num_towers and attempts < 10000:
        x, y = random.randint(0, GRID_W-2), random.randint(0, GRID_H-2)
        if not is_restricted(x, y) and (x, y) not in towers:
            # check if it overlaps waypoints (2x2)
            wp_overlap = False
            for wp in WAYPOINTS:
                if not (x + 1 < wp[0] or x > wp[0] or y + 1 < wp[1] or y > wp[1]):
                    wp_overlap = True
            
            if not wp_overlap:
                towers.append((x,y))
                if evaluate_maze(towers) == -1:
                    towers.pop() # blocks path
        attempts += 1

    current_score = evaluate_maze(towers)
    print(f"Initial score: {current_score}")
    
    best_towers = list(towers)
    best_score = current_score
    
    # Simulated Annealing
    T = 100.0
    cooling = 0.995
    
    for i in range(max_iter):
        # Pick random tower
        idx = random.randint(0, len(towers)-1)
        old_pos = towers[idx]
        
        # Move it to random valid spot
        new_x, new_y = random.randint(0, GRID_W-2), random.randint(0, GRID_H-2)
        
        wp_overlap = False
        for wp in WAYPOINTS:
            if not (new_x + 1 < wp[0] or new_x > wp[0] or new_y + 1 < wp[1] or new_y > wp[1]):
                wp_overlap = True
                
        if is_restricted(new_x, new_y) or wp_overlap or (new_x, new_y) in towers:
            continue
            
        towers[idx] = (new_x, new_y)
        new_score = evaluate_maze(towers)
        
        if new_score == -1:
            # Blocked path, revert
            towers[idx] = old_pos
            continue
            
        if new_score > current_score or math.exp((new_score - current_score) / T) > random.random():
            current_score = new_score
            if current_score > best_score:
                best_score = current_score
                best_towers = list(towers)
        else:
            towers[idx] = old_pos
            
        T *= cooling
        if i % 200 == 0:
            print(f"Iteration {i}, Current Score: {current_score}, Best: {best_score}")
            
    return best_towers, best_score

def print_grid(towers):
    grid = get_grid(towers)
    
    # Mark waypoints
    for idx, (x, y) in enumerate(WAYPOINTS):
        grid[y][x] = str(idx)
        
    for ry in range(GRID_H):
        row = ""
        for rx in range(GRID_W):
            if grid[ry][rx] == 1:
                row += "██"
            elif grid[ry][rx] == 0:
                row += ".."
            else:
                row += f"{grid[ry][rx]} "
        print(row)

if __name__ == "__main__":
    towers, score = optimize_maze(50, 3000)
    print(f"Final Best Path Length: {score}")
    print_grid(towers)
    
    with open('solver_maze.json', 'w') as f:
        json.dump({"towers": towers, "score": score}, f)
