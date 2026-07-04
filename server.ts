import express from "express";
import path from "path";
import dotenv from "dotenv";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";

dotenv.config();

// Lazy initialization of Gemini client to prevent crash on startup if key is missing
let aiClient: GoogleGenAI | null = null;
function getAiClient(): GoogleGenAI {
  if (!aiClient) {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      throw new Error("GEMINI_API_KEY is not defined. Please add your key in the Settings > Secrets panel of Google AI Studio.");
    }
    aiClient = new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          "User-Agent": "aistudio-build",
        },
      },
    });
  }
  return aiClient;
}

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // Health check API
  app.get("/api/health", (req, res) => {
    res.json({ status: "ok" });
  });

  // AI Refrigerator Ingredients Analyzer & Recipe Planner API
  app.post("/api/gemini/analyze", async (req, res) => {
    try {
      const { ingredients, message, chatHistory } = req.body;

      const formattedIngredients = (ingredients || [])
        .map((item: any) => {
          const expLabel = item.daysRemaining !== undefined 
            ? `${item.daysRemaining} ngày` 
            : "chưa rõ";
          return `- ${item.name} (Số lượng: ${item.quantity || "1 phần"}), bảo quản ở [${item.compartment}], Hạn dùng còn: ${expLabel}`;
        })
        .join("\n");

      const systemInstruction = `Bạn là Trợ lý Tủ Lạnh Thông Minh "FreshKeep AI" 🍊. 
Nhiệm vụ của bạn là phân tích các nguyên liệu có sẵn trong tủ lạnh của người dùng để:
1. Đề xuất danh sách các món ăn ngon có thể làm từ các nguyên liệu này (ưu tiên đặc biệt cho các nguyên liệu sắp hết hạn để tránh lãng phí).
2. Tính toán hàm lượng Calo (calories) chi tiết cho từng món ăn đề xuất.
3. Lập một thực đơn hợp lý cho cả tuần (7 ngày, bao gồm bữa Sáng, Trưa, Tối) giúp cân đối dinh dưỡng và tối ưu nguyên liệu tủ lạnh.

Dưới đây là danh sách nguyên liệu hiện có trong tủ lạnh của người dùng:
${formattedIngredients || "Tủ lạnh hiện tại hoàn toàn trống! Hãy khuyên người dùng nên bổ sung thực phẩm."}

Yêu cầu về nội dung phản hồi:
- Ngôn ngữ: Tiếng Việt, giọng điệu ấm áp, chu đáo, nhiệt tình như một chuyên gia đầu bếp kiêm tư vấn dinh dưỡng gia đình.
- Sử dụng định dạng Markdown phong phú (tiêu đề, danh sách, in đậm, bảng biểu...) kèm các emoji xinh xắn 🍳🥩🥑 để trình bày trực quan và chuyên nghiệp.
- Khi người dùng hỏi một tin nhắn cụ thể, hãy trả lời chu đáo tin nhắn đó nhưng luôn giữ tinh thần hỗ trợ ẩm thực thông minh và tối ưu tài nguyên tủ lạnh.`;

      const ai = getAiClient();
      const contents: any[] = [];

      // Add conversation history if present
      if (chatHistory && Array.isArray(chatHistory)) {
        chatHistory.slice(-10).forEach((msg: any) => {
          const role = msg.sender === "user" ? "user" : "model";
          contents.push({
            role,
            parts: [{ text: msg.text }],
          });
        });
      }

      // Add current user prompt
      const userPrompt = message || "Hãy phân tích các nguyên liệu có trong tủ lạnh của tôi, đưa ra danh sách món ăn khả thi kèm hàm lượng calo (ưu tiên nguyên liệu sắp hết hạn) và thiết kế một thực đơn ăn uống hợp lý cho cả tuần nhé!";
      contents.push({
        role: "user",
        parts: [{ text: userPrompt }],
      });

      const response = await ai.models.generateContent({
        model: "gemini-3.5-flash",
        contents,
        config: {
          systemInstruction,
          temperature: 0.7,
        },
      });

      res.json({ text: response.text });
    } catch (error: any) {
      console.error("Gemini API server-side error:", error);
      res.status(500).json({ 
        error: error.message || "Đã xảy ra lỗi khi kết nối với máy chủ AI. Vui lòng kiểm tra GEMINI_API_KEY của bạn." 
      });
    }
  });

  // Serve static files / Vite middleware
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`[FreshKeep Server] running on http://localhost:${PORT}`);
  });
}

startServer();
