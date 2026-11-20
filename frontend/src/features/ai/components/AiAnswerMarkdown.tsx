import { Component, type ReactNode } from 'react';
import Markdown from 'react-markdown';
import remarkGfm from 'remark-gfm';

export function AiAnswerMarkdown({ text }: { text: string }) {
  return (
    <AnswerRenderBoundary key={text} text={text}>
      <FormattedAnswer text={text} />
    </AnswerRenderBoundary>
  );
}

class AnswerRenderBoundary extends Component<{ text: string; children: ReactNode }, { failed: boolean }> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  render() {
    return this.state.failed
      ? <p className="whitespace-pre-wrap wrap-break-word text-sm leading-relaxed text-ink">{this.props.text}</p>
      : this.props.children;
  }
}

function FormattedAnswer({ text }: { text: string }) {
  return (
    <div className="ai-answer-markdown text-sm leading-relaxed text-ink">
      <Markdown
        remarkPlugins={[remarkGfm]}
        skipHtml
        disallowedElements={['a', 'img']}
        unwrapDisallowed
        components={{
          table: ({ children }) => <div className="overflow-x-auto"><table>{children}</table></div>,
        }}
      >
        {text}
      </Markdown>
    </div>
  );
}
