import Markdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import remarkMath from 'remark-math';
import rehypeKatex from 'rehype-katex';
import 'katex/dist/katex.min.css';
import { ImageOff, PencilLine } from 'lucide-react';
import type { ContentBlock } from '../db/lessonDb';

interface Props {
  blocks: ContentBlock[];
  assetUrlMap: Record<string, string>;
}

const markdownPlugins = [remarkGfm, remarkMath];
const rehypePlugins = [rehypeKatex];

function MarkdownContent({ content }: { content: string }) {
  return (
    <Markdown
      remarkPlugins={markdownPlugins}
      rehypePlugins={rehypePlugins}
      components={{
        table: ({ children }) => (
          <div className="lesson-table-wrap">
            <table>{children}</table>
          </div>
        ),
      }}
    >
      {content}
    </Markdown>
  );
}

export function BlockRenderer({ blocks, assetUrlMap }: Props) {
  if (blocks.length === 0) {
    return (
      <div className="empty-state">
        <p>No readable blocks were extracted for this page.</p>
      </div>
    );
  }

  return (
    <div className="lesson-blocks">
      {blocks.map((block) => {
        if (block.type === 'diagram') {
          const src = block.assetId ? assetUrlMap[block.assetId] : undefined;
          return (
            <figure key={block.id} className="lesson-block lesson-block--diagram">
              {src ? (
                <img
                  src={src}
                  alt={block.content || 'Textbook diagram'}
                  className="lesson-diagram-img"
                  loading="lazy"
                />
              ) : (
                <div className="lesson-diagram-missing">
                  <ImageOff size={20} aria-hidden="true" />
                  <span>Diagram image unavailable</span>
                </div>
              )}
              {block.content ? (
                <figcaption className="lesson-diagram-caption">{block.content}</figcaption>
              ) : null}
            </figure>
          );
        }

        if (block.type === 'exercise') {
          return (
            <div key={block.id} className="lesson-block lesson-block--exercise">
              <div className="lesson-block__eyebrow">
                <PencilLine size={14} aria-hidden="true" />
                <span>Exercise</span>
              </div>
              <MarkdownContent content={block.content} />
            </div>
          );
        }

        if (block.type === 'math') {
          return (
            <div key={block.id} className="lesson-block lesson-block--math">
              <MarkdownContent content={block.content} />
            </div>
          );
        }

        if (block.type === 'table') {
          return (
            <div key={block.id} className="lesson-block lesson-block--table">
              <MarkdownContent content={block.content} />
            </div>
          );
        }

        if (block.type === 'heading') {
          return (
            <div key={block.id} className="lesson-block lesson-block--heading">
              <MarkdownContent content={block.content} />
            </div>
          );
        }

        return (
          <div key={block.id} className="lesson-block lesson-block--text">
            <MarkdownContent content={block.content} />
          </div>
        );
      })}
    </div>
  );
}
