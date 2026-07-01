import { Injectable, InternalServerErrorException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { GoogleGenerativeAI } from '@google/generative-ai';

@Injectable()
export class AIService {
  private genAI: GoogleGenerativeAI;
  private model: any;

  constructor(private configService: ConfigService) {
    const apiKey = this.configService.get<string>('GEMINI_API_KEY');
    if (apiKey) {
      this.genAI = new GoogleGenerativeAI(apiKey);
      this.model = this.genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });
    }
  }

  async generateQuestions(context: string, count: number = 5) {
    if (!this.model) {
      throw new InternalServerErrorException('GEMINI_API_KEY not configured in .env');
    }

    const prompt = `
      Bạn là một chuyên gia giáo dục. Hãy tạo ra ${count} câu hỏi trắc nghiệm dựa trên nội dung sau đây:
      
      "${context}"
      
      Yêu cầu:
      1. Câu hỏi phải đa dạng cấp độ (Nhận biết, Thông hiểu, Vận dụng).
      2. Định dạng trả về duy nhất là một mảng JSON các object.
      3. Mỗi object câu hỏi phải có cấu trúc:
         {
           "content": "Nội dung câu hỏi",
           "options": [
             {"label": "A", "text": "Phương án A"},
             {"label": "B", "text": "Phương án B"},
             {"label": "C", "text": "Phương án C"},
             {"label": "D", "text": "Phương án D"}
           ],
           "correctAnswer": "A" (chỉ ghi nhãn),
           "explanation": "Giải thích tại sao đáp án đó đúng",
           "difficulty": "easy" | "medium" | "hard"
         }
      4. Ngôn ngữ: Tiếng Việt.
      5. Chỉ trả về JSON, không kèm văn bản giải thích nào khác.
    `;

    try {
      const result = await this.model.generateContent(prompt);
      const response = await result.response;
      const text = response.text();
      
      // Extract JSON if AI includes markdown code blocks
      const jsonMatch = text.match(/\[[\s\S]*\]/);
      if (!jsonMatch) {
        throw new Error('AI did not return valid JSON');
      }
      
      return JSON.parse(jsonMatch[0]);
    } catch (error) {
      console.error('AI Generation Error:', error);
      throw new InternalServerErrorException('Failed to generate questions using AI');
    }
  }

  async chatWithContext(context: string, userMessage: string, history: any[] = []) {
    if (!this.model) {
      throw new InternalServerErrorException('GEMINI_API_KEY not configured');
    }

    const chat = this.model.startChat({
      history: [
        {
          role: 'user',
          parts: [{ text: `Bạn là một trợ lý học tập. Nội dung bài học như sau: "${context}". Hãy trả lời các câu hỏi dựa trên nội dung này. Nếu câu hỏi không liên quan, hãy nhắc nhở nhẹ nhàng.` }],
        },
        {
          role: 'model',
          parts: [{ text: 'Tôi đã hiểu nội dung bài học. Tôi sẵn sàng giải đáp các thắc mắc của bạn về tài liệu này.' }],
        },
        ...history,
      ],
    });

    try {
      const result = await chat.sendMessage(userMessage);
      return result.response.text();
    } catch (error) {
      console.error('AI Chat Error:', error);
      throw new InternalServerErrorException('Failed to get response from AI assistant');
    }
  }

  async summarizeDocument(content: string) {
    if (!this.model) return 'AI not configured';
    
    const prompt = `Tóm tắt nội dung sau đây một cách ngắn gọn, súc tích dưới dạng bullet points:\n\n${content}`;
    const result = await this.model.generateContent(prompt);
    return result.response.text();
  }
}
