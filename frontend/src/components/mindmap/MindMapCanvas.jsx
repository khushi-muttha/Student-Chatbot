import { useEffect, useMemo } from 'react';
import {
  ReactFlow,
  Background,
  Controls,
  MiniMap,
  useNodesState,
  useEdgesState,
} from '@xyflow/react';
import '@xyflow/react/dist/style.css';
import TopicNode from './TopicNode';
import dagre from 'dagre';
import { MINDMAP_NODE_COLORS } from '../../utils/constants';

function getLayoutedElements(nodes, edges) {
  const g = new dagre.graphlib.Graph();
  g.setDefaultEdgeLabel(() => ({}));
  g.setGraph({ rankdir: 'TB', nodesep: 80, ranksep: 100 });

  nodes.forEach((node) => {
    const nt = node.data?.nodeType;
    const width = nt === 'root' ? 200 : nt === 'topic' ? 180 : 150;
    const height = nt === 'root' ? 80 : 60;
    g.setNode(node.id, { width, height });
  });

  edges.forEach((edge) => {
    g.setEdge(edge.source, edge.target);
  });

  dagre.layout(g);

  const layoutedNodes = nodes.map((node) => {
    const pos = g.node(node.id);
    const nt = node.data?.nodeType;
    const width = nt === 'root' ? 200 : nt === 'topic' ? 180 : 150;
    const height = nt === 'root' ? 80 : 60;
    return {
      ...node,
      position: { x: pos.x - width / 2, y: pos.y - height / 2 },
      style: { width },
    };
  });

  return { nodes: layoutedNodes, edges };
}

function transformData(mindmapData) {
  if (!mindmapData) return { nodes: [], edges: [] };

  const nodes = mindmapData.nodes.map((node) => ({
    id: node.id,
    type: 'topicNode',
    position: { x: 0, y: 0 },
    data: {
      label: node.label,
      nodeType: node.type,
      description: node.description,
      pageReference: node.page_reference,
      color: MINDMAP_NODE_COLORS[node.type] || MINDMAP_NODE_COLORS.detail,
    },
  }));

  const edges = mindmapData.edges.map((edge) => ({
    id: edge.id,
    source: edge.source,
    target: edge.target,
    type: 'smoothstep',
    animated: true,
    style: { stroke: '#6C63FF', strokeWidth: 2 },
  }));

  return getLayoutedElements(nodes, edges);
}

const nodeTypes = { topicNode: TopicNode };

export default function MindMapCanvas({ data }) {
  const { nodes: initialNodes, edges: initialEdges } = useMemo(
    () => transformData(data),
    [data]
  );

  const [nodes, setNodes, onNodesChange] = useNodesState(initialNodes);
  const [edges, setEdges, onEdgesChange] = useEdgesState(initialEdges);

  useEffect(() => {
    const { nodes: newNodes, edges: newEdges } = transformData(data);
    setNodes(newNodes);
    setEdges(newEdges);
  }, [data, setNodes, setEdges]);

  return (
    <div style={{ width: '100%', height: '100%', minHeight: 500 }}>
      <ReactFlow
        nodes={nodes}
        edges={edges}
        onNodesChange={onNodesChange}
        onEdgesChange={onEdgesChange}
        nodeTypes={nodeTypes}
        fitView
        fitViewOptions={{ padding: 0.3 }}
        attributionPosition="bottom-left"
      >
        <Background color="#333" gap={20} />
        <Controls />
        <MiniMap
          nodeColor={(node) => node.data?.color || '#6C63FF'}
          style={{ background: '#1A1A2E' }}
        />
      </ReactFlow>
    </div>
  );
}
