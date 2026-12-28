import { useState } from 'react';
import { KNOWLEDGE_EDGES, KNOWLEDGE_NODES } from '../../data/mockData';
import type { KnowledgeNode, ScreenId } from '../../types';

interface KnowledgeGraphViewProps {
  onNavigate: (screen: ScreenId) => void;
}

export function KnowledgeGraphView({ onNavigate }: KnowledgeGraphViewProps) {
  const [selectedId, setSelectedId] = useState<string>('buckling');
  const selectedNode =
    KNOWLEDGE_NODES.find((n) => n.id === selectedId) ?? KNOWLEDGE_NODES[2];

  const getNodeStyles = (node: KnowledgeNode, isSelected: boolean) => {
    const strokeWidth = isSelected ? 3 : 2;
    if (node.status === 'mastered') {
      return {
        rect: 'fill-light-success-container dark:fill-dark-success-container stroke-light-success dark:stroke-dark-success',
        text: 'fill-light-on-success-container dark:fill-dark-on-success-container',
        strokeWidth,
      };
    }
    if (node.status === 'gap') {
      return {
        rect: 'fill-light-error-container dark:fill-dark-error-container stroke-light-error dark:stroke-dark-error',
        text: 'fill-light-on-error-container dark:fill-dark-on-error-container',
        strokeWidth,
      };
    }
    if (node.status === 'in_progress') {
      return {
        rect: 'fill-light-surface-container dark:fill-dark-surface-container stroke-light-primary dark:stroke-dark-primary',
        text: 'fill-light-primary dark:fill-dark-primary',
        strokeWidth,
      };
    }
    return {
      rect: 'fill-light-surface-container dark:fill-dark-surface-container stroke-light-outline-variant dark:stroke-dark-outline-variant',
      text: 'fill-light-on-surface dark:fill-dark-on-surface',
      strokeWidth,
    };
  };

  const getStatusLabel = (node: KnowledgeNode) => {
    if (node.status === 'mastered')
      return { text: 'CONCEPT MAÎTRISÉ', cls: 'text-light-success dark:text-dark-success' };
    if (node.status === 'gap')
      return { text: 'LACUNE DÉTECTÉE', cls: 'text-light-error dark:text-dark-error' };
    if (node.status === 'in_progress')
      return { text: 'EN COURS', cls: 'text-light-primary dark:text-dark-primary' };
    return {
      text: 'VERROUILLÉ',
      cls: 'text-light-on-surface-variant dark:text-dark-on-surface-variant',
    };
  };

  const statusMeta = getStatusLabel(selectedNode);

  return (
    <div className="grid grid-cols-1 xl:grid-cols-12 gap-gutter-lg p-gutter-lg lg:p-gutter-xl">
      <section className="xl:col-span-8 p-gutter-lg rounded-lg bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border border-light-outline-variant dark:border-dark-outline-variant flex flex-col gap-gutter-md">
        <div className="flex flex-wrap items-center justify-between gap-gutter-sm">
          <div>
            <h1 className="font-headline text-base font-semibold text-light-on-surface dark:text-dark-on-surface">
              Carte DAG : Mécanique &amp; Modélisation Numérique
            </h1>
            <p className="font-body text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Cliquez sur un nœud pour inspecter ses prérequis et formules clés.
            </p>
          </div>
          <div className="flex items-center gap-gutter-md font-mono text-xs">
            <span className="text-light-success dark:text-dark-success">● Maîtrisé</span>
            <span className="text-light-primary dark:text-dark-primary">● En cours</span>
            <span className="text-light-error dark:text-dark-error">● Lacune</span>
          </div>
        </div>

        <svg
          viewBox="0 0 640 290"
          className="w-full h-auto min-h-[260px] rounded bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant"
          role="img"
          aria-label="Graphe des connaissances scientifiques interactif"
        >
          {/* Edges */}
          <g className="stroke-light-outline-variant dark:stroke-dark-outline-variant" strokeWidth="2">
            {KNOWLEDGE_EDGES.map((edge, idx) => {
              const fromNode = KNOWLEDGE_NODES.find((n) => n.id === edge.from);
              const toNode = KNOWLEDGE_NODES.find((n) => n.id === edge.to);
              if (!fromNode || !toNode) return null;
              const isHighlighted =
                selectedId === edge.from || selectedId === edge.to;
              return (
                <line
                  key={idx}
                  x1={fromNode.x + fromNode.width / 2}
                  y1={fromNode.y + fromNode.height / 2}
                  x2={toNode.x + toNode.width / 2}
                  y2={toNode.y + toNode.height / 2}
                  strokeDasharray={edge.dashed ? '4,3' : undefined}
                  className={
                    isHighlighted
                      ? 'stroke-light-primary dark:stroke-dark-primary transition-colors'
                      : 'stroke-light-outline-variant dark:stroke-dark-outline-variant transition-colors'
                  }
                  strokeWidth={isHighlighted ? 2.5 : 1.75}
                />
              );
            })}
          </g>

          {/* Nodes */}
          {KNOWLEDGE_NODES.map((node) => {
            const isSelected = node.id === selectedId;
            const styles = getNodeStyles(node, isSelected);
            return (
              <g
                key={node.id}
                role="button"
                tabIndex={0}
                onClick={() => setSelectedId(node.id)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    setSelectedId(node.id);
                  }
                }}
                className="cursor-pointer focus:outline-none"
                aria-label={`${node.fullTitle}, maîtrise ${node.mastery} pourcent`}
              >
                {isSelected && (
                  <rect
                    x={node.x - 4}
                    y={node.y - 4}
                    width={node.width + 8}
                    height={node.height + 8}
                    rx="9"
                    fill="none"
                    className="stroke-light-primary dark:stroke-dark-primary opacity-45"
                    strokeWidth="2"
                  />
                )}
                <rect
                  x={node.x}
                  y={node.y}
                  width={node.width}
                  height={node.height}
                  rx="6"
                  className={styles.rect}
                  strokeWidth={styles.strokeWidth}
                />
                <text
                  x={node.x + node.width / 2}
                  y={node.y + node.height / 2 + 4}
                  textAnchor="middle"
                  className={`${styles.text} font-mono select-none`}
                  fontSize="11"
                  fontWeight={isSelected ? '700' : '400'}
                >
                  {node.label}
                </text>
              </g>
            );
          })}
        </svg>
      </section>

      {/* Node Inspector */}
      <aside className="xl:col-span-4 p-gutter-lg rounded-lg bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant flex flex-col gap-gutter-md h-fit">
        <div className="flex items-center justify-between gap-2 font-mono text-xs tabular-nums">
          <span className={`${statusMeta.cls} font-semibold`}>
            {statusMeta.text}
          </span>
          <span className="text-light-on-surface-variant dark:text-dark-on-surface-variant">
            {selectedNode.mastery} %
          </span>
        </div>

        <h2 className="font-headline text-base font-semibold text-light-on-surface dark:text-dark-on-surface">
          {selectedNode.fullTitle}
        </h2>
        <p className="font-body text-xs md:text-sm text-light-on-surface-variant dark:text-dark-on-surface-variant leading-relaxed">
          {selectedNode.summary}
        </p>

        <div className="text-xs font-body text-light-on-surface-variant dark:text-dark-on-surface-variant">
          Débloque :{' '}
          <strong className="text-light-on-surface dark:text-dark-on-surface">
            {selectedNode.unlocks.join(' et ')}
          </strong>
        </div>

        <div className="p-gutter-md rounded bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant font-mono text-xs flex flex-col gap-1.5">
          <span>
            Prérequis : {selectedNode.prerequisites.join(', ')}
          </span>
          <span className="text-light-primary dark:text-dark-primary">
            Formule clé : {selectedNode.formula}
          </span>
        </div>

        <div className="flex flex-col sm:flex-row gap-gutter-sm mt-2">
          <button
            type="button"
            onClick={() => onNavigate('exercises')}
            className="flex-1 inline-flex items-center justify-center px-4 py-2.5 rounded bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-label text-xs font-semibold hover:opacity-90 transition-opacity cursor-pointer"
          >
            Pratiquer ce concept
          </button>
          {selectedNode.labTarget && (
            <button
              type="button"
              onClick={() => onNavigate(selectedNode.labTarget!)}
              className="px-4 py-2.5 rounded bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant font-label text-xs text-light-on-surface dark:text-dark-on-surface hover:border-light-primary dark:hover:border-dark-primary whitespace-nowrap cursor-pointer"
            >
              Ouvrir le labo
            </button>
          )}
        </div>
      </aside>
    </div>
  );
}
