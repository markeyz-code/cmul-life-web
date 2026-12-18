import type { MapData, MapLocation } from '@cmul/shared';

export const COLLIDABLE_KINDS = new Set(['academic', 'clinical', 'support', 'social', 'residential', 'spiritual']);

export function isCollidable(location: MapLocation): boolean {
  return COLLIDABLE_KINDS.has(location.kind) && !location.interior;
}

export function approachPoint(location: MapLocation): { x: number; y: number } {
  const cx = location.x + location.w / 2;
  const cy = location.y + location.h / 2;
  const dx = location.entrance.x - cx;
  const dy = location.entrance.y - cy;
  const length = Math.hypot(dx, dy) || 1;
  // Cutaway hospital rooms are walkable: route inside, not just to the doorway.
  const offset = location.interior ? -36 : 34;
  return {
    x: Math.max(18, Math.min(2400 - 18, location.entrance.x + (dx / length) * offset)),
    y: Math.max(18, Math.min(1600 - 18, location.entrance.y + (dy / length) * offset)),
  };
}

export function pointInLocation(x: number, y: number, location: MapLocation): boolean {
  return x >= location.x && x <= location.x + location.w && y >= location.y && y <= location.y + location.h;
}

export function walkable(map: MapData, x: number, y: number, radius = 11): boolean {
  if (x < 8 || y < 8 || x > map.width - 8 || y > map.height - 8) return false;
  for (const location of map.locations) {
    if (!isCollidable(location)) continue;
    if (
      x + radius > location.x - 4 &&
      x - radius < location.x + location.w + 4 &&
      y + radius > location.y - 4 &&
      y - radius < location.y + location.h + 4
    ) {
      return false;
    }
  }
  return true;
}

export function locationAt(map: MapData, x: number, y: number): MapLocation | null {
  for (const location of map.locations) {
    if (pointInLocation(x, y, location)) return location;
  }
  return null;
}

export function nearLocation(map: MapData, x: number, y: number, radius = 88): MapLocation | null {
  let best: MapLocation | null = null;
  let bestDistance = Infinity;
  for (const location of map.locations) {
    if (pointInLocation(x, y, location)) return location;
    const point = approachPoint(location);
    const distance = Math.hypot(x - point.x, y - point.y);
    if (distance < radius && distance < bestDistance) {
      best = location;
      bestDistance = distance;
    }
  }
  return best;
}

interface GridNode {
  x: number;
  y: number;
  g: number;
  f: number;
  parent: GridNode | null;
}

export function findPath(
  map: MapData,
  start: { x: number; y: number },
  goal: { x: number; y: number },
  cell = 38,
): { x: number; y: number }[] {
  const cols = Math.ceil(map.width / cell);
  const rows = Math.ceil(map.height / cell);
  const blocked = (gx: number, gy: number) => {
    const x = gx * cell + cell / 2;
    const y = gy * cell + cell / 2;
    return !walkable(map, x, y, 16);
  };
  const toGrid = (point: { x: number; y: number }) => ({
    gx: Math.max(0, Math.min(cols - 1, Math.floor(point.x / cell))),
    gy: Math.max(0, Math.min(rows - 1, Math.floor(point.y / cell))),
  });
  const startGrid = toGrid(start);
  let goalGrid = toGrid(goal);
  if (blocked(goalGrid.gx, goalGrid.gy)) {
    let found = false;
    for (let radius = 1; radius <= 4 && !found; radius += 1) {
      for (let dx = -radius; dx <= radius && !found; dx += 1) {
        for (let dy = -radius; dy <= radius && !found; dy += 1) {
          const gx = goalGrid.gx + dx;
          const gy = goalGrid.gy + dy;
          if (gx >= 0 && gy >= 0 && gx < cols && gy < rows && !blocked(gx, gy)) {
            goalGrid = { gx, gy };
            found = true;
          }
        }
      }
    }
    if (!found) return [];
  }
  const key = (gx: number, gy: number) => gy * cols + gx;
  const open = new Map<number, GridNode>();
  const closed = new Set<number>();
  const startNode: GridNode = { x: startGrid.gx, y: startGrid.gy, g: 0, f: heuristic(startGrid, goalGrid), parent: null };
  open.set(key(startGrid.gx, startGrid.gy), startNode);
  const neighbours = [
    [1, 0, 1], [-1, 0, 1], [0, 1, 1], [0, -1, 1],
    [1, 1, 1.414], [1, -1, 1.414], [-1, 1, 1.414], [-1, -1, 1.414],
  ];
  let iterations = 0;
  while (open.size && iterations < 5000) {
    iterations += 1;
    let current: GridNode | null = null;
    for (const node of open.values()) {
      if (!current || node.f < current.f) current = node;
    }
    if (!current) break;
    const currentKey = key(current.x, current.y);
    if (current.x === goalGrid.gx && current.y === goalGrid.gy) {
      const raw: { x: number; y: number }[] = [];
      let node: GridNode | null = current;
      while (node) {
        raw.push({ x: node.x * cell + cell / 2, y: node.y * cell + cell / 2 });
        node = node.parent;
      }
      raw.reverse();
      raw[0] = start;
      raw[raw.length - 1] = goal;
      return smoothPath(map, raw);
    }
    open.delete(currentKey);
    closed.add(currentKey);
    for (const [dx, dy, cost] of neighbours) {
      const gx = current.x + dx;
      const gy = current.y + dy;
      if (gx < 0 || gy < 0 || gx >= cols || gy >= rows) continue;
      const nodeKey = key(gx, gy);
      if (closed.has(nodeKey) || blocked(gx, gy)) continue;
      if (dx !== 0 && dy !== 0) {
        if (blocked(current.x + dx, current.y) || blocked(current.x, current.y + dy)) continue;
      }
      const tentative = current.g + cost;
      const existing = open.get(nodeKey);
      if (existing && tentative >= existing.g) continue;
      open.set(nodeKey, {
        x: gx,
        y: gy,
        g: tentative,
        f: tentative + heuristic({ gx, gy }, goalGrid),
        parent: current,
      });
    }
  }
  return [];
}

function heuristic(a: { gx: number; gy: number }, b: { gx: number; gy: number }): number {
  const dx = Math.abs(a.gx - b.gx);
  const dy = Math.abs(a.gy - b.gy);
  return dx + dy + (Math.SQRT2 - 2) * Math.min(dx, dy);
}

function smoothPath(map: MapData, path: { x: number; y: number }[]): { x: number; y: number }[] {
  if (path.length <= 2) return path;
  const result: { x: number; y: number }[] = [path[0]];
  let anchor = 0;
  while (anchor < path.length - 1) {
    let furthest = anchor + 1;
    for (let candidate = path.length - 1; candidate > anchor + 1; candidate -= 1) {
      if (lineWalkable(map, path[anchor], path[candidate])) {
        furthest = candidate;
        break;
      }
    }
    result.push(path[furthest]);
    anchor = furthest;
  }
  return result;
}

function lineWalkable(map: MapData, a: { x: number; y: number }, b: { x: number; y: number }): boolean {
  const steps = Math.ceil(Math.hypot(b.x - a.x, b.y - a.y) / 12);
  for (let index = 1; index <= steps; index += 1) {
    const t = index / steps;
    if (!walkable(map, a.x + (b.x - a.x) * t, a.y + (b.y - a.y) * t, 14)) return false;
  }
  return true;
}
