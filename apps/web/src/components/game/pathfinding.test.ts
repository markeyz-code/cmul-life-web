import { describe, expect, it } from 'vitest';
import type { MapData, MapLocation } from '@cmul/shared';
import { approachPoint, findPath, locationAt, nearLocation, walkable } from './pathfinding';

const room = (id: string, x: number, y: number, w: number, h: number, kind: MapLocation['kind'] = 'academic'): MapLocation => ({
  id,
  name: id,
  shortName: id,
  category: 'Test',
  kind,
  x,
  y,
  w,
  h,
  color: '#000000',
  icon: 'book',
  description: 'test',
  entrance: { x: x + w / 2, y: y + h },
  unlockLevel: 1,
  sampleData: true,
  verifyFlag: 'test',
  actions: [],
});

const map: MapData = {
  id: 'test',
  version: 1,
  name: 'Test map',
  subtitle: '',
  disclaimer: '',
  width: 600,
  height: 600,
  spawn: { x: 20, y: 20 },
  locations: [room('block', 250, 250, 120, 120)],
  roads: [],
  ponds: [],
  trees: [],
  updatedAt: '',
};

describe('campus pathfinding', () => {
  it('blocks walking through buildings and allows the road', () => {
    expect(walkable(map, 300, 300)).toBe(false);
    expect(walkable(map, 30, 30)).toBe(true);
    expect(walkable(map, 245, 300)).toBe(false);
    expect(walkable(map, 100, 300)).toBe(true);
  });

  it('puts the approach point outside the building footprint', () => {
    const point = approachPoint(map.locations[0]);
    expect(point.y).toBeGreaterThan(370);
    expect(walkable(map, point.x, point.y)).toBe(true);
  });

  it('finds a navigable path around an obstacle', () => {
    const path = findPath(map, { x: 100, y: 300 }, { x: 500, y: 300 });
    expect(path.length).toBeGreaterThan(2);
    for (const point of path.slice(1, -1)) {
      expect(walkable(map, point.x, point.y, 8)).toBe(true);
    }
  });

  it('lets players walk into a cutaway hospital room', () => {
    const interior: MapLocation = { ...room('opd', 250, 250, 120, 120, 'clinical'), interior: true };
    const interiorMap: MapData = { ...map, locations: [interior] };
    expect(walkable(interiorMap, 300, 300)).toBe(true);
    const point = approachPoint(interior);
    expect(point.y).toBeLessThan(370);
    expect(point.y).toBeGreaterThan(250);
    expect(walkable(interiorMap, point.x, point.y)).toBe(true);
  });

  it('matches zones and nearest entrances', () => {
    expect(locationAt(map, 300, 300)?.id).toBe('block');
    expect(locationAt(map, 20, 20)).toBeNull();
    expect(nearLocation(map, 310, 390, 60)?.id).toBe('block');
    expect(nearLocation(map, 10, 10, 20)).toBeNull();
  });
});
