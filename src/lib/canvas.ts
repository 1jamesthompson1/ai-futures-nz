import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseFrontmatter } from 'astro/markdown';
import canvasSource from '../../paths.canvas?raw';

const PROJECT_ROOT = fileURLToPath(new URL('../..', import.meta.url));

type RawCanvasNode = {
  id?: unknown;
  type?: unknown;
  text?: unknown;
  file?: unknown;
  x?: unknown;
  y?: unknown;
};

type RawCanvasEdge = {
  id?: unknown;
  fromNode?: unknown;
  toNode?: unknown;
  label?: unknown;
};

type RawCanvas = {
  nodes?: unknown;
  edges?: unknown;
};

export interface CanvasTreeNode {
  id: string;
  label: string;
  title: string;
  body: string;
  x: number;
  y: number;
}

export interface CanvasTreeEdge {
  id: string;
  fromNode: string;
  toNode: string;
  label: string;
}

export interface CanvasTree {
  nodes: CanvasTreeNode[];
  edges: CanvasTreeEdge[];
  loose: CanvasTreeNode[];
}

type ParsedNode = CanvasTreeNode & { labelOverride?: string };

function fail(message: string): never {
  throw new Error(`paths.canvas: ${message}`);
}

function splitTitleAndBody(markdown: string, titleOverride?: string) {
  const trimmed = markdown.trim();
  if (!trimmed) return { title: titleOverride?.trim() ?? '', body: '' };
  if (titleOverride?.trim()) return { title: titleOverride.trim(), body: trimmed };

  const lines = trimmed.split(/\r?\n/);
  const firstIndex = lines.findIndex((line) => line.trim() !== '');
  const first = lines[firstIndex].trim();

  const match =
    first.match(/^#{1,6}\s+(.+?)\s*#*\s*$/) ??
    first.match(/^\*\*(.+?)\*\*\s*$/) ??
    first.match(/^__(.+?)__\s*$/);

  if (!match) return { title: '', body: trimmed };

  return {
    title: match[1].trim(),
    body: lines.slice(firstIndex + 1).join('\n').trim(),
  };
}

function deriveLabel(incoming: number, outgoing: number) {
  if (incoming === 0 && outgoing === 0) return 'Note';
  if (incoming === 0) return 'Starting point';
  if (outgoing > 1) return 'Branching event';
  if (outgoing === 0) return 'Outcome';
  return 'Path';
}

function byPosition(a: CanvasTreeNode, b: CanvasTreeNode) {
  return a.y - b.y || a.x - b.x;
}

export function loadCanvasTree(): CanvasTree {
  let raw: RawCanvas;
  try {
    raw = JSON.parse(canvasSource) as RawCanvas;
  } catch (error) {
    fail(`invalid JSON (${(error as Error).message})`);
  }

  if (!Array.isArray(raw.nodes)) fail('"nodes" must be an array');
  const rawNodes = raw.nodes as RawCanvasNode[];
  const rawEdges = raw.edges === undefined ? [] : raw.edges;
  if (!Array.isArray(rawEdges)) fail('"edges" must be an array');

  const nodeById = new Map<string, ParsedNode>();

  rawNodes.forEach((rawNode, index) => {
    const id = typeof rawNode.id === 'string' ? rawNode.id.trim() : '';
    if (!id) fail(`node at index ${index} is missing an id`);
    if (nodeById.has(id)) fail(`duplicate node id "${id}"`);

    const type = typeof rawNode.type === 'string' ? rawNode.type : '';
    const x = typeof rawNode.x === 'number' ? rawNode.x : 0;
    const y = typeof rawNode.y === 'number' ? rawNode.y : 0;

    if (type === 'group') return;

    let titleOverride: string | undefined;
    let labelOverride: string | undefined;
    let markdown: string;

    if (type === 'text') {
      if (typeof rawNode.text !== 'string') fail(`text node "${id}" has no text`);
      markdown = rawNode.text;
    } else if (type === 'file') {
      if (typeof rawNode.file !== 'string' || !rawNode.file.trim()) {
        fail(`file node "${id}" has no file path`);
      }
      if (!/\.(md|markdown)$/i.test(rawNode.file)) {
        fail(`file node "${id}" must point to a Markdown file`);
      }

      const filePath = resolve(PROJECT_ROOT, rawNode.file);
      if (!existsSync(filePath)) {
        fail(`file node "${id}" references a missing file "${rawNode.file}"`);
      }

      let parsed: ReturnType<typeof parseFrontmatter>;
      try {
        parsed = parseFrontmatter(readFileSync(filePath, 'utf8'));
      } catch (error) {
        fail(`could not read front matter from "${rawNode.file}" (${(error as Error).message})`);
      }

      const frontmatter = parsed.frontmatter as Record<string, unknown>;
      titleOverride = typeof frontmatter.title === 'string' ? frontmatter.title : undefined;
      labelOverride = typeof frontmatter.label === 'string' ? frontmatter.label : undefined;
      markdown = parsed.content;
    } else {
      fail(`unsupported node type "${type}" on node "${id}"`);
    }

    const { title, body } = splitTitleAndBody(markdown, titleOverride);
    nodeById.set(id, {
      id,
      label: '',
      labelOverride,
      title,
      body,
      x,
      y,
    });
  });

  const edges: CanvasTreeEdge[] = [];
  const seenEdgeIds = new Set<string>();

  (rawEdges as RawCanvasEdge[]).forEach((rawEdge, index) => {
    const fromNode = typeof rawEdge.fromNode === 'string' ? rawEdge.fromNode.trim() : '';
    const toNode = typeof rawEdge.toNode === 'string' ? rawEdge.toNode.trim() : '';
    if (!fromNode || !toNode) fail(`edge at index ${index} is missing fromNode or toNode`);
    if (!nodeById.has(fromNode)) fail(`edge references unknown fromNode "${fromNode}"`);
    if (!nodeById.has(toNode)) fail(`edge references unknown toNode "${toNode}"`);

    const id = typeof rawEdge.id === 'string' && rawEdge.id.trim() ? rawEdge.id.trim() : `edge-${index}`;
    if (seenEdgeIds.has(id)) fail(`duplicate edge id "${id}"`);
    seenEdgeIds.add(id);

    edges.push({
      id,
      fromNode,
      toNode,
      label: typeof rawEdge.label === 'string' ? rawEdge.label.trim() : '',
    });
  });

  const incomingById = new Map<string, CanvasTreeEdge[]>();
  const outgoingById = new Map<string, CanvasTreeEdge[]>();

  for (const node of nodeById.values()) {
    incomingById.set(node.id, []);
    outgoingById.set(node.id, []);
  }
  for (const edge of edges) {
    outgoingById.get(edge.fromNode)!.push(edge);
    incomingById.get(edge.toNode)!.push(edge);
  }

  for (const node of nodeById.values()) {
    const incoming = incomingById.get(node.id)!.length;
    const outgoing = outgoingById.get(node.id)!.length;
    node.label = node.labelOverride ?? deriveLabel(incoming, outgoing);
  }

  const visitState = new Map<string, 'visiting' | 'done'>();
  function checkForCycles(id: string, trail: string[]) {
    const state = visitState.get(id);
    if (state === 'done') return;
    if (state === 'visiting') {
      fail(`cycle detected: ${[...trail, id].join(' → ')}`);
    }
    visitState.set(id, 'visiting');
    for (const edge of outgoingById.get(id)!) {
      checkForCycles(edge.toNode, [...trail, id]);
    }
    visitState.set(id, 'done');
  }
  for (const node of nodeById.values()) checkForCycles(node.id, []);

  const depthById = new Map<string, number>();
  const remainingIncoming = new Map<string, number>();
  const queue: string[] = [];

  for (const node of nodeById.values()) {
    remainingIncoming.set(node.id, incomingById.get(node.id)!.length);
  }
  for (const node of nodeById.values()) {
    if (incomingById.get(node.id)!.length === 0 && outgoingById.get(node.id)!.length > 0) {
      depthById.set(node.id, 0);
      queue.push(node.id);
    }
  }

  for (let index = 0; index < queue.length; index++) {
    const id = queue[index];
    const depth = depthById.get(id)!;
    for (const edge of outgoingById.get(id)!) {
      const nextId = edge.toNode;
      depthById.set(nextId, Math.max(depthById.get(nextId) ?? 0, depth + 1));
      const remaining = remainingIncoming.get(nextId)! - 1;
      remainingIncoming.set(nextId, remaining);
      if (remaining === 0) queue.push(nextId);
    }
  }

  const maxDepth = Math.max(0, ...depthById.values());
  const layers: CanvasTreeNode[][] = Array.from({ length: maxDepth + 1 }, () => []);
  for (const node of nodeById.values()) {
    const depth = depthById.get(node.id);
    if (depth !== undefined) layers[depth].push(node);
  }

  for (const layer of layers) {
    layer.sort((a, b) => a.x - b.x || a.y - b.y || a.id.localeCompare(b.id));
  }

  const orderInLayer = new Map<string, number>();
  function refreshOrder() {
    orderInLayer.clear();
    layers.forEach((layer, layerIndex) => {
      layer.forEach((node, nodeIndex) => orderInLayer.set(`${layerIndex}:${node.id}`, nodeIndex));
    });
  }

  for (let pass = 0; pass < 3; pass++) {
    refreshOrder();
    for (let layerIndex = 1; layerIndex < layers.length; layerIndex++) {
      const layer = layers[layerIndex];
      const barycenter = (node: CanvasTreeNode) => {
        const incoming = incomingById.get(node.id)!;
        if (incoming.length === 0) return 1;
        let total = 0;
        for (const edge of incoming) {
          const parentDepth = depthById.get(edge.fromNode)!;
          const parentLayer = layers[parentDepth];
          const parentIndex = orderInLayer.get(`${parentDepth}:${edge.fromNode}`) ?? 0;
          const denominator = Math.max(1, parentLayer.length - 1);
          total += parentIndex / denominator;
        }
        return total / incoming.length;
      };

      layer.sort(
        (a, b) =>
          barycenter(a) - barycenter(b) ||
          a.x - b.x ||
          a.y - b.y ||
          a.id.localeCompare(b.id),
      );
      layer.forEach((node, nodeIndex) =>
        orderInLayer.set(`${layerIndex}:${node.id}`, nodeIndex),
      );
    }
  }

  const loose = [...nodeById.values()]
    .filter(
      (node) => incomingById.get(node.id)!.length === 0 && outgoingById.get(node.id)!.length === 0,
    )
    .sort(byPosition);

  return { nodes: layers.flat(), edges, loose };
}
