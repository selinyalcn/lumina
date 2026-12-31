// app/api/extract-tasks+api.ts
// LUMINA — POST /api/extract-tasks: mesajdan görevleri çıkarır
 
import { extractTasksFromMessage } from '@/server/gemini';
import { handlePost, readText, readTextList } from '@/server/handler';
 
export const POST = (request: Request) =>
  handlePost(request, async (body) => ({
    tasks: await extractTasksFromMessage(
      readText(body.message, 500),
      readTextList(body.team, 200),
      readText(body.now, 60)
    ),
  }));
