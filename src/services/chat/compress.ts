import { API_ORIGIN, request } from '../api/client.js'

const SUMMARY_INSTRUCTION = `请把下面这段对话整理成「接着聊」用的摘要。严格遵守：
1) 只根据对话原文总结，不要补充、美化或改写任何人设、性格和关系程度；不确定的内容不要写；
2) 角色人设与语气：尽量摘抄原文中的关键句子或口头禅，而不是用你自己的词概括；
3) 已确定的约定、规则、重要事实（名字、数字、物品、事件经过）：逐条写清楚，并注明是谁、在什么情况下提出的；
4) 我们之间的梗：写出梗的来源和原句；
5) 当前进度与未完成的事情：用两三句话说明；
6) 每条都要具体，不要笼统概括，也不要省略负面或尖锐的内容。`

/**
 * 用当前配置的 DeepSeek 生成摘要（非流式）。
 * transcript 由调用方把要压缩的那段对话拼成纯文本传入。
 */
export const generateSummary = async (
  apiKey: string,
  model: string,
  transcript: string,
  signal?: AbortSignal
): Promise<string> => {
  const res = await request(`${API_ORIGIN}/anthropic/v1/messages`, {
    method: 'POST',
    headers: {
      'content-type': 'application/json',
      'x-api-key': apiKey,
    },
    body: JSON.stringify({
      model,
      max_tokens: 4000,
      messages: [
        { role: 'user', content: `${SUMMARY_INSTRUCTION}\n\n---\n${transcript}` },
      ],
    }),
    signal,
  })

  if (!res.ok) {
    throw new Error(`summary failed: ${res.status}`)
  }

  const data = await res.json()
  const text = (data.content ?? [])
    .filter((b: any) => b.type === 'text')
    .map((b: any) => b.text)
    .join('')

  if (!text.trim()) {
    throw new Error('summary empty')
  }
  return text.trim()
}
