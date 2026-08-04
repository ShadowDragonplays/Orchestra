import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import { cn } from '../../lib/utils'

interface Props {
  content: string
  className?: string
}

export function MarkdownContent({ content, className }: Props) {
  return (
    <div className={cn('prose-chat text-sm leading-relaxed', className)}>
      <ReactMarkdown remarkPlugins={[remarkGfm]}>{content}</ReactMarkdown>
    </div>
  )
}
