// app/api/extract-subtasks+api.ts
// LUMINA — POST /api/extract-subtasks: var olan göreve yeni alt görevler çıkarır
 
import { extractSubtasksFromMessage } from '@/server/gemini';
import { handlePost, readText, readTextList } from '@/server/handler';
 
export const POST = (request: Request) =>
  handlePost(request, async (body) => ({
    subtasks: await extractSubtasksFromMessage(
      readText(body.message, 300),
      readText(body.taskTitle, 300),
      readTextList(body.existing, 200)
    ),
  }));
