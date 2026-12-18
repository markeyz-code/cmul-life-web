import { useEffect, useRef } from 'react';
import type { AmbientNpc, AvatarConfig, MapData, MapLocation, PresencePlayer } from '@cmul/shared';
import { approachPoint, findPath, isCollidable, locationAt, nearLocation, pointInLocation, walkable } from './pathfinding';
import { cn } from '../../lib/cn';

interface Props {
  map: MapData;
  selfName: string;
  selfAvatar: AvatarConfig;
  players: PresencePlayer[];
  npcs?: AmbientNpc[];
  targetZoneId?: string | null;
  selectedNpcId?: string | null;
  thought?: string | null;
  zoom?: number;
  startPoint?: { x: number; y: number };
  hour: number;
  level?: number;
  movementMultiplier?: number;
  lowBandwidth?: boolean;
  onZoneChange?: (location: MapLocation | null) => void;
  onPlayerPosition?: (position: { x: number; y: number }) => void;
  onSelectZone?: (location: MapLocation) => void;
  onSelectNpc?: (npc: AmbientNpc) => void;
  className?: string;
}

interface RenderPlayer {
  x: number;
  y: number;
  targetX: number;
  targetY: number;
  facing: number;
  name: string;
  avatar: AvatarConfig;
  self: boolean;
  emote?: string;
}

const SPAWN_KEY = 'cmul.player.position.v1';
const REMOTE_EMOJI: Record<string, string> = {
  wave: '👋',
  clap: '👏',
  heart: '❤️',
  laugh: '😂',
  book: '📖',
  run: '🏃',
};

export function CampusCanvas({
  map,
  selfName,
  selfAvatar,
  players,
  npcs = [],
  targetZoneId,
  selectedNpcId,
  thought,
  zoom = 1,
  startPoint,
  hour,
  level = 1,
  movementMultiplier = 1,
  lowBandwidth = false,
  onZoneChange,
  onPlayerPosition,
  onSelectZone,
  onSelectNpc,
  className,
}: Props) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const wrapperRef = useRef<HTMLDivElement | null>(null);
  const stateRef = useRef({
    self: {
      x: startPoint?.x ?? map.spawn.x,
      y: startPoint?.y ?? map.spawn.y,
      targetX: startPoint?.x ?? map.spawn.x,
      targetY: startPoint?.y ?? map.spawn.y,
      facing: 1,
      name: selfName,
      avatar: selfAvatar,
      self: true,
    } as RenderPlayer,
    remotes: new Map<string, RenderPlayer>(),
    keys: new Set<string>(),
    moveTarget: null as { x: number; y: number } | null,
    path: [] as { x: number; y: number }[],
    pathIndex: 0,
    nextPathAt: 0,
    routePath: [] as { x: number; y: number }[],
    nextRouteAt: 0,
    dims: { width: 800, height: 600, dpr: 1 },
    camera: { x: 0, y: 0 },
    cameraReady: false,
    currentZoneId: null as string | null,
    selectedId: null as string | null,
    lastEmit: 0,
    lastFrame: 0,
    dash: 0,
    hoverId: null as string | null,
    targetPulse: 0,
  });
  const propsRef = useRef({ map, players, npcs, targetZoneId, selectedNpcId, thought, zoom, onZoneChange, onPlayerPosition, onSelectZone, onSelectNpc, lowBandwidth, hour, selfName, selfAvatar, level, movementMultiplier });
  propsRef.current = { map, players, npcs, targetZoneId, selectedNpcId, thought, zoom, onZoneChange, onPlayerPosition, onSelectZone, onSelectNpc, lowBandwidth, hour, selfName, selfAvatar, level, movementMultiplier };

  useEffect(() => {
    const saved = sessionStorage.getItem(SPAWN_KEY);
    if (saved) {
      try {
        const point = JSON.parse(saved) as { x: number; y: number };
        if (walkable(map, point.x, point.y, 12)) {
          stateRef.current.self.x = point.x;
          stateRef.current.self.y = point.y;
        }
      } catch {
        /* ignore */
      }
    } else if (startPoint) {
      stateRef.current.self.x = startPoint.x;
      stateRef.current.self.y = startPoint.y;
      stateRef.current.self.targetX = startPoint.x;
      stateRef.current.self.targetY = startPoint.y;
    }
    stateRef.current.self.targetX = stateRef.current.self.x;
    stateRef.current.self.targetY = stateRef.current.self.y;
  }, [map]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const wrapper = wrapperRef.current;
    if (!canvas || !wrapper) return;
    const context = canvas.getContext('2d');
    if (!context) return;
    let raf = 0;
    let disposed = false;

    const resize = () => {
      const rect = wrapper.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, lowBandwidth ? 1 : 2);
      stateRef.current.dims = { width: Math.max(280, rect.width), height: Math.max(300, rect.height), dpr };
      stateRef.current.cameraReady = false;
      canvas.width = Math.floor(rect.width * dpr);
      canvas.height = Math.floor(rect.height * dpr);
      canvas.style.width = `${rect.width}px`;
      canvas.style.height = `${rect.height}px`;
    };
    resize();
    const observer = new ResizeObserver(resize);
    observer.observe(wrapper);

    const down = (event: KeyboardEvent) => {
      const tag = (document.activeElement?.tagName || '').toLowerCase();
      if (['input', 'textarea', 'select'].includes(tag) || (document.activeElement as HTMLElement)?.isContentEditable) return;
      if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'w', 'a', 's', 'd', 'W', 'A', 'S', 'D'].includes(event.key)) {
        event.preventDefault();
        stateRef.current.keys.add(event.key.toLowerCase());
        stateRef.current.moveTarget = null;
        stateRef.current.path = [];
      }
    };
    const up = (event: KeyboardEvent) => stateRef.current.keys.delete(event.key.toLowerCase());
    const blur = () => stateRef.current.keys.clear();
    window.addEventListener('keydown', down);
    window.addEventListener('keyup', up);
    window.addEventListener('blur', blur);

    const pickLocation = (clientX: number, clientY: number): MapLocation | null => {
      const rect = canvas.getBoundingClientRect();
      const { camera, dims } = stateRef.current;
      const scale = viewScale(dims.width, dims.height) * (propsRef.current.zoom || 1);
      const wx = (clientX - rect.left) / scale + camera.x;
      const wy = (clientY - rect.top) / scale + camera.y;
      return locationAt(propsRef.current.map, wx, wy);
    };

    const pointerDown = (event: PointerEvent) => {
      if (event.button !== 0 && event.pointerType === 'mouse') return;
      const rect = canvas.getBoundingClientRect();
      const { camera, dims } = stateRef.current;
      const scale = viewScale(dims.width, dims.height) * (propsRef.current.zoom || 1);
      const worldX = (event.clientX - rect.left) / scale + camera.x;
      const worldY = (event.clientY - rect.top) / scale + camera.y;
      const tappedNpc = propsRef.current.npcs.find((npc) => {
        const point = npcDisplayPoint(npc, performance.now());
        return Math.hypot(point.x - worldX, point.y - worldY) < 34;
      });
      if (tappedNpc) {
        propsRef.current.onSelectNpc?.(tappedNpc);
        return;
      }
      const location = pickLocation(event.clientX, event.clientY);
      if (location) {
        stateRef.current.selectedId = location.id;
        propsRef.current.onSelectZone?.(location);
        const point = approachPoint(location);
        stateRef.current.moveTarget = point;
        stateRef.current.path = [];
        stateRef.current.nextPathAt = 0;
        return;
      }
      const wx = worldX;
      const wy = worldY;
      if (walkable(propsRef.current.map, wx, wy)) {
        stateRef.current.moveTarget = { x: wx, y: wy };
        stateRef.current.path = [];
        stateRef.current.nextPathAt = 0;
        stateRef.current.selectedId = null;
      }
    };
    const pointerMove = (event: PointerEvent) => {
      const location = pickLocation(event.clientX, event.clientY);
      stateRef.current.hoverId = location?.id ?? null;
      const rect = canvas.getBoundingClientRect();
      const { camera, dims } = stateRef.current;
      const scale = viewScale(dims.width, dims.height) * (propsRef.current.zoom || 1);
      const worldX = (event.clientX - rect.left) / scale + camera.x;
      const worldY = (event.clientY - rect.top) / scale + camera.y;
      const overNpc = propsRef.current.npcs.some((npc) => {
        const point = npcDisplayPoint(npc, performance.now());
        return Math.hypot(point.x - worldX, point.y - worldY) < 34;
      });
      canvas.style.cursor = overNpc || location ? 'pointer' : 'crosshair';
    };
    canvas.addEventListener('pointerdown', pointerDown);
    canvas.addEventListener('pointermove', pointerMove);

    const draw = (time: number) => {
      if (disposed) return;
      const dt = Math.min(0.05, (time - (stateRef.current.lastFrame || time)) / 1000);
      stateRef.current.lastFrame = time;
      stateRef.current.dash = (stateRef.current.dash + dt * 28) % 20;
      stateRef.current.targetPulse = (Math.sin(time / 380) + 1) / 2;
      const state = stateRef.current;
      const props = propsRef.current;
      state.self.name = props.selfName;
      state.self.avatar = props.selfAvatar;
      const { width: cssWidth, height: cssHeight, dpr } = state.dims;
      const scale = viewScale(cssWidth, cssHeight) * (props.zoom || 1);

      // Movement input
      let vx = 0;
      let vy = 0;
      if (state.keys.has('a') || state.keys.has('arrowleft')) vx -= 1;
      if (state.keys.has('d') || state.keys.has('arrowright')) vx += 1;
      if (state.keys.has('w') || state.keys.has('arrowup')) vy -= 1;
      if (state.keys.has('s') || state.keys.has('arrowdown')) vy += 1;
      if (vx || vy) {
        const length = Math.hypot(vx, vy);
        vx /= length;
        vy /= length;
        state.self.facing = vx < 0 ? -1 : vx > 0 ? 1 : state.self.facing;
        moveWithCollision(props.map, state.self, vx * 195 * props.movementMultiplier * dt, vy * 195 * props.movementMultiplier * dt);
      } else if (state.moveTarget) {
        const dx = state.moveTarget.x - state.self.x;
        const dy = state.moveTarget.y - state.self.y;
        if (Math.hypot(dx, dy) < 10) {
          state.moveTarget = null;
          state.path = [];
        } else {
          if (time > state.nextPathAt) {
            state.path = findPath(props.map, { x: state.self.x, y: state.self.y }, state.moveTarget);
            state.pathIndex = 0;
            state.nextPathAt = time + 1400;
          }
          let waypoint = state.path[state.pathIndex];
          if (!waypoint) waypoint = state.moveTarget;
          const wx = waypoint.x - state.self.x;
          const wy = waypoint.y - state.self.y;
          const distance = Math.hypot(wx, wy);
          if (distance < 12) {
            state.pathIndex = Math.min(state.pathIndex + 1, state.path.length - 1);
          }
          if (distance > 0.001) {
            const speed = 185 * props.movementMultiplier;
            state.self.facing = wx < 0 ? -1 : 1;
            moveWithCollision(props.map, state.self, (wx / distance) * speed * dt, (wy / distance) * speed * dt);
          }
        }
      }

      // Remote interpolation
      const seen = new Set<string>();
      for (const player of props.players) {
        if (player.userId === undefined) continue;
        seen.add(player.socketId);
        const existing = state.remotes.get(player.socketId);
        if (!existing) {
          state.remotes.set(player.socketId, {
            x: player.x,
            y: player.y,
            targetX: player.x,
            targetY: player.y,
            facing: 1,
            name: player.displayName,
            avatar: player.avatar,
            self: false,
            emote: player.emote,
          });
        } else {
          existing.targetX = player.x;
          existing.targetY = player.y;
          existing.name = player.displayName;
          existing.avatar = player.avatar;
          existing.emote = player.emote;
          const fx = player.x - existing.x;
          existing.facing = Math.abs(fx) > 0.5 ? (fx < 0 ? -1 : 1) : existing.facing;
          existing.x += (existing.targetX - existing.x) * Math.min(1, dt * 9);
          existing.y += (existing.targetY - existing.y) * Math.min(1, dt * 9);
        }
      }
      for (const socketId of state.remotes.keys()) {
        if (!seen.has(socketId)) state.remotes.delete(socketId);
      }

      // Camera
      const camW = cssWidth / scale;
      const camH = cssHeight / scale;
      const targetCamX = clamp(state.self.x - camW / 2, 0, Math.max(0, props.map.width - camW));
      const targetCamY = clamp(state.self.y - camH / 2, 0, Math.max(0, props.map.height - camH));
      if (!state.cameraReady) {
        state.camera.x = targetCamX;
        state.camera.y = targetCamY;
        state.cameraReady = true;
      } else {
        state.camera.x += (targetCamX - state.camera.x) * Math.min(1, dt * 8);
        state.camera.y += (targetCamY - state.camera.y) * Math.min(1, dt * 8);
        if (Math.abs(targetCamX - state.camera.x) < 0.1) state.camera.x = targetCamX;
        if (Math.abs(targetCamY - state.camera.y) < 0.1) state.camera.y = targetCamY;
      }

      const ctx = context;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, cssWidth, cssHeight);
      ctx.fillStyle = '#E8DCC2';
      ctx.fillRect(0, 0, cssWidth, cssHeight);
      ctx.setTransform(dpr * scale, 0, 0, dpr * scale, -state.camera.x * scale * dpr, -state.camera.y * scale * dpr);

      const view = {
        x: state.camera.x - 60,
        y: state.camera.y - 60,
        w: camW + 120,
        h: camH + 120,
      };
      drawGround(ctx, props.map, time, props.lowBandwidth);
      drawRoads(ctx, props.map, view);
      drawPonds(ctx, props.map);
      for (const tree of props.map.trees) {
        if (tree.x < view.x || tree.x > view.x + view.w || tree.y < view.y || tree.y > view.y + view.h) continue;
        drawTree(ctx, tree.x, tree.y, tree.r);
      }
      for (const location of props.map.locations) {
        if (
          location.x + location.w < view.x ||
          location.x > view.x + view.w ||
          location.y + location.h < view.y ||
          location.y > view.y + view.h
        ) continue;
        drawLocation(ctx, location, {
          hovered: state.hoverId === location.id,
          selected: state.selectedId === location.id,
          current: state.currentZoneId === location.id,
          target: props.targetZoneId === location.id,
          locked: location.unlockLevel > props.level,
          time,
        });
      }

      // Target + route
      const targetLocation = props.targetZoneId ? props.map.locations.find((location) => location.id === props.targetZoneId) : null;
      if (targetLocation) {
        const target = approachPoint(targetLocation);
        if (time > state.nextRouteAt) {
          state.routePath = findPath(props.map, { x: state.self.x, y: state.self.y }, target);
          state.nextRouteAt = time + 1600;
        }
        drawRoute(ctx, state.routePath, state.dash);
        drawTarget(ctx, target.x, target.y, state.targetPulse);
      } else {
        state.routePath = [];
      }

      // People — draw in y order for a doll-house depth feel.
      const drawables: { y: number; draw: () => void }[] = [];
      for (const remote of state.remotes.values()) {
        if (remote.x < view.x || remote.x > view.x + view.w || remote.y < view.y || remote.y > view.y + view.h) continue;
        drawables.push({
          y: remote.y,
          draw: () => drawPerson(ctx, remote.x, remote.y, remote.avatar, remote.name, false, remote.facing, time, remote.emote),
        });
      }
      const npcDistances = props.npcs
        .map((npc) => ({ npc, distance: Math.hypot(npc.x - state.self.x, npc.y - state.self.y) }))
        .sort((a, b) => a.distance - b.distance);
      const labelIds = new Set(npcDistances.filter((entry) => entry.distance < 145).slice(0, 3).map((entry) => entry.npc.id));
      const speechIds = new Set(npcDistances.filter((entry) => entry.distance < 240).slice(0, 1).map((entry) => entry.npc.id));
      for (const npc of props.npcs) {
        const point = npcDisplayPoint(npc, time);
        if (point.x < view.x || point.x > view.x + view.w || point.y < view.y || point.y > view.y + view.h) continue;
        drawables.push({
          y: point.y,
          draw: () =>
            drawNpc(ctx, npc, point.x, point.y, time, {
              playerX: state.self.x,
              playerY: state.self.y,
              selected: props.selectedNpcId === npc.id,
              lowBandwidth: Boolean(props.lowBandwidth),
              showLabel: props.selectedNpcId === npc.id || labelIds.has(npc.id),
              speak: speechIds.has(npc.id),
            }),
        });
      }
      drawables.sort((a, b) => a.y - b.y);
      for (const item of drawables) item.draw();
      // The active sim is always legible, even in a crowded waiting room.
      drawPerson(ctx, state.self.x, state.self.y, state.self.avatar, state.self.name, true, state.self.facing, time, undefined);
      drawPlumbob(ctx, state.self.x, state.self.y - 86, time, '#D7FF3F');
      if (props.thought) drawThoughtBubble(ctx, state.self.x, state.self.y, props.thought);

      // Time-of-day tint
      const hourNow = props.hour;
      if (hourNow < 6 || hourNow >= 19) {
        ctx.fillStyle = 'rgba(10, 20, 40, 0.32)';
        ctx.fillRect(view.x, view.y, view.w, view.h);
      } else if (hourNow >= 18) {
        ctx.fillStyle = 'rgba(255, 120, 50, 0.08)';
        ctx.fillRect(view.x, view.y, view.w, view.h);
      }

      // Zone detection + reporting
      const near = nearLocation(props.map, state.self.x, state.self.y, 96);
      if ((near?.id ?? null) !== state.currentZoneId) {
        state.currentZoneId = near?.id ?? null;
        props.onZoneChange?.(near ?? null);
      }
      if (time - state.lastEmit > 120) {
        state.lastEmit = time;
        props.onPlayerPosition?.({ x: Math.round(state.self.x), y: Math.round(state.self.y) });
        sessionStorage.setItem(SPAWN_KEY, JSON.stringify({ x: Math.round(state.self.x), y: Math.round(state.self.y) }));
      }

      raf = requestAnimationFrame(draw);
    };

    raf = requestAnimationFrame(draw);
    return () => {
      disposed = true;
      cancelAnimationFrame(raf);
      observer.disconnect();
      window.removeEventListener('keydown', down);
      window.removeEventListener('keyup', up);
      window.removeEventListener('blur', blur);
      canvas.removeEventListener('pointerdown', pointerDown);
      canvas.removeEventListener('pointermove', pointerMove);
    };
  }, [map, lowBandwidth]);

  return (
    <div ref={wrapperRef} className={cn('h-full w-full overflow-hidden bg-[#E8DCC2]', className)}>
      <canvas
        ref={canvasRef}
        className="block h-full w-full touch-none select-none"
        role="application"
        aria-label="Top-down campus map. Use WASD or arrow keys to move, or tap the map. Tap a labelled building to inspect it and set a route."
        tabIndex={0}
      />
      <div className="pointer-events-none absolute bottom-2 left-2 border border-ink/20 bg-paper/85 px-2 py-1 font-mono text-[8px] uppercase tracking-wider text-ink/50 backdrop-blur-sm">
        WASD / arrows / tap to move
      </div>
    </div>
  );
}

export function MiniMap({
  map,
  x,
  y,
  targetZoneId,
  currentZoneId,
}: {
  map: MapData;
  x: number;
  y: number;
  targetZoneId?: string | null;
  currentZoneId?: string | null;
}) {
  return (
    <svg viewBox={`0 0 ${map.width} ${map.height}`} className="h-full w-full" aria-hidden>
      <rect width={map.width} height={map.height} fill="#EFE6D2" />
      {map.roads.map((road, index) => (
        <rect key={index} x={road.x} y={road.y} width={road.w} height={road.h} fill="#514F46" />
      ))}
      {map.locations.map((location) => (
        <rect
          key={location.id}
          x={location.x}
          y={location.y}
          width={location.w}
          height={location.h}
          fill={location.color}
          stroke={currentZoneId === location.id || targetZoneId === location.id ? '#10130F' : 'none'}
          strokeWidth={12}
          opacity={location.id === targetZoneId ? 1 : 0.78}
        />
      ))}
      <circle cx={x} cy={y} r={28} fill="#D7FF3F" stroke="#10130F" strokeWidth={10} />
      <circle cx={x} cy={y} r={10} fill="#FF5A36" />
    </svg>
  );
}

function viewScale(width: number, height: number): number {
  return Math.max(0.5, Math.min(1.15, Math.min(width / 900, height / 620)));
}

function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value));
}

function moveWithCollision(map: MapData, player: { x: number; y: number }, dx: number, dy: number): void {
  if (walkable(map, player.x + dx, player.y, 12)) player.x += dx;
  if (walkable(map, player.x, player.y + dy, 12)) player.y += dy;
}

function drawGround(ctx: CanvasRenderingContext2D, map: MapData, time: number, lowBandwidth: boolean): void {
  ctx.fillStyle = '#E8DCC2';
  ctx.fillRect(0, 0, map.width, map.height);
  ctx.fillStyle = '#D6E5BD';
  roundedRect(ctx, 80, 120, 420, 260, 30);
  ctx.fill();
  roundedRect(ctx, 1500, 1000, 640, 260, 40);
  ctx.fill();
  roundedRect(ctx, 1240, 520, 170, 210, 24);
  ctx.fill();
  ctx.fillStyle = '#CFDDB4';
  roundedRect(ctx, 140, 980, 230, 160, 30);
  ctx.fill();
  if (lowBandwidth) return;
  ctx.fillStyle = 'rgba(16,19,15,0.09)';
  for (let x = 24; x < map.width; x += 64) {
    for (let y = 24; y < map.height; y += 64) {
      ctx.fillRect(x, y, 1.4, 1.4);
    }
  }
  // subtle grass tufts
  ctx.strokeStyle = 'rgba(47,158,68,0.22)';
  ctx.lineWidth = 2;
  for (let index = 0; index < 40; index += 1) {
    const x = (index * 173 + 60) % map.width;
    const y = (index * 97 + 120) % map.height;
    if (isCollidableAt(map, x, y)) continue;
    const sway = Math.sin(time / 800 + index) * 2;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.quadraticCurveTo(x + 2 + sway, y - 8, x + 4 + sway, y - 12);
    ctx.stroke();
  }
}

function isCollidableAt(map: MapData, x: number, y: number): boolean {
  return map.locations.some((location) => isCollidable(location) && pointInLocation(x, y, location));
}

function drawRoads(ctx: CanvasRenderingContext2D, map: MapData, view: { x: number; y: number; w: number; h: number }): void {
  for (const road of map.roads) {
    if (road.x + road.w < view.x || road.x > view.x + view.w || road.y + road.h < view.y || road.y > view.y + view.h) continue;
    ctx.fillStyle = '#48473F';
    ctx.fillRect(road.x, road.y, road.w, road.h);
    ctx.fillStyle = 'rgba(247,241,227,0.1)';
    ctx.fillRect(road.x, road.y, road.w, 2);
    ctx.fillRect(road.x, road.y + road.h - 2, road.w, 2);
    ctx.save();
    ctx.strokeStyle = 'rgba(255,197,61,0.75)';
    ctx.lineWidth = 2.5;
    ctx.setLineDash([18, 18]);
    ctx.beginPath();
    if (road.orientation === 'h') {
      ctx.moveTo(road.x, road.y + road.h / 2);
      ctx.lineTo(road.x + road.w, road.y + road.h / 2);
    } else {
      ctx.moveTo(road.x + road.w / 2, road.y);
      ctx.lineTo(road.x + road.w / 2, road.y + road.h);
    }
    ctx.stroke();
    ctx.restore();
    if (road.label) {
      ctx.save();
      ctx.fillStyle = 'rgba(247,241,227,0.55)';
      ctx.font = '600 15px "IBM Plex Mono", monospace';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      if (road.orientation === 'v') {
        ctx.translate(road.x + road.w / 2, road.y + Math.min(road.h / 2, 300));
        ctx.rotate(-Math.PI / 2);
      } else {
        ctx.translate(road.x + Math.min(road.w / 2, 360), road.y + road.h / 2);
      }
      ctx.fillText(road.label, 0, 0);
      ctx.restore();
    }
  }
}

function drawPonds(ctx: CanvasRenderingContext2D, map: MapData): void {
  for (const pond of map.ponds) {
    ctx.fillStyle = '#78B7D0';
    ctx.strokeStyle = '#10130F';
    ctx.lineWidth = 3;
    roundedRect(ctx, pond.x, pond.y, pond.w, pond.h, 26);
    ctx.fill();
    ctx.stroke();
    ctx.strokeStyle = 'rgba(247,241,227,0.6)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(pond.x + 10, pond.y + pond.h * 0.4);
    ctx.quadraticCurveTo(pond.x + pond.w / 2, pond.y + pond.h * 0.25, pond.x + pond.w - 10, pond.y + pond.h * 0.45);
    ctx.stroke();
  }
}

function drawTree(ctx: CanvasRenderingContext2D, x: number, y: number, radius: number): void {
  ctx.fillStyle = 'rgba(16,19,15,0.16)';
  ctx.beginPath();
  ctx.ellipse(x + 4, y + 7, radius, radius * 0.55, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#2F7A43';
  ctx.strokeStyle = '#10130F';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(x, y, radius, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#4B9B5D';
  ctx.beginPath();
  ctx.arc(x - radius * 0.28, y - radius * 0.28, radius * 0.46, 0, Math.PI * 2);
  ctx.fill();
}


const HOUSE_PALETTE: Record<string, { wall: string; roof: string; trim: string; balcony: string }> = {
  bungalow: { wall: '#F3E3C7', roof: '#A44E2D', trim: '#6E3A22', balcony: '#E6D1AC' },
  duplex: { wall: '#F8F0E3', roof: '#376977', trim: '#264F5A', balcony: '#E6D8C0' },
  hostel: { wall: '#F2E2C8', roof: '#654B3B', trim: '#3F2E23', balcony: '#E8D4B6' },
  block: { wall: '#F4E8D4', roof: '#8D4B33', trim: '#5A2F21', balcony: '#E6D5BC' },
};

function drawRealHouse(
  ctx: CanvasRenderingContext2D,
  location: MapLocation,
  state: { hovered: boolean; selected: boolean; current: boolean; target: boolean; locked: boolean; time: number },
): void {
  const { x, y, w, h } = location;
  const style = location.houseStyle ?? (location.id.includes('hostel') ? 'hostel' : location.id.includes('quarter') || location.id.includes('family') ? 'duplex' : 'bungalow');
  const colors = HOUSE_PALETTE[style] ?? HOUSE_PALETTE.bungalow;
  const yardH = Math.min(27, Math.max(16, h * 0.2));
  const roofH = style === 'hostel' ? Math.min(30, h * 0.26) : style === 'duplex' ? Math.min(48, h * 0.4) : Math.min(40, h * 0.35);
  const eaveY = y + roofH;
  const wallX = x + 8;
  const wallW = w - 16;
  const wallBottom = y + h - yardH - 2;
  const doorX = Math.max(wallX + 26, Math.min(wallX + wallW - 26, location.entrance.x));

  ctx.save();
  // shadow and compound
  ctx.fillStyle = 'rgba(16,19,15,0.18)';
  roundedRect(ctx, x + 8, y + 9, w, h, 9);
  ctx.fill();
  ctx.fillStyle = '#EEE6D5';
  roundedRect(ctx, x, y, w, h, 8);
  ctx.fill();
  ctx.strokeStyle = '#1A1B17';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = '#D6E7BA';
  ctx.fillRect(x + 5, wallBottom - 3, w - 10, yardH + 1);
  ctx.fillStyle = '#D8D0BF';
  ctx.fillRect(doorX - 24, wallBottom - 2, 48, yardH);
  // fence with gate opening
  ctx.strokeStyle = '#5A4733';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(x + 4, y + h - 12);
  ctx.lineTo(x + w - 4, y + h - 12);
  ctx.stroke();
  ctx.lineWidth = 2;
  for (let fx = x + 8; fx < x + w - 8; fx += 13) {
    if (Math.abs(fx - location.entrance.x) < 22) continue;
    ctx.beginPath();
    ctx.moveTo(fx, y + h - 13);
    ctx.lineTo(fx, y + h - 3);
    ctx.stroke();
  }

  // roof
  ctx.fillStyle = colors.roof;
  ctx.strokeStyle = '#1A1B17';
  ctx.lineWidth = 2;
  ctx.beginPath();
  if (style === 'duplex') {
    ctx.moveTo(x + 6, eaveY);
    ctx.lineTo(x + w / 2, y + 4);
    ctx.lineTo(x + w - 6, eaveY);
  } else {
    ctx.moveTo(x + 20, y + 6);
    ctx.lineTo(x + w - 20, y + 6);
    ctx.lineTo(x + w - 2, eaveY);
    ctx.lineTo(x + 2, eaveY);
  }
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = 'rgba(16,19,15,0.14)';
  ctx.beginPath();
  if (style === 'duplex') {
    ctx.moveTo(x + w / 2, y + 4);
    ctx.lineTo(x + w - 6, eaveY);
    ctx.lineTo(x + w / 2, eaveY);
  } else {
    ctx.moveTo(x + w / 2, y + 6);
    ctx.lineTo(x + w - 2, eaveY);
    ctx.lineTo(x + w / 2, eaveY);
  }
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = 'rgba(16,19,15,0.16)';
  ctx.lineWidth = 1;
  for (let row = 0; row < 3; row += 1) {
    const ty = y + 14 + row * (roofH / 3);
    ctx.beginPath();
    ctx.moveTo(x + 16, ty);
    ctx.lineTo(x + w - 16, ty);
    ctx.stroke();
  }

  // facade
  ctx.fillStyle = colors.wall;
  ctx.fillRect(wallX, eaveY, wallW, wallBottom - eaveY);
  ctx.strokeStyle = '#1A1B17';
  ctx.lineWidth = 2;
  ctx.strokeRect(wallX, eaveY, wallW, wallBottom - eaveY);
  ctx.fillStyle = 'rgba(16,19,15,0.08)';
  ctx.fillRect(wallX, wallBottom - 11, wallW, 11);
  ctx.fillStyle = location.color;
  ctx.fillRect(wallX + 3, eaveY + 4, wallW - 6, 5);
  ctx.fillStyle = 'rgba(255,255,255,0.18)';
  ctx.fillRect(wallX + 3, eaveY + 4, wallW - 6, 2);

  const floors = style === 'duplex' ? 2 : 1;
  const floorH = (wallBottom - eaveY - 8) / floors;
  for (let floor = 0; floor < floors; floor += 1) {
    const floorTop = eaveY + 12 + floor * floorH;
    if (style === 'duplex' && floor === 1) {
      ctx.fillStyle = colors.balcony;
      ctx.fillRect(wallX - 4, floorTop + floorH - 17, wallW + 8, 4);
      ctx.strokeStyle = '#1A1B17';
      ctx.lineWidth = 1.3;
      ctx.strokeRect(wallX - 4, floorTop + floorH - 17, wallW + 8, 4);
      ctx.strokeStyle = '#4D4A43';
      ctx.lineWidth = 1;
      for (let rail = wallX; rail <= wallX + wallW; rail += 12) {
        ctx.beginPath();
        ctx.moveTo(rail, floorTop + floorH - 30);
        ctx.lineTo(rail, floorTop + floorH - 17);
        ctx.stroke();
      }
      ctx.beginPath();
      ctx.moveTo(wallX, floorTop + floorH - 30);
      ctx.lineTo(wallX + wallW, floorTop + floorH - 30);
      ctx.stroke();
    }
    const windows = style === 'hostel' ? Math.max(3, Math.floor(w / 46)) : Math.max(2, Math.floor(w / 58));
    for (let index = 0; index < windows; index += 1) {
      const wx = wallX + 20 + index * ((wallW - 40) / Math.max(1, windows - 1));
      if (Math.abs(wx - location.entrance.x) < 24) continue;
      drawTownWindow(ctx, wx - 7, floorTop + 6, 14, 18, true);
      if (index % 2 === 0) drawTownAC(ctx, wx + 9, floorTop + 23);
    }
  }

  // front door and porch
  const doorY = wallBottom - 28;
  if (style === 'bungalow' || style === 'block') {
    ctx.fillStyle = colors.balcony;
    ctx.fillRect(doorX - 30, doorY - 22, 60, 25);
    ctx.strokeStyle = '#1A1B17';
    ctx.lineWidth = 1.3;
    ctx.strokeRect(doorX - 30, doorY - 22, 60, 25);
    ctx.fillStyle = colors.trim;
    ctx.fillRect(doorX - 26, doorY - 18, 5, 48);
    ctx.fillRect(doorX + 21, doorY - 18, 5, 48);
    ctx.fillStyle = '#2A2118';
    ctx.fillRect(doorX - 12, doorY - 6, 24, 34);
    ctx.strokeStyle = 'rgba(255,255,255,0.24)';
    ctx.strokeRect(doorX - 7, doorY - 1, 14, 22);
  } else {
    ctx.fillStyle = colors.trim;
    ctx.fillRect(doorX - 13, doorY, 26, 28);
    ctx.strokeStyle = '#1A1B17';
    ctx.lineWidth = 1.4;
    ctx.strokeRect(doorX - 13, doorY, 26, 28);
    ctx.fillStyle = 'rgba(255,255,255,0.22)';
    ctx.fillRect(doorX - 8, doorY + 5, 16, 16);
  }
  ctx.fillStyle = '#D8D0C0';
  ctx.fillRect(doorX - 20, wallBottom - 2, 40, 4);
  ctx.fillRect(doorX - 26, wallBottom + 3, 52, 4);

  if (style === 'duplex') drawTownCar(ctx, x + w - 44, y + h - yardH + 1, '#D9DCE0');
  if (style === 'bungalow') {
    drawTownTank(ctx, x + w - 32, eaveY - 21);
    drawTownGenerator(ctx, x + 18, y + h - yardH + 2);
  } else if (style === 'hostel') {
    drawTownTank(ctx, x + w - 42, eaveY - 20);
  }
  // house plaque
  ctx.fillStyle = 'rgba(247,241,227,0.92)';
  roundedRect(ctx, wallX + 6, eaveY + 15, 27, 11, 3);
  ctx.fill();
  ctx.strokeStyle = 'rgba(16,19,15,0.3)';
  ctx.lineWidth = 1;
  ctx.stroke();
  ctx.fillStyle = '#1A1B17';
  ctx.font = '600 6px "IBM Plex Mono", monospace';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(location.shortName.slice(0, 10), wallX + 19, eaveY + 21);

  // highlight + entrance marker, same visual language as other buildings
  if (state.target || state.current || state.selected || state.hovered) {
    ctx.strokeStyle = state.target ? '#D7FF3F' : state.current ? '#FF5A36' : state.selected ? '#0B3D2E' : 'rgba(255,255,255,0.9)';
    ctx.lineWidth = state.target || state.current ? 4 : 2.5;
    roundedRect(ctx, x - 2, y - 2, w + 4, h + 4, 10);
    ctx.stroke();
  }
  ctx.translate(location.entrance.x, location.entrance.y);
  ctx.fillStyle = '#10130F';
  ctx.fillRect(-9, -7, 18, 14);
  ctx.fillStyle = '#F7F1E3';
  ctx.fillRect(-5, -3, 10, 6);
  if (state.current || state.hovered) {
    const pulse = state.time % 1600 / 1600;
    ctx.strokeStyle = `rgba(215,255,63,${1 - pulse})`;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(0, 0, 12 + pulse * 18, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.restore();
}

function drawTownWindow(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, bars = false): void {
  ctx.save();
  ctx.fillStyle = '#17232A';
  ctx.fillRect(x, y, w, h);
  ctx.fillStyle = '#9DD0E5';
  ctx.fillRect(x + 2, y + 2, w - 4, h - 4);
  ctx.fillStyle = 'rgba(255,255,255,0.35)';
  ctx.fillRect(x + 2, y + 2, w * 0.35, h * 0.3);
  ctx.strokeStyle = 'rgba(16,19,15,0.85)';
  ctx.lineWidth = 1.2;
  ctx.strokeRect(x, y, w, h);
  ctx.beginPath();
  ctx.moveTo(x + w / 2, y);
  ctx.lineTo(x + w / 2, y + h);
  ctx.moveTo(x, y + h / 2);
  ctx.lineTo(x + w, y + h / 2);
  ctx.stroke();
  if (bars) {
    ctx.strokeStyle = 'rgba(30,30,26,0.75)';
    ctx.lineWidth = 0.8;
    for (let bx = x + 3; bx < x + w; bx += 4) {
      ctx.beginPath();
      ctx.moveTo(bx, y + 1);
      ctx.lineTo(bx, y + h - 1);
      ctx.stroke();
    }
  }
  ctx.fillStyle = '#C9C0B0';
  ctx.fillRect(x - 2, y + h, w + 4, 2);
  ctx.restore();
}

function drawTownAC(ctx: CanvasRenderingContext2D, x: number, y: number): void {
  ctx.save();
  ctx.fillStyle = '#C9CEC9';
  ctx.fillRect(x, y, 10, 7);
  ctx.strokeStyle = '#1A1B17';
  ctx.lineWidth = 0.8;
  ctx.strokeRect(x, y, 10, 7);
  ctx.fillStyle = '#6F807C';
  ctx.fillRect(x + 2, y + 2, 6, 2);
  ctx.restore();
}

function drawTownTank(ctx: CanvasRenderingContext2D, x: number, y: number): void {
  ctx.save();
  ctx.fillStyle = '#2B2B2B';
  ctx.fillRect(x + 4, y + 18, 22, 3);
  ctx.fillStyle = '#F2F2EC';
  ctx.strokeStyle = '#1A1B17';
  ctx.lineWidth = 1.5;
  roundedRect(ctx, x, y, 30, 21, 5);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#D9D5CA';
  ctx.fillRect(x + 2, y + 4, 26, 4);
  ctx.fillStyle = '#65737A';
  ctx.fillRect(x + 13, y + 21, 4, 6);
  ctx.restore();
}

function drawTownGenerator(ctx: CanvasRenderingContext2D, x: number, y: number): void {
  ctx.save();
  ctx.fillStyle = '#38443C';
  roundedRect(ctx, x, y, 25, 14, 3);
  ctx.fill();
  ctx.strokeStyle = '#1A1B17';
  ctx.lineWidth = 1;
  ctx.stroke();
  ctx.fillStyle = '#A8B6A6';
  ctx.fillRect(x + 4, y + 3, 8, 6);
  ctx.fillStyle = '#20231F';
  ctx.fillRect(x + 17, y + 4, 4, 4);
  ctx.restore();
}

function drawTownCar(ctx: CanvasRenderingContext2D, x: number, y: number, color: string): void {
  ctx.save();
  ctx.fillStyle = 'rgba(16,19,15,0.2)';
  ctx.beginPath();
  ctx.ellipse(x + 18, y + 13, 20, 5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = color;
  ctx.strokeStyle = '#1A1B17';
  ctx.lineWidth = 1.2;
  roundedRect(ctx, x, y, 38, 13, 4);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#8CC5E0';
  ctx.fillRect(x + 8, y + 2, 21, 5);
  ctx.strokeStyle = '#1A1B17';
  ctx.strokeRect(x + 8, y + 2, 21, 5);
  ctx.fillStyle = '#1A1B17';
  ctx.beginPath();
  ctx.arc(x + 8, y + 14, 3, 0, Math.PI * 2);
  ctx.arc(x + 30, y + 14, 3, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawLocation(
  ctx: CanvasRenderingContext2D,
  location: MapLocation,
  state: { hovered: boolean; selected: boolean; current: boolean; target: boolean; locked: boolean; time: number },
): void {
  if (location.interior) {
    drawInteriorRoom(ctx, location, state.time, state);
    drawLabel(ctx, location, state);
    if (state.locked) drawLockOverlay(ctx, location);
    return;
  }
  const collidable = isCollidable(location);
  const shadow = 7;
  if (collidable && (location.kind === 'residential' || location.houseStyle)) {
    drawRealHouse(ctx, location, state);
    drawLabel(ctx, location, state);
    if (state.locked) drawLockOverlay(ctx, location);
    return;
  }
  if (!collidable) {
    ctx.save();
    ctx.fillStyle = hexAlpha(location.color, 0.28);
    ctx.strokeStyle = hexAlpha('#10130F', 0.4);
    ctx.lineWidth = 2;
    ctx.setLineDash([10, 8]);
    roundedRect(ctx, location.x, location.y, location.w, location.h, 12);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
    drawLabel(ctx, location, state);
    return;
  }
  ctx.fillStyle = 'rgba(16,19,15,0.2)';
  ctx.fillRect(location.x + shadow, location.y + shadow, location.w, location.h);
  ctx.fillStyle = location.color;
  ctx.fillRect(location.x, location.y, location.w, location.h);
  // roof texture
  ctx.save();
  ctx.beginPath();
  ctx.rect(location.x, location.y, location.w, location.h);
  ctx.clip();
  ctx.strokeStyle = 'rgba(16,19,15,0.12)';
  ctx.lineWidth = 3;
  for (let offset = -location.h; offset < location.w + location.h; offset += 16) {
    ctx.beginPath();
    ctx.moveTo(location.x + offset, location.y);
    ctx.lineTo(location.x + offset + location.h, location.y + location.h);
    ctx.stroke();
  }
  ctx.restore();
  // windows
  ctx.fillStyle = 'rgba(247,241,227,0.8)';
  const cols = Math.max(2, Math.floor(location.w / 52));
  const rows = Math.max(1, Math.floor(location.h / 45));
  for (let row = 0; row < rows; row += 1) {
    for (let col = 0; col < cols; col += 1) {
      const wx = location.x + 18 + col * ((location.w - 36) / Math.max(1, cols - 1));
      const wy = location.y + 18 + row * ((location.h - 36) / Math.max(1, rows - 1));
      if (Math.hypot(wx - location.entrance.x, wy - location.entrance.y) < 34) continue;
      ctx.fillRect(wx - 4, wy - 3, 9, 6);
    }
  }
  ctx.strokeStyle = '#10130F';
  ctx.lineWidth = state.target || state.selected || state.current ? 4 : 2.6;
  if (state.target) ctx.strokeStyle = '#D7FF3F';
  if (state.current) ctx.strokeStyle = '#FF5A36';
  ctx.strokeRect(location.x, location.y, location.w, location.h);
  // entrance marker
  ctx.save();
  ctx.translate(location.entrance.x, location.entrance.y);
  ctx.fillStyle = '#10130F';
  ctx.fillRect(-9, -7, 18, 14);
  ctx.fillStyle = '#F7F1E3';
  ctx.fillRect(-5, -3, 10, 6);
  if (state.current || state.hovered) {
    const pulse = state.time % 1600 / 1600;
    ctx.strokeStyle = `rgba(215,255,63,${1 - pulse})`;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(0, 0, 12 + pulse * 18, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.restore();
  drawLabel(ctx, location, state);
  if (state.locked) drawLockOverlay(ctx, location);
}

function drawLabel(
  ctx: CanvasRenderingContext2D,
  location: MapLocation,
  state: { hovered: boolean; selected: boolean; current: boolean; target: boolean; locked: boolean },
): void {
  ctx.save();
  ctx.font = '700 18px "Space Grotesk", sans-serif';
  const text = location.shortName;
  const width = ctx.measureText(text).width + 20;
  const x = location.x + location.w / 2;
  const y = location.interior ? location.y + 14 : location.y + location.h - 18;
  ctx.fillStyle = state.target ? '#D7FF3F' : state.current ? '#FF5A36' : '#F7F1E3';
  ctx.strokeStyle = '#10130F';
  ctx.lineWidth = 2.5;
  roundedRect(ctx, x - width / 2, y - 17, width, 28, 3);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#10130F';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, x, y - 2);
  ctx.restore();
}

function drawRoute(ctx: CanvasRenderingContext2D, path: { x: number; y: number }[], dash: number): void {
  if (path.length < 2) return;
  ctx.save();
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.beginPath();
  ctx.moveTo(path[0].x, path[0].y);
  for (let index = 1; index < path.length; index += 1) ctx.lineTo(path[index].x, path[index].y);
  ctx.strokeStyle = 'rgba(16,19,15,0.65)';
  ctx.lineWidth = 10;
  ctx.stroke();
  ctx.strokeStyle = '#D7FF3F';
  ctx.lineWidth = 4;
  ctx.setLineDash([13, 11]);
  ctx.lineDashOffset = -dash;
  ctx.stroke();
  ctx.restore();
}

function drawTarget(ctx: CanvasRenderingContext2D, x: number, y: number, pulse: number): void {
  ctx.save();
  ctx.strokeStyle = '#10130F';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(x, y, 24 + pulse * 10, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = '#FF5A36';
  ctx.beginPath();
  ctx.arc(x, y, 10, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#D7FF3F';
  ctx.beginPath();
  ctx.arc(x, y, 4, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawPerson(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  avatar: AvatarConfig,
  name: string,
  self: boolean,
  facing: number,
  time: number,
  emote?: string,
): void {
  const bob = self ? Math.sin(time / 160) * 1.2 : 0;
  ctx.save();
  ctx.translate(x, y + bob);
  ctx.fillStyle = 'rgba(16,19,15,0.25)';
  ctx.beginPath();
  ctx.ellipse(0, 10, 13, 5, 0, 0, Math.PI * 2);
  ctx.fill();
  if (self) {
    ctx.strokeStyle = '#D7FF3F';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.ellipse(0, 10, 15, 7, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  // legs
  ctx.fillStyle = '#1B1A17';
  ctx.fillRect(-7, 3, 5, 10);
  ctx.fillRect(2, 3, 5, 10);
  // body
  ctx.fillStyle = avatar.outfit;
  ctx.strokeStyle = '#10130F';
  ctx.lineWidth = 2;
  roundedRect(ctx, -10, -10, 20, 17, 5);
  ctx.fill();
  ctx.stroke();
  // arms
  ctx.strokeStyle = avatar.skin;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(-10, -5);
  ctx.lineTo(-13, 3);
  ctx.moveTo(10, -5);
  ctx.lineTo(13, 3);
  ctx.stroke();
  // head
  ctx.fillStyle = avatar.skin;
  ctx.beginPath();
  ctx.arc(0, -18, 9, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#10130F';
  ctx.lineWidth = 1.8;
  ctx.stroke();
  // hair
  ctx.fillStyle = avatar.hairColor || '#1A1410';
  if (avatar.hair === 'covered' || avatar.accessory === 'headwrap') {
    ctx.fillStyle = avatar.accessory === 'headwrap' ? '#FF5A36' : avatar.hairColor || '#F7F1E3';
    ctx.beginPath();
    ctx.arc(0, -20, 10, Math.PI, Math.PI * 2);
    ctx.fill();
  } else if (avatar.hair === 'cap') {
    ctx.fillStyle = '#1D4ED8';
    ctx.fillRect(-10, -29, 20, 6);
    ctx.fillRect(-4, -33, 15, 5);
  } else if (avatar.hair === 'afro' || avatar.hair === 'bun') {
    ctx.beginPath();
    ctx.arc(0, -23, 11, 0, Math.PI * 2);
    ctx.fill();
  } else {
    ctx.beginPath();
    ctx.arc(0, -22, 9, Math.PI, Math.PI * 2);
    ctx.fill();
  }
  // eyes
  ctx.fillStyle = '#10130F';
  ctx.beginPath();
  ctx.arc(facing > 0 ? 2 : -2, -19, 1.2, 0, Math.PI * 2);
  ctx.arc(facing > 0 ? 6 : -6, -19, 1.2, 0, Math.PI * 2);
  ctx.fill();
  // name
  ctx.font = self ? '700 12px "Space Grotesk", sans-serif' : '600 11px "Space Grotesk", sans-serif';
  const label = self ? `${name} · YOU` : name;
  const width = ctx.measureText(label).width + 12;
  ctx.fillStyle = self ? '#D7FF3F' : '#F7F1E3';
  ctx.strokeStyle = '#10130F';
  ctx.lineWidth = 1.5;
  roundedRect(ctx, -width / 2, -54, width, 17, 3);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#10130F';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(label, 0, -45);
  if (emote) {
    ctx.font = '19px "Space Grotesk", sans-serif';
    ctx.fillStyle = '#F7F1E3';
    ctx.strokeStyle = '#10130F';
    ctx.lineWidth = 2;
    roundedRect(ctx, -15, -86, 30, 26, 8);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#10130F';
    ctx.fillText(REMOTE_EMOJI[emote] ?? '✨', 0, -72);
  }
  ctx.restore();
}


// ---------------------------------------------------------------------------
// Sims-inspired cutaway rooms, interactive fictional characters and mood UI
// ---------------------------------------------------------------------------

function drawLockOverlay(ctx: CanvasRenderingContext2D, location: MapLocation): void {
  ctx.save();
  ctx.fillStyle = 'rgba(16,19,15,0.55)';
  ctx.fillRect(location.x, location.y, location.w, location.h);
  const cx = location.x + location.w / 2;
  const cy = location.y + location.h / 2 - 18;
  ctx.fillStyle = '#F7F1E3';
  ctx.strokeStyle = '#10130F';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(cx, cy, 19, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#10130F';
  ctx.fillRect(cx - 7, cy - 2, 14, 11);
  ctx.strokeStyle = '#10130F';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.arc(cx, cy - 3, 5, Math.PI, Math.PI * 2);
  ctx.stroke();
  ctx.font = '700 14px "IBM Plex Mono", monospace';
  ctx.textAlign = 'center';
  ctx.fillStyle = '#D7FF3F';
  ctx.fillText(`LV ${location.unlockLevel}`, cx, cy + 28);
  ctx.restore();
}

const INTERIOR_FLOORS: Record<string, { floor: string; accent: string; wall: string }> = {
  Emergency: { floor: '#FFE4DE', accent: '#D7263D', wall: '#F7F1E3' },
  Outpatient: { floor: '#E6F3F7', accent: '#1D4ED8', wall: '#F7F1E3' },
  Records: { floor: '#FFF3D4', accent: '#F59E0B', wall: '#F7F1E3' },
  Payments: { floor: '#FFF1C7', accent: '#D97706', wall: '#F7F1E3' },
  Diagnostics: { floor: '#E0F5F1', accent: '#0E7490', wall: '#F7F1E3' },
  Pharmacy: { floor: '#E6F7DF', accent: '#2F9E44', wall: '#F7F1E3' },
  Wards: { floor: '#E7EEFA', accent: '#1D4ED8', wall: '#F7F1E3' },
  Theatre: { floor: '#EEE7FB', accent: '#7C3AED', wall: '#F7F1E3' },
};

function drawInteriorRoom(
  ctx: CanvasRenderingContext2D,
  location: MapLocation,
  time: number,
  state: { hovered: boolean; selected: boolean; current: boolean; target: boolean; locked: boolean },
): void {
  const { x, y, w, h } = location;
  const style = INTERIOR_FLOORS[location.category] ?? { floor: '#F7F1E3', accent: '#0B3D2E', wall: '#F7F1E3' };
  ctx.save();
  ctx.fillStyle = 'rgba(16,19,15,0.16)';
  roundedRect(ctx, x + 7, y + 7, w, h, 12);
  ctx.fill();
  ctx.fillStyle = style.floor;
  roundedRect(ctx, x, y, w, h, 12);
  ctx.fill();

  // Tiled hospital floor
  ctx.save();
  roundedRect(ctx, x, y, w, h, 12);
  ctx.clip();
  ctx.strokeStyle = 'rgba(16,19,15,0.07)';
  ctx.lineWidth = 1.3;
  for (let tx = x + 18; tx < x + w; tx += 30) {
    ctx.beginPath();
    ctx.moveTo(tx, y);
    ctx.lineTo(tx, y + h);
    ctx.stroke();
  }
  for (let ty = y + 18; ty < y + h; ty += 30) {
    ctx.beginPath();
    ctx.moveTo(x, ty);
    ctx.lineTo(x + w, ty);
    ctx.stroke();
  }

  // Per-department cutaway furniture
  if (location.id === 'outpatient-clinic') {
    drawCounter(ctx, x + 18, y + 42, w - 36, 30, '#F7F1E3', style.accent);
    drawMonitor(ctx, x + 36, y + 48);
    drawChairRow(ctx, x + 24, y + 102, 4, '#4FA3C7');
    drawChairRow(ctx, x + 24, y + 142, 4, '#4FA3C7');
    drawFan(ctx, x + w * 0.62, y + 112, 15, time);
    drawHandGel(ctx, x + w - 28, y + 82);
    drawFloorSign(ctx, x + 20, y + h - 28, 'WAITING AREA', style.accent);
    drawScreen(ctx, x + w - 92, y + 45, 'CLINIC 1', style.accent);
  } else if (location.id === 'luth-ae') {
    drawCounter(ctx, x + 16, y + 44, w * 0.37, 28, '#F7F1E3', style.accent);
    drawMonitor(ctx, x + 30, y + 50);
    drawCurtain(ctx, x + w * 0.55, y + 44, w * 0.38, h * 0.46, '#E7A5A5');
    drawStretcher(ctx, x + 24, y + h - 48);
    drawStretcher(ctx, x + 108, y + h - 48);
    drawWheelchairIcon(ctx, x + w - 50, y + h - 42, style.accent);
    ctx.strokeStyle = 'rgba(215,38,61,0.35)';
    ctx.lineWidth = 3;
    ctx.setLineDash([8, 8]);
    ctx.beginPath();
    ctx.moveTo(x + 14, y + 94);
    ctx.lineTo(x + w - 14, y + 94);
    ctx.stroke();
    ctx.setLineDash([]);
    drawFan(ctx, x + w * 0.53, y + 118, 15, time);
    drawFloorSign(ctx, x + 18, y + h - 76, 'TRIAGE', style.accent);
  } else if (location.id === 'records-registration') {
    drawCounter(ctx, x + 18, y + 42, w - 36, 34, '#F7F1E3', style.accent);
    for (let window = 0; window < 3; window += 1) {
      drawWindow(ctx, x + 32 + window * ((w - 64) / 2.7), y + 44, 40, 30, '#F59E0B');
    }
    drawFolderStack(ctx, x + 30, y + 83);
    drawFolderStack(ctx, x + w - 54, y + 83);
    drawQueueRail(ctx, x + 22, y + 118, w - 44);
    drawChairRow(ctx, x + 24, y + h - 38, 3, '#FFC53D');
    drawScreen(ctx, x + w / 2 - 35, y + 16, 'RECORDS', style.accent);
  } else if (location.id === 'cashier') {
    drawCounter(ctx, x + 18, y + 42, w - 36, 34, '#F7F1E3', style.accent);
    drawWindow(ctx, x + 28, y + 44, 48, 30, '#D97706');
    drawWindow(ctx, x + 92, y + 44, 48, 30, '#D97706');
    drawQueueRail(ctx, x + 22, y + 120, w - 44);
    drawScreen(ctx, x + w / 2 - 38, y + 16, 'CASHIER', style.accent);
    drawHandGel(ctx, x + w - 28, y + 88);
  } else if (location.id === 'main-lab') {
    drawLabBench(ctx, x + 16, y + 46, w * 0.44, 30);
    drawLabBench(ctx, x + w - 130, y + 46, 114, 30);
    drawShelf(ctx, x + 16, y + h - 66, 70, 40);
    drawSampleRack(ctx, x + w - 90, y + h - 58);
    drawFan(ctx, x + w * 0.52, y + h * 0.55, 12, time);
    drawFloorSign(ctx, x + 18, y + 100, 'SAMPLE BENCH', style.accent);
  } else if (location.id === 'radiology') {
    drawScanner(ctx, x + w * 0.58, y + h * 0.58);
    drawCounter(ctx, x + 16, y + 46, 105, 28, '#F7F1E3', style.accent);
    drawMonitor(ctx, x + 28, y + 52);
    drawChairRow(ctx, x + 20, y + h - 38, 2, '#0EA5E9');
    drawFloorSign(ctx, x + 18, y + 94, 'IMAGING', style.accent);
  } else if (location.id === 'pharmacy') {
    drawShelf(ctx, x + 16, y + 44, w - 32, 32);
    drawShelf(ctx, x + 16, y + 82, w - 32, 28);
    drawCounter(ctx, x + 24, y + h - 68, w - 48, 28, '#F7F1E3', style.accent);
    drawBags(ctx, x + 34, y + h - 34);
    drawScreen(ctx, x + w / 2 - 36, y + 13, 'PHARMACY', style.accent);
  } else if (location.id === 'wards') {
    drawBed(ctx, x + 16, y + 44, 56, 38, '#BFD7F7');
    drawBed(ctx, x + 16, y + 104, 56, 38, '#BFD7F7');
    drawBed(ctx, x + w - 72, y + 44, 56, 38, '#BFD7F7');
    drawBed(ctx, x + w - 72, y + 104, 56, 38, '#BFD7F7');
    drawCounter(ctx, x + w / 2 - 48, y + 54, 96, 24, '#F7F1E3', style.accent);
    drawScreen(ctx, x + w / 2 - 42, y + 16, 'NURSES STATION', style.accent);
    drawCurtain(ctx, x + 82, y + 40, 44, 110, '#BFD7F7');
  } else if (location.id === 'theatre-complex') {
    drawOperatingTable(ctx, x + w / 2, y + h / 2);
    drawSurgicalLight(ctx, x + w * 0.32, y + h * 0.3);
    drawSurgicalLight(ctx, x + w * 0.68, y + h * 0.3);
    drawShelf(ctx, x + 16, y + h - 54, 80, 32);
    drawFloorSign(ctx, x + 18, y + 40, 'RESTRICTED · SAMPLE', style.accent);
  }

  // sample / no-official-route marker
  ctx.font = '600 8px "IBM Plex Mono", monospace';
  ctx.fillStyle = 'rgba(16,19,15,0.35)';
  ctx.textAlign = 'right';
  ctx.fillText('FICTIONAL SAMPLE ROOM', x + w - 14, y + h - 10);

  // Door mat and wall
  ctx.restore();
  ctx.strokeStyle = '#10130F';
  ctx.lineWidth = 7;
  roundedRect(ctx, x, y, w, h, 12);
  ctx.stroke();
  ctx.strokeStyle = style.wall;
  ctx.lineWidth = 2;
  roundedRect(ctx, x + 5, y + 5, w - 10, h - 10, 9);
  ctx.stroke();

  // Cut a doorway into the wall.
  const bottomDoor = location.entrance.y > y + h - 8;
  const topDoor = location.entrance.y < y + 8;
  const leftDoor = location.entrance.x < x + 8;
  const rightDoor = location.entrance.x > x + w - 8;
  ctx.fillStyle = style.floor;
  if (bottomDoor) ctx.fillRect(x + w / 2 - 28, y + h - 9, 56, 18);
  if (topDoor) ctx.fillRect(location.entrance.x - 28, y - 9, 56, 18);
  if (leftDoor) ctx.fillRect(x - 9, location.entrance.y - 28, 18, 56);
  if (rightDoor) ctx.fillRect(x + w - 9, location.entrance.y - 28, 18, 56);
  ctx.fillStyle = '#FFC53D';
  ctx.strokeStyle = '#10130F';
  ctx.lineWidth = 2;
  roundedRect(ctx, location.entrance.x - 20, location.entrance.y - 7, 40, 14, 4);
  ctx.fill();
  ctx.stroke();
  ctx.font = '700 7px "IBM Plex Mono", monospace';
  ctx.fillStyle = '#10130F';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('ENTER', location.entrance.x, location.entrance.y);

  if (state.target || state.current || state.selected) {
    ctx.strokeStyle = state.target ? '#D7FF3F' : state.current ? '#FF5A36' : '#0B3D2E';
    ctx.lineWidth = 4;
    roundedRect(ctx, x - 2, y - 2, w + 4, h + 4, 14);
    ctx.stroke();
  }
  ctx.restore();
}

function drawCounter(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, fill: string, accent: string): void {
  ctx.save();
  ctx.fillStyle = '#10130F';
  roundedRect(ctx, x + 2, y + 3, w, h, 4);
  ctx.fill();
  ctx.fillStyle = fill;
  roundedRect(ctx, x, y, w, h, 4);
  ctx.fill();
  ctx.strokeStyle = '#10130F';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = accent;
  ctx.fillRect(x, y + h - 7, w, 5);
  ctx.restore();
}

function drawWindow(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, color: string): void {
  ctx.save();
  ctx.fillStyle = 'rgba(247,241,227,0.75)';
  ctx.fillRect(x, y + 4, w, h - 8);
  ctx.strokeStyle = color;
  ctx.lineWidth = 2;
  ctx.strokeRect(x, y + 4, w, h - 8);
  ctx.fillStyle = 'rgba(255,255,255,0.35)';
  ctx.fillRect(x + 4, y + 8, w / 3, h - 16);
  ctx.restore();
}

function drawMonitor(ctx: CanvasRenderingContext2D, x: number, y: number): void {
  ctx.save();
  ctx.fillStyle = '#10130F';
  roundedRect(ctx, x, y, 20, 14, 2);
  ctx.fill();
  ctx.fillStyle = '#BFF0D4';
  ctx.fillRect(x + 3, y + 3, 14, 6);
  ctx.restore();
}

function drawChairRow(ctx: CanvasRenderingContext2D, x: number, y: number, count: number, color: string): void {
  for (let index = 0; index < count; index += 1) {
    drawChair(ctx, x + index * 31, y, color);
  }
}

function drawChair(ctx: CanvasRenderingContext2D, x: number, y: number, color: string): void {
  ctx.save();
  ctx.fillStyle = 'rgba(16,19,15,0.18)';
  ctx.fillRect(x + 2, y + 2, 20, 16);
  ctx.fillStyle = color;
  ctx.fillRect(x, y, 20, 16);
  ctx.strokeStyle = '#10130F';
  ctx.lineWidth = 1.5;
  ctx.strokeRect(x, y, 20, 16);
  ctx.fillStyle = 'rgba(255,255,255,0.5)';
  ctx.fillRect(x + 3, y + 3, 14, 4);
  ctx.restore();
}

function drawFan(ctx: CanvasRenderingContext2D, x: number, y: number, radius: number, time: number): void {
  ctx.save();
  ctx.translate(x, y);
  ctx.strokeStyle = 'rgba(16,19,15,0.35)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.arc(0, 0, radius, 0, Math.PI * 2);
  ctx.stroke();
  ctx.rotate(time / 220);
  ctx.fillStyle = 'rgba(247,241,227,0.9)';
  ctx.strokeStyle = '#10130F';
  ctx.lineWidth = 1;
  for (let blade = 0; blade < 3; blade += 1) {
    ctx.rotate((Math.PI * 2) / 3);
    ctx.beginPath();
    ctx.ellipse(radius * 0.48, 0, radius * 0.48, radius * 0.18, 0.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }
  ctx.restore();
}

function drawHandGel(ctx: CanvasRenderingContext2D, x: number, y: number): void {
  ctx.save();
  ctx.fillStyle = '#F7F1E3';
  ctx.strokeStyle = '#10130F';
  ctx.lineWidth = 1.5;
  roundedRect(ctx, x - 7, y - 4, 14, 18, 3);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#2F9E44';
  ctx.fillRect(x - 3, y, 6, 7);
  ctx.fillStyle = '#10130F';
  ctx.font = '600 5px "IBM Plex Mono", monospace';
  ctx.textAlign = 'center';
  ctx.fillText('GEL', x, y + 21);
  ctx.restore();
}

function drawFloorSign(ctx: CanvasRenderingContext2D, x: number, y: number, label: string, color: string): void {
  ctx.save();
  ctx.fillStyle = 'rgba(247,241,227,0.7)';
  ctx.strokeStyle = color;
  ctx.lineWidth = 1;
  roundedRect(ctx, x, y, 76, 15, 3);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#10130F';
  ctx.font = '600 6.5px "IBM Plex Mono", monospace';
  ctx.textAlign = 'center';
  ctx.fillText(label, x + 38, y + 10);
  ctx.restore();
}

function drawScreen(ctx: CanvasRenderingContext2D, x: number, y: number, label: string, color: string): void {
  ctx.save();
  ctx.fillStyle = '#10130F';
  ctx.fillRect(x - 2, y + 2, 74, 18);
  ctx.fillStyle = color;
  ctx.fillRect(x, y, 70, 14);
  ctx.fillStyle = '#10130F';
  ctx.font = '700 6px "IBM Plex Mono", monospace';
  ctx.textAlign = 'center';
  ctx.fillText(label, x + 35, y + 9);
  ctx.restore();
}

function drawFolderStack(ctx: CanvasRenderingContext2D, x: number, y: number): void {
  ctx.save();
  for (let index = 0; index < 4; index += 1) {
    ctx.fillStyle = ['#FFC53D', '#F59E0B', '#F7F1E3', '#FF5A36'][index];
    ctx.strokeStyle = '#10130F';
    ctx.lineWidth = 0.8;
    ctx.fillRect(x + index * 3, y + index * 2, 18, 6);
    ctx.strokeRect(x + index * 3, y + index * 2, 18, 6);
  }
  ctx.restore();
}

function drawQueueRail(ctx: CanvasRenderingContext2D, x: number, y: number, w: number): void {
  ctx.save();
  ctx.strokeStyle = 'rgba(16,19,15,0.45)';
  ctx.lineWidth = 2;
  ctx.setLineDash([7, 6]);
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.lineTo(x + w, y);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.fillStyle = 'rgba(255,197,61,0.75)';
  ctx.fillRect(x, y - 2, 7, 4);
  ctx.fillRect(x + w - 7, y - 2, 7, 4);
  ctx.restore();
}

function drawLabBench(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number): void {
  ctx.save();
  ctx.fillStyle = '#F7F1E3';
  ctx.strokeStyle = '#10130F';
  ctx.lineWidth = 1.5;
  ctx.fillRect(x, y, w, h);
  ctx.strokeRect(x, y, w, h);
  for (let index = 0; index < Math.floor(w / 16); index += 1) {
    ctx.fillStyle = ['#78B7D0', '#D7FF3F', '#FF5A36'][index % 3];
    ctx.fillRect(x + 6 + index * 14, y + 8, 5, 11);
  }
  ctx.restore();
}

function drawShelf(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number): void {
  ctx.save();
  ctx.fillStyle = '#E8D9B8';
  ctx.strokeStyle = '#10130F';
  ctx.lineWidth = 1.5;
  ctx.fillRect(x, y, w, h);
  ctx.strokeRect(x, y, w, h);
  for (let row = 0; row < 3; row += 1) {
    ctx.fillStyle = 'rgba(16,19,15,0.18)';
    ctx.fillRect(x + 3, y + 6 + row * ((h - 10) / 3), w - 6, 2);
    for (let col = 0; col < 6; col += 1) {
      ctx.fillStyle = ['#FFC53D', '#2F9E44', '#1D4ED8', '#FF5A36', '#7C3AED'][(row + col) % 5];
      ctx.fillRect(x + 7 + col * ((w - 14) / 6), y + 2 + row * ((h - 10) / 3), 5, 6);
    }
  }
  ctx.restore();
}

function drawSampleRack(ctx: CanvasRenderingContext2D, x: number, y: number): void {
  ctx.save();
  ctx.fillStyle = '#F7F1E3';
  ctx.strokeStyle = '#10130F';
  ctx.lineWidth = 1.2;
  for (let index = 0; index < 4; index += 1) {
    ctx.fillRect(x + index * 8, y + 4, 5, 15);
    ctx.strokeRect(x + index * 8, y + 4, 5, 15);
    ctx.fillStyle = '#D7263D';
    ctx.fillRect(x + index * 8 + 1, y + 6, 3, 4);
    ctx.fillStyle = '#F7F1E3';
  }
  ctx.restore();
}

function drawBags(ctx: CanvasRenderingContext2D, x: number, y: number): void {
  ctx.save();
  ctx.fillStyle = '#F7F1E3';
  ctx.strokeStyle = '#10130F';
  ctx.lineWidth = 1;
  for (let index = 0; index < 3; index += 1) {
    roundedRect(ctx, x + index * 13, y, 10, 14, 2);
    ctx.fill();
    ctx.stroke();
  }
  ctx.fillStyle = '#2F9E44';
  ctx.fillRect(x + 1, y + 2, 8, 3);
  ctx.restore();
}

function drawBed(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, blanket: string): void {
  ctx.save();
  ctx.fillStyle = '#F7F1E3';
  ctx.strokeStyle = '#10130F';
  ctx.lineWidth = 1.5;
  roundedRect(ctx, x, y, w, h, 4);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = blanket;
  roundedRect(ctx, x + 3, y + h * 0.38, w - 6, h * 0.58, 3);
  ctx.fill();
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(x + 5, y + 4, w - 10, 10);
  ctx.fillStyle = '#10130F';
  ctx.fillRect(x + w - 5, y + h - 4, 3, 9);
  ctx.restore();
}

function drawCurtain(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, color: string): void {
  ctx.save();
  ctx.strokeStyle = 'rgba(16,19,15,0.35)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.lineTo(x, y + h);
  ctx.stroke();
  ctx.fillStyle = color;
  ctx.globalAlpha = 0.55;
  for (let index = 0; index < Math.floor(h / 11); index += 1) {
    ctx.beginPath();
    ctx.ellipse(x - 5 + Math.sin(index) * 2, y + 7 + index * 11, 7, 8, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
  ctx.restore();
}

function drawStretcher(ctx: CanvasRenderingContext2D, x: number, y: number): void {
  ctx.save();
  ctx.fillStyle = '#F7F1E3';
  ctx.strokeStyle = '#10130F';
  ctx.lineWidth = 1.5;
  roundedRect(ctx, x, y, 62, 25, 4);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#D7263D';
  ctx.fillRect(x + 4, y + 4, 54, 4);
  ctx.strokeStyle = '#10130F';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(x + 12, y + 29, 4, 0, Math.PI * 2);
  ctx.arc(x + 50, y + 29, 4, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();
}

function drawWheelchairIcon(ctx: CanvasRenderingContext2D, x: number, y: number, color: string): void {
  ctx.save();
  ctx.strokeStyle = color;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(x, y, 8, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(x + 8, y);
  ctx.lineTo(x + 15, y);
  ctx.lineTo(x + 17, y + 7);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(x + 17, y + 11, 6, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();
}

function drawScanner(ctx: CanvasRenderingContext2D, x: number, y: number): void {
  ctx.save();
  ctx.fillStyle = '#E8D9B8';
  ctx.strokeStyle = '#10130F';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.ellipse(x, y, 46, 30, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#78B7D0';
  ctx.beginPath();
  ctx.ellipse(x, y, 28, 16, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#F7F1E3';
  ctx.fillRect(x - 9, y - 5, 18, 10);
  ctx.strokeRect(x - 9, y - 5, 18, 10);
  ctx.restore();
}

function drawOperatingTable(ctx: CanvasRenderingContext2D, x: number, y: number): void {
  ctx.save();
  ctx.fillStyle = '#F7F1E3';
  ctx.strokeStyle = '#10130F';
  ctx.lineWidth = 2;
  roundedRect(ctx, x - 40, y - 16, 80, 30, 6);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#7C3AED';
  ctx.fillRect(x - 34, y - 10, 68, 7);
  ctx.fillStyle = '#10130F';
  ctx.fillRect(x - 23, y + 14, 4, 12);
  ctx.fillRect(x + 19, y + 14, 4, 12);
  ctx.restore();
}

function drawSurgicalLight(ctx: CanvasRenderingContext2D, x: number, y: number): void {
  ctx.save();
  ctx.strokeStyle = '#10130F';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(x, y - 20);
  ctx.lineTo(x, y);
  ctx.stroke();
  ctx.fillStyle = '#D7FF3F';
  ctx.strokeStyle = '#10130F';
  ctx.beginPath();
  ctx.arc(x, y + 3, 10, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.restore();
}

// ---------------------------------------------------------------------------
// Characters
// ---------------------------------------------------------------------------

const NPC_MOOD_META: Record<string, { emoji: string; color: string }> = {
  content: { emoji: '🙂', color: '#D7FF3F' },
  cheerful: { emoji: '😄', color: '#FFC53D' },
  busy: { emoji: '💼', color: '#FFC53D' },
  tired: { emoji: '😴', color: '#C4B5FD' },
  worried: { emoji: '😟', color: '#FF9F86' },
  friendly: { emoji: '😊', color: '#BFF0D4' },
  focused: { emoji: '🧠', color: '#A5D8FF' },
  in_discomfort: { emoji: '😣', color: '#FF8A8A' },
  calm: { emoji: '😌', color: '#E8D9B8' },
};

function npcHash(value: string): number {
  let hash = 0;
  for (let index = 0; index < value.length; index += 1) hash = (hash * 31 + value.charCodeAt(index)) >>> 0;
  return hash;
}

function npcDisplayPoint(npc: AmbientNpc, time: number): { x: number; y: number } {
  const seed = npcHash(npc.id);
  const drift = npc.kind === 'staff' ? 1.2 : 2.4;
  return {
    x: npc.x + Math.sin(time / 3800 + seed) * drift,
    y: npc.y + Math.cos(time / 5100 + seed) * drift * 0.55,
  };
}

function drawNpc(
  ctx: CanvasRenderingContext2D,
  npc: AmbientNpc,
  x: number,
  y: number,
  time: number,
  opts: { playerX: number; playerY: number; selected: boolean; lowBandwidth: boolean; showLabel: boolean; speak: boolean },
): void {
  const scale = npc.ageGroup === 'child' ? 0.72 : npc.ageGroup === 'elder' ? 0.92 : 1;
  const seed = npcHash(npc.id);
  const facing = Math.sin(time / 3600 + seed) > 0 ? 1 : -1;
  const bob = Math.sin(time / 420 + seed) * 0.8;
  const meta = NPC_MOOD_META[npc.mood] ?? NPC_MOOD_META.content;
  const distance = Math.hypot(opts.playerX - x, opts.playerY - y);

  ctx.save();
  ctx.translate(x, y + bob);
  ctx.scale(scale, scale);
  if (opts.selected) {
    ctx.strokeStyle = '#D7FF3F';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.ellipse(0, 10, 17, 8, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  if (npc.prop === 'wheelchair') drawWheelchair(ctx);
  ctx.fillStyle = 'rgba(16,19,15,0.25)';
  ctx.beginPath();
  ctx.ellipse(0, 11, 13, 5, 0, 0, Math.PI * 2);
  ctx.fill();
  // legs
  ctx.fillStyle = '#1B1A17';
  ctx.fillRect(-7, 3, 5, 10);
  ctx.fillRect(2, 3, 5, 10);
  // body
  ctx.fillStyle = npc.avatar.outfit;
  ctx.strokeStyle = '#10130F';
  ctx.lineWidth = 2;
  roundedRect(ctx, -10, -10, 20, 17, 5);
  ctx.fill();
  ctx.stroke();
  // arms
  ctx.strokeStyle = npc.avatar.skin;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(-10, -5);
  ctx.lineTo(-13, 3);
  ctx.moveTo(10, -5);
  ctx.lineTo(13, 3);
  ctx.stroke();
  // head
  ctx.fillStyle = npc.avatar.skin;
  ctx.beginPath();
  ctx.arc(0, -18, 9, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#10130F';
  ctx.lineWidth = 1.8;
  ctx.stroke();
  // hair
  ctx.fillStyle = npc.avatar.hairColor || '#1A1410';
  if (npc.avatar.hair === 'covered' || npc.avatar.accessory === 'headwrap' || npc.avatar.accessory === 'headscarf') {
    ctx.fillStyle = npc.avatar.accessory === 'headwrap' ? '#FF5A36' : npc.avatar.hairColor || '#F7F1E3';
    ctx.beginPath();
    ctx.arc(0, -20, 10, Math.PI, Math.PI * 2);
    ctx.fill();
  } else if (npc.avatar.hair === 'afro' || npc.avatar.hair === 'bun' || npc.avatar.hair === 'locs') {
    ctx.beginPath();
    ctx.arc(0, -23, 11, 0, Math.PI * 2);
    ctx.fill();
  } else {
    ctx.beginPath();
    ctx.arc(0, -22, 9, Math.PI, Math.PI * 2);
    ctx.fill();
  }
  // glasses, caps and small details make the cast legible at a glance.
  if (npc.avatar.accessory === 'cap') {
    ctx.fillStyle = '#10130F';
    ctx.fillRect(-10, -26, 20, 4);
    ctx.fillRect(2, -24, 12, 3);
  }
  if (npc.avatar.hair === 'braids') {
    ctx.strokeStyle = npc.avatar.hairColor || '#1A1410';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(-8, -18);
    ctx.lineTo(-10, -4);
    ctx.moveTo(8, -18);
    ctx.lineTo(10, -4);
    ctx.stroke();
  }
  if (npc.avatar.accessory === 'glasses') {
    ctx.strokeStyle = '#10130F';
    ctx.lineWidth = 1.1;
    ctx.beginPath();
    ctx.arc(facing > 0 ? 2 : -2, -19, 3, 0, Math.PI * 2);
    ctx.arc(facing > 0 ? 6 : -6, -19, 3, 0, Math.PI * 2);
    ctx.moveTo(facing > 0 ? 5 : -5, -19);
    ctx.lineTo(facing > 0 ? 6 : -6, -19);
    ctx.stroke();
  }
  if (npc.avatar.accessory === 'earrings') {
    ctx.fillStyle = '#FFC53D';
    ctx.beginPath();
    ctx.arc(-8, -15, 1.4, 0, Math.PI * 2);
    ctx.arc(8, -15, 1.4, 0, Math.PI * 2);
    ctx.fill();
  }
  // eyes + mood mouth
  ctx.fillStyle = '#10130F';
  ctx.beginPath();
  ctx.arc(facing > 0 ? 2 : -2, -19, 1.1, 0, Math.PI * 2);
  ctx.arc(facing > 0 ? 6 : -6, -19, 1.1, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#10130F';
  ctx.lineWidth = 1;
  ctx.beginPath();
  if (npc.mood === 'cheerful' || npc.mood === 'friendly' || npc.mood === 'content') {
    ctx.arc(0, -15.5, 2.5, 0.15, Math.PI - 0.15);
  } else if (npc.mood === 'worried' || npc.mood === 'in_discomfort') {
    ctx.arc(0, -12.5, 2.5, Math.PI + 0.2, Math.PI * 2 - 0.2);
  } else {
    ctx.moveTo(-2.5, -15);
    ctx.lineTo(2.5, -15);
  }
  ctx.stroke();
  // facial hair, drawn sparingly at sprite scale
  if (npc.avatar.facialHair === 'beard') {
    ctx.fillStyle = npc.avatar.hairColor || '#1A1410';
    ctx.globalAlpha = 0.85;
    ctx.beginPath();
    ctx.arc(0, -15, 6.5, 0.2, Math.PI - 0.2);
    ctx.fill();
    ctx.globalAlpha = 1;
  } else if (npc.avatar.facialHair === 'moustache') {
    ctx.strokeStyle = npc.avatar.hairColor || '#1A1410';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(-3, -16);
    ctx.lineTo(0, -17);
    ctx.lineTo(3, -16);
    ctx.stroke();
  } else if (npc.avatar.facialHair === 'goatee') {
    ctx.fillStyle = npc.avatar.hairColor || '#1A1410';
    ctx.beginPath();
    ctx.ellipse(0, -11.5, 2.2, 3, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  // lanyard / stethoscope
  if (npc.avatar.accessory === 'stethoscope') {
    ctx.strokeStyle = '#F7F1E3';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.arc(0, -9, 7, 0.2, Math.PI - 0.2);
    ctx.stroke();
  }
  if (npc.avatar.accessory === 'lanyard' || npc.kind === 'staff') {
    ctx.strokeStyle = '#D7FF3F';
    ctx.lineWidth = 1.3;
    ctx.beginPath();
    ctx.moveTo(-5, -8);
    ctx.lineTo(-2, 2);
    ctx.stroke();
  }
  drawNpcProp(ctx, npc);
  ctx.restore();

  if (opts.showLabel) {
    const tag = `${npc.name}`;
    const role = npc.role.length > 26 ? `${npc.role.slice(0, 25)}…` : npc.role;
    ctx.font = '700 10px "Space Grotesk", sans-serif';
    const tagWidth = Math.max(ctx.measureText(tag).width, ctx.measureText(role).width) + 16;
    const tagX = x - tagWidth / 2;
    const tagY = y - (npc.ageGroup === 'child' ? 46 : 56);
    ctx.fillStyle = opts.selected ? '#D7FF3F' : 'rgba(255,253,246,0.94)';
    ctx.strokeStyle = '#10130F';
    ctx.lineWidth = 1.5;
    roundedRect(ctx, tagX, tagY, tagWidth, 27, 5);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#10130F';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = '700 9px "Space Grotesk", sans-serif';
    ctx.fillText(tag, x, tagY + 9);
    ctx.font = '600 7px "Space Grotesk", sans-serif';
    ctx.fillStyle = npc.kind === 'staff' ? '#0B3D2E' : '#5C5347';
    ctx.fillText(role, x, tagY + 19);
    // mood bubble
    ctx.fillStyle = meta.color;
    ctx.strokeStyle = '#10130F';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.arc(tagX + tagWidth - 1, tagY + 1, 8, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.font = '8px "Space Grotesk", sans-serif';
    ctx.fillStyle = '#10130F';
    ctx.fillText(meta.emoji, tagX + tagWidth - 1, tagY + 1);
  }
  if (opts.selected) {
    drawPlumbob(ctx, x, y - (npc.ageGroup === 'child' ? 64 : 76), time, '#D7FF3F');
    drawTalkPrompt(ctx, x, y);
  }
  if (!opts.lowBandwidth && !opts.selected && opts.speak) {
    const cycle = Math.floor((time + seed * 417) / 9000);
    if (cycle % 3 === 0 && npc.ambientLines.length) {
      const line = npc.ambientLines[cycle % npc.ambientLines.length];
      drawSpeechBubble(ctx, x, y - 72, line, npc.kind === 'staff' ? '#D7FF3F' : '#F7F1E3');
    }
  }
}

function drawWheelchair(ctx: CanvasRenderingContext2D): void {
  ctx.save();
  ctx.strokeStyle = '#10130F';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(-12, 10, 9, 0, Math.PI * 2);
  ctx.arc(13, 10, 9, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = '#1D4ED8';
  ctx.fillRect(-8, -2, 16, 13);
  ctx.fillStyle = '#10130F';
  ctx.fillRect(9, -6, 2, 20);
  ctx.restore();
}

function drawNpcProp(ctx: CanvasRenderingContext2D, npc: AmbientNpc): void {
  const prop = npc.prop;
  if (!prop || prop === 'none') return;
  ctx.save();
  if (prop === 'folder') {
    ctx.fillStyle = '#F59E0B';
    ctx.strokeStyle = '#10130F';
    ctx.lineWidth = 1;
    ctx.fillRect(10, -5, 7, 11);
    ctx.strokeRect(10, -5, 7, 11);
  } else if (prop === 'clipboard') {
    ctx.fillStyle = '#F7F1E3';
    ctx.strokeStyle = '#10130F';
    ctx.lineWidth = 1;
    ctx.fillRect(10, -6, 6, 12);
    ctx.strokeRect(10, -6, 6, 12);
  } else if (prop === 'mop') {
    ctx.strokeStyle = '#10130F';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(13, -2);
    ctx.lineTo(17, 14);
    ctx.stroke();
    ctx.fillStyle = '#78B7D0';
    ctx.fillRect(13, 13, 9, 5);
  } else if (prop === 'tray') {
    ctx.fillStyle = '#F7F1E3';
    ctx.strokeStyle = '#10130F';
    ctx.lineWidth = 1;
    ctx.fillRect(-15, 0, 18, 5);
    ctx.strokeRect(-15, 0, 18, 5);
  } else if (prop === 'phone') {
    ctx.fillStyle = '#10130F';
    ctx.fillRect(11, -7, 5, 9);
    ctx.fillStyle = '#78B7D0';
    ctx.fillRect(12, -5, 3, 5);
  } else if (prop === 'baby') {
    ctx.fillStyle = '#FFE4DE';
    ctx.strokeStyle = '#10130F';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.ellipse(12, -3, 6, 8, -0.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#5C3317';
    ctx.beginPath();
    ctx.arc(12, -9, 4, 0, Math.PI * 2);
    ctx.fill();
  } else if (prop === 'walking-stick') {
    ctx.strokeStyle = '#A16207';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(13, -6);
    ctx.lineTo(16, 16);
    ctx.stroke();
  } else if (prop === 'crutches') {
    ctx.strokeStyle = '#10130F';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-15, -8);
    ctx.lineTo(-18, 16);
    ctx.moveTo(-10, -8);
    ctx.lineTo(-7, 16);
    ctx.stroke();
  } else if (prop === 'handbag') {
    ctx.fillStyle = '#7C3AED';
    ctx.strokeStyle = '#10130F';
    ctx.lineWidth = 1;
    ctx.fillRect(11, -2, 7, 9);
    ctx.strokeRect(11, -2, 7, 9);
  } else if (prop === 'security-radio') {
    ctx.fillStyle = '#10130F';
    ctx.fillRect(11, -4, 5, 8);
    ctx.fillStyle = '#D7FF3F';
    ctx.fillRect(12, -3, 3, 2);
    ctx.strokeStyle = '#10130F';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(13, -5);
    ctx.lineTo(15, -10);
    ctx.stroke();
  }
  ctx.restore();
}

function drawPlumbob(ctx: CanvasRenderingContext2D, x: number, y: number, time: number, color: string): void {
  const bob = Math.sin(time / 420) * 2;
  ctx.save();
  ctx.translate(x, y + bob);
  ctx.shadowColor = color;
  ctx.shadowBlur = 10;
  ctx.fillStyle = color;
  ctx.strokeStyle = '#10130F';
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.moveTo(0, -11);
  ctx.lineTo(7, 0);
  ctx.lineTo(0, 11);
  ctx.lineTo(-7, 0);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.shadowBlur = 0;
  ctx.fillStyle = 'rgba(255,255,255,0.75)';
  ctx.beginPath();
  ctx.moveTo(-1, -7);
  ctx.lineTo(3, 0);
  ctx.lineTo(-1, 4);
  ctx.lineTo(-3, 0);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function drawTalkPrompt(ctx: CanvasRenderingContext2D, x: number, y: number): void {
  ctx.save();
  ctx.fillStyle = '#F7F1E3';
  ctx.strokeStyle = '#10130F';
  ctx.lineWidth = 1.2;
  roundedRect(ctx, x + 16, y - 8, 37, 17, 8);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#10130F';
  ctx.font = '700 7px "IBM Plex Mono", monospace';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('TALK', x + 34, y + 0.5);
  ctx.restore();
}

function drawSpeechBubble(ctx: CanvasRenderingContext2D, x: number, y: number, text: string, fill: string): void {
  ctx.save();
  ctx.font = '600 9px "Space Grotesk", sans-serif';
  const words = text.split(' ');
  const lines: string[] = [];
  let current = '';
  for (const word of words) {
    const next = current ? `${current} ${word}` : word;
    if (ctx.measureText(next).width > 150) {
      lines.push(current);
      current = word;
    } else {
      current = next;
    }
  }
  if (current) lines.push(current);
  const width = Math.min(170, Math.max(...lines.map((line) => ctx.measureText(line).width)) + 16);
  const height = 12 + lines.length * 11;
  ctx.fillStyle = fill;
  ctx.strokeStyle = '#10130F';
  ctx.lineWidth = 1.3;
  roundedRect(ctx, x - width / 2, y - height, width, height, 8);
  ctx.fill();
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(x - 4, y);
  ctx.lineTo(x + 3, y + 7);
  ctx.lineTo(x + 8, y);
  ctx.fillStyle = fill;
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#10130F';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  lines.forEach((line, index) => ctx.fillText(line, x, y - height + 8 + index * 11));
  ctx.restore();
}

function drawThoughtBubble(ctx: CanvasRenderingContext2D, x: number, y: number, text: string): void {
  const width = Math.min(130, Math.max(80, text.length * 6 + 22));
  ctx.save();
  ctx.fillStyle = 'rgba(255,253,246,0.96)';
  ctx.strokeStyle = '#10130F';
  ctx.lineWidth = 1.4;
  roundedRect(ctx, x - width / 2, y - 118, width, 20, 9);
  ctx.fill();
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(x - 2, y - 95, 3.5, 0, Math.PI * 2);
  ctx.arc(x + 3, y - 89, 2, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(255,253,246,0.96)';
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#10130F';
  ctx.font = '600 8px "Space Grotesk", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, x, y - 108);
  ctx.restore();
}

function roundedRect(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number): void {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + w, y, x + w, y + h, radius);
  ctx.arcTo(x + w, y + h, x, y + h, radius);
  ctx.arcTo(x, y + h, x, y, radius);
  ctx.arcTo(x, y, x + w, y, radius);
  ctx.closePath();
}

function hexAlpha(hex: string, alpha: number): string {
  const clean = hex.replace('#', '');
  const bigint = parseInt(clean, 16);
  const r = (bigint >> 16) & 255;
  const g = (bigint >> 8) & 255;
  const b = bigint & 255;
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}
