const API_BASE = '/api/v1'

export interface ChatMessage {
  role: 'user' | 'assistant'
  content: string
  sources?: string[]
  created_at?: string
}

export interface ChatRequest {
  message: string
  session_id?: string
  conversation_id?: string
  customer_name?: string
  customer_email?: string
}

export interface StreamEvent {
  type: 'meta' | 'token' | 'done'
  conversation_id?: string
  sources?: string[]
  content?: string
  message_id?: string
  escalated?: boolean
}

export interface HealthStatus {
  status: string
  version: string
  ai_enabled: boolean
  rag_enabled: boolean
}

export async function checkHealth(): Promise<HealthStatus> {
  const res = await fetch(`${API_BASE}/health`)
  if (!res.ok) throw new Error('Health check failed')
  return res.json()
}

export async function sendMessage(request: ChatRequest): Promise<{
  conversation_id: string
  message: ChatMessage
  escalated: boolean
}> {
  const res = await fetch(`${API_BASE}/chat`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(request),
  })
  if (!res.ok) {
    const err = await res.text()
    throw new Error(err || 'Failed to send message')
  }
  return res.json()
}

export async function* streamMessage(
  request: ChatRequest,
  signal?: AbortSignal,
): AsyncGenerator<StreamEvent> {
  const res = await fetch(`${API_BASE}/chat/stream`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(request),
    signal,
  })

  if (!res.ok) {
    throw new Error('Stream request failed')
  }

  const reader = res.body?.getReader()
  if (!reader) throw new Error('No response body')

  const decoder = new TextDecoder()
  let buffer = ''

  while (true) {
    const { done, value } = await reader.read()
    if (done) break

    buffer += decoder.decode(value, { stream: true })
    const lines = buffer.split('\n')
    buffer = lines.pop() ?? ''

    for (const line of lines) {
      if (line.startsWith('data: ')) {
        try {
          yield JSON.parse(line.slice(6)) as StreamEvent
        } catch {
          // skip malformed events
        }
      }
    }
  }
}

export async function getConversation(id: string): Promise<{
  id: string
  messages: ChatMessage[]
}> {
  const res = await fetch(`${API_BASE}/conversations/${id}`)
  if (!res.ok) throw new Error('Failed to load conversation')
  return res.json()
}
