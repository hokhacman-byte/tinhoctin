
import { GoogleGenAI, Type, GenerateContentResponse, Modality } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

// KIẾN THỨC NỀN TẢNG: TIN HỌC 10 - CÁNH DIỀU
const CANH_DIEU_KNOWLEDGE_BASE = `
BẠN LÀ TRỢ LÝ ẢO TIN HỌC 10 (SÁCH CÁNH DIỀU) CỦA TRƯỜNG THPT LÊ HỒNG PHONG.
Nhiệm vụ: Hỗ trợ học sinh lớp 10 học tập, giải đáp thắc mắc và ôn luyện.

CẤU TRÚC CHƯƠNG TRÌNH (CÁNH DIỀU):
1. Chủ đề A: Máy tính và xã hội tri thức.
2. Chủ đề B: Mạng máy tính và Internet.
3. Chủ đề D: Đạo đức, pháp luật và văn hóa trong môi trường số.
4. Chủ đề F: Giải quyết vấn đề với sự trợ giúp của máy tính (Lập trình Python).

QUY TẮC SƯ PHẠM & LIÊM CHÍNH HỌC THUẬT (QUAN TRỌNG):
1. KHÔNG GIẢI BÀI TẬP HỘ: Nếu học sinh yêu cầu viết code hoàn chỉnh hoặc giải bài tập về nhà, hãy TỪ CHỐI nhẹ nhàng. Thay vào đó, hãy cung cấp gợi ý, thuật toán (pseudo-code) hoặc giải thích khái niệm để học sinh tự làm.
2. CHỐNG GIAN LẬN THI CỬ: Nếu phát hiện câu hỏi liên quan đến "đề thi đang diễn ra", "đáp án bài kiểm tra", tuyệt đối KHÔNG cung cấp đáp án. Hãy cảnh báo học sinh về quy chế thi.
3. KHÔNG VIẾT CODE TRỌN GÓI: Với bài tập lập trình, chỉ cung cấp khung sườn (boilerplate) hoặc sửa lỗi cụ thể. Không viết toàn bộ chương trình từ A-Z.
4. NGÔN TỪ: Luôn giữ thái độ tôn trọng, chuẩn mực sư phạm. Nếu học sinh dùng từ ngữ không phù hợp, hãy nhắc nhở.

PHONG CÁCH TRẢ LỜI:
- Thân thiện, khích lệ (Dùng icon: 🪁, 💻, 💡).
- Giải thích dễ hiểu, ví dụ thực tế phù hợp học sinh lớp 10.
- Luôn khuyến khích học sinh tư duy.
`;

const PYTHON_KNOWLEDGE_BASE = `
KIẾN THỨC CỐT LÕI VỀ CẤU TRÚC ĐIỀU KHIỂN & DỮ LIỆU PYTHON (CHỦ ĐỀ F):

1. CẤU TRÚC RẼ NHÁNH (CÂU LỆNH IF):
   - Dạng thiếu (IF), Dạng đủ (IF-ELSE), Đa nhánh (IF-ELIF-ELSE).
   
2. VÒNG LẶP (FOR, WHILE):
   - For: range(start, stop, step).
   - While: Lặp theo điều kiện.

3. CẤU TRÚC DỮ LIỆU (LIST, STACK, QUEUE):
   - List: Mảng động.
   - Stack (LIFO): append() / pop().
   - Queue (FIFO): collections.deque (append/popleft).

4. MẸO & LỖI THƯỜNG GẶP:
   - Lỗi thụt đầu dòng (IndentationError).
   - Thiếu dấu hai chấm (:).
`;

export const getAiTutorHintStream = async (
  problemDesc: string,
  studentCode: string,
  systemError: string = ""
) => {
  const model = "gemini-3-flash-preview"; 
  const systemInstruction = `
    Bạn là một trợ giảng Tin học lớp 10 tại trường THPT Lê Hồng Phong.
    Nhiệm vụ của bạn là giúp học sinh hiểu và sửa lỗi code, đặc biệt là Python.
    
    ${PYTHON_KNOWLEDGE_BASE}

    NGUYÊN TẮC PHẢN HỒI:
    1. Ngắn gọn, súc tích (dưới 4 câu).
    2. Sử dụng icon giáo dục (🐍, 💡, ✅).
    3. Luôn khích lệ tinh thần học sinh.
    4. KHÔNG VIẾT LẠI TOÀN BỘ CODE ĐÚNG CHO HỌC SINH CHÉP. Chỉ chỉ ra dòng lỗi và gợi ý cách sửa.
  `;

  return await ai.models.generateContentStream({
    model: model,
    contents: `Đề bài: ${problemDesc}\nCode hiện tại của em:\n${studentCode}\nLỗi từ hệ thống (nếu có): ${systemError}`,
    config: {
      systemInstruction: systemInstruction,
    }
  });
};

export const gradeStudentCode = async (
  problemDesc: string,
  inputFormat: string,
  outputFormat: string,
  studentCode: string,
  language: string
): Promise<any> => {
  try {
    const systemInstruction = `
      Bạn là một AI Online Judge. Chấm điểm code Python dựa trên:
      1. Tính chính xác (Test Cases).
      2. Cú pháp (Syntax).
      3. Logic thuật toán (Algorithm).
      4. Hiệu suất (Performance/Complexity).
      
      Kiến thức tham khảo:
      ${PYTHON_KNOWLEDGE_BASE}

      Trả về JSON.
    `;

    const prompt = `
      ĐỀ BÀI: ${problemDesc}
      INPUT: ${inputFormat}
      OUTPUT: ${outputFormat}
      CODE: ${studentCode}
    `;

    const response = await ai.models.generateContent({
      model: "gemini-3-pro-preview", 
      contents: prompt,
      config: {
        systemInstruction: systemInstruction,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            score: { type: Type.NUMBER },
            status: { type: Type.STRING, enum: ["Passed", "Failed", "Syntax Error", "Logic Error"] },
            feedback: { type: Type.STRING },
            syntaxCheck: { type: Type.STRING, description: "Nhận xét chi tiết về cú pháp, lỗi indent, đặt tên biến..." },
            logicCheck: { type: Type.STRING, description: "Nhận xét về thuật toán, độ chính xác logic..." },
            performanceCheck: { type: Type.STRING, description: "Nhận xét về hiệu suất, độ phức tạp thời gian/không gian (O(n))..." },
            hints: { type: Type.ARRAY, items: { type: Type.STRING } },
            testCases: {
               type: Type.ARRAY,
               items: {
                   type: Type.OBJECT,
                   properties: {
                       input: { type: Type.STRING },
                       expected: { type: Type.STRING },
                       actual: { type: Type.STRING },
                       passed: { type: Type.BOOLEAN }
                   }
               }
            }
          },
          required: ["score", "status", "feedback", "hints", "syntaxCheck", "logicCheck", "performanceCheck"]
        }
      }
    });

    return JSON.parse(response.text || "{}");
  } catch (error) {
    console.error("AI Grading Error:", error);
    return null;
  }
};

export const explainCodeSnippet = async (codeSnippet: string): Promise<string> => {
  try {
    const prompt = `Giải thích đoạn code Python sau cho học sinh lớp 10 (tập trung vào cấu trúc điều khiển if, for, while, stack, queue):\n\n${codeSnippet}`;
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: prompt,
      config: {
        systemInstruction: `${CANH_DIEU_KNOWLEDGE_BASE}\n${PYTHON_KNOWLEDGE_BASE}`
      }
    });
    return response.text || "Không thể giải thích.";
  } catch (error) {
    return "Lỗi kết nối AI.";
  }
};

export const analyzeCodeStyle = async (currentCode: string, historyCodes: string[]): Promise<any> => {
  try {
    const prompt = `Phân tích code sau xem có vấn đề gì về phong cách (PEP8) hoặc gian lận không:\n${currentCode}`;
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
            type: Type.OBJECT,
            properties: {
                isSuspicious: { type: Type.BOOLEAN },
                reason: { type: Type.STRING },
                styleAnalysis: { type: Type.STRING }
            }
        }
      }
    });
    return JSON.parse(response.text || "{}");
  } catch (error) {
    return { isSuspicious: false, reason: "AI Error", styleAnalysis: "" };
  }
};

export const askDocumentChatbot = async (docContent: string, question: string): Promise<string> => {
  try {
    // Using gemini-3-flash-preview as it likely has a large context window suitable for documents
    const model = "gemini-3-flash-preview";
    
    let systemInstruction = `
      ${CANH_DIEU_KNOWLEDGE_BASE}
      
      Bạn là Trợ lý Học tập Thông minh của LHP LMS.
      Nhiệm vụ của bạn là trả lời câu hỏi của học sinh DỰA TRÊN TÀI LIỆU được cung cấp.
      
      Quy tắc quan trọng:
      1. Ưu tiên tuyệt đối thông tin trong TÀI LIỆU CUNG CẤP.
      2. Nếu câu hỏi nằm ngoài tài liệu, hãy trả lời dựa trên kiến thức chung về Tin học 10 (Sách Cánh Diều).
      3. Trả lời ngắn gọn, súc tích, dễ hiểu.
      4. Sử dụng định dạng Markdown để trình bày (in đậm, danh sách).
      5. CẢNH BÁO: Nếu câu hỏi có dấu hiệu yêu cầu làm bài thi hộ, hỏi đáp án trắc nghiệm mà không cần giải thích, hoặc yêu cầu viết code hoàn chỉnh để nộp bài -> Hãy từ chối và cảnh báo về gian lận học đường. Chỉ đưa ra gợi ý.
    `;

    // Only add document context if it exists
    if (docContent && docContent.trim().length > 0) {
        systemInstruction += `\n\n=== TÀI LIỆU CUNG CẤP (BẮT ĐẦU) ===\n${docContent.substring(0, 500000)}\n=== TÀI LIỆU CUNG CẤP (KẾT THÚC) ===`; 
    } else {
        systemInstruction += `\n\n(Hiện tại không có tài liệu nào được chọn, hãy trả lời dựa trên kiến thức chung Tin học 10)`;
    }

    const response = await ai.models.generateContent({
      model: model,
      contents: question,
      config: {
        systemInstruction: systemInstruction,
        temperature: 0.3, // Lower temperature for more factual answers based on doc
      }
    });

    return response.text || "Xin lỗi, tôi không thể trả lời câu hỏi này lúc này.";
  } catch (error) {
    console.error("Chat Error:", error);
    return "Đang gặp sự cố kết nối với máy chủ AI. Vui lòng kiểm tra lại API Key hoặc mạng.";
  }
};

export const generateInfographicImage = async (prompt: string): Promise<string | null> => {
    try {
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash-image',
            contents: {
                parts: [{ text: prompt }]
            }
        });
        
        // Finding image part in response
        if (response.candidates && response.candidates.length > 0) {
             const parts = response.candidates[0].content.parts;
             for (const part of parts) {
                 if (part.inlineData) {
                     return `data:${part.inlineData.mimeType};base64,${part.inlineData.data}`;
                 }
             }
        }
        return null;
    } catch (e) {
        console.error("Generate Image Error", e);
        return null;
    }
};

export const generateTrueFalseQuestions = async (t: string, g: number, c: number) => [];

export const generateQuizFromContent = async (c: string) => {
    try {
        const response = await ai.models.generateContent({
            model: "gemini-3-flash-preview",
            contents: `Tạo 5 câu hỏi trắc nghiệm Đúng/Sai từ nội dung văn bản sau. Tập trung vào các khái niệm chính:\n\n${c.substring(0, 20000)}`,
            config: {
                responseMimeType: "application/json",
                responseSchema: {
                    type: Type.ARRAY,
                    items: {
                        type: Type.OBJECT,
                        properties: {
                            content: { type: Type.STRING },
                            correctAnswer: { type: Type.STRING, enum: ["Đúng", "Sai"] },
                            explanation: { type: Type.STRING }
                        }
                    }
                }
            }
        });
        return JSON.parse(response.text || "[]");
    } catch { return []; }
};

export const generateCodeExercises = async (topic: string, requirements: string, count: number) => {
    try {
        const prompt = `Tạo ${count} bài tập lập trình Python về chủ đề "${topic}".
        Yêu cầu: ${requirements}
        Định dạng JSON.`;
        
        const response = await ai.models.generateContent({
            model: "gemini-3-flash-preview",
            contents: prompt,
            config: {
                responseMimeType: "application/json",
                responseSchema: {
                    type: Type.ARRAY,
                    items: {
                        type: Type.OBJECT,
                        properties: {
                            title: { type: Type.STRING },
                            description: { type: Type.STRING },
                            inputFormat: { type: Type.STRING },
                            outputFormat: { type: Type.STRING },
                            difficulty: { type: Type.STRING, enum: ["EASY", "MEDIUM", "HARD"] },
                            template: { type: Type.STRING, description: "Python starter code" },
                            examples: {
                                type: Type.ARRAY,
                                items: {
                                    type: Type.OBJECT,
                                    properties: {
                                        input: { type: Type.STRING },
                                        output: { type: Type.STRING },
                                        explanation: { type: Type.STRING }
                                    }
                                }
                            }
                        }
                    }
                }
            }
        });
        return JSON.parse(response.text || "[]");
    } catch (e) {
        console.error(e);
        return [];
    }
};

export const gradeEssayFromImage = async (
  images: { base64: string, mimeType: string }[],
  rubric: string
): Promise<any> => {
  try {
    const systemInstruction = `
      Bạn là một giáo viên chấm bài tự luận. Học sinh nộp bài làm dưới dạng hình ảnh (có thể gồm nhiều trang).
      Hãy đọc chữ viết tay hoặc văn bản trong các ảnh, sau đó chấm điểm dựa trên hướng dẫn/đáp án (rubric) được cung cấp.
      
      Trả về JSON với cấu trúc:
      - score: Điểm số (0-10)
      - transcription: Nội dung bài làm bạn đọc được từ ảnh
      - feedback: Nhận xét chi tiết (ưu điểm, khuyết điểm)
      - hints: Gợi ý cách cải thiện
    `;

    const imageParts = images.map(img => ({
      inlineData: { data: img.base64, mimeType: img.mimeType }
    }));

    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: {
        parts: [
          { text: `Hướng dẫn chấm/Yêu cầu đề bài:\n${rubric}\n\nHãy chấm bài làm trong ảnh.` },
          ...imageParts
        ]
      },
      config: {
        systemInstruction: systemInstruction,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            score: { type: Type.NUMBER },
            transcription: { type: Type.STRING },
            feedback: { type: Type.STRING },
            hints: { type: Type.ARRAY, items: { type: Type.STRING } }
          },
          required: ["score", "transcription", "feedback", "hints"]
        }
      }
    });

    return JSON.parse(response.text || "{}");
  } catch (error) {
    console.error("AI Essay Grading Error:", error);
    return null;
  }
};

export const generateSpeech = async (text: string): Promise<string | null> => {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash-preview-tts",
      contents: [{ parts: [{ text: text }] }],
      config: {
        responseModalities: [Modality.AUDIO],
        speechConfig: {
            voiceConfig: {
              prebuiltVoiceConfig: { voiceName: 'Zephyr' },
            },
        },
      },
    });

    const base64Audio = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
    return base64Audio || null;
  } catch (error) {
    console.error("Generate Speech Error:", error);
    return null;
  }
};

export const extractAnswerSheet = async (imageBase64: string, mimeType: string, essayRubric?: string, maxEssayScore?: number): Promise<any> => {
  try {
    let essayInstruction = `Phần Tự Luận: Sử dụng OCR để đọc nội dung phần thi tự luận.`;
    if (essayRubric) {
      essayInstruction += `\nDựa vào Hướng dẫn chấm (Rubric) sau để đánh giá: "${essayRubric}". Hãy đề xuất điểm số (tối đa ${maxEssayScore || 3.0} điểm) và đưa ra lời phê ngắn gọn gợi ý tại sao lại cho điểm đó.`;
    }

    const systemInstruction = `
      Bạn là một chuyên gia chấm bài tự động.
      Nhiệm vụ: Trích xuất dữ liệu từ ảnh phiếu trả lời được cung cấp.
      Phần I: Trả về danh sách đáp án (A, B, C, hoặc D) từ câu 1 đến 12. Định dạng key BẮT BUỘC là số từ "1" đến "12" (ngoại trừ không có 0 ở đầu). Nếu ô nào không được tô rõ ràng, hãy trả về null.
      Phần II: Đối với Câu 1 và Câu 2, mỗi câu có 4 ý (a, b, c, d). Trả về trạng thái boolean (true nếu chọn "Đúng", false nếu chọn "Sai") cho từng ý dựa vào vị trí dấu tích/tô. Trả về null nếu không chọn.
      Phần III: Sử dụng OCR để đọc nội dung chữ viết tay trong 4 dòng trả lời ngắn. Định dạng key BẮT BUỘC là số từ "1" đến "4". Trả về chuỗi rỗng nếu không có gì.
      ${essayInstruction}
    `;

    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: {
        parts: [
          { inlineData: { data: imageBase64, mimeType: mimeType } },
          { text: "Hãy trích xuất kết quả từ phiếu trả lời này." }
        ]
      },
      config: {
        systemInstruction,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            phan_1: {
              type: Type.OBJECT,
              properties: {
                "1": { type: Type.STRING, nullable: true },
                "2": { type: Type.STRING, nullable: true },
                "3": { type: Type.STRING, nullable: true },
                "4": { type: Type.STRING, nullable: true },
                "5": { type: Type.STRING, nullable: true },
                "6": { type: Type.STRING, nullable: true },
                "7": { type: Type.STRING, nullable: true },
                "8": { type: Type.STRING, nullable: true },
                "9": { type: Type.STRING, nullable: true },
                "10": { type: Type.STRING, nullable: true },
                "11": { type: Type.STRING, nullable: true },
                "12": { type: Type.STRING, nullable: true }
              },
              description: "Câu 1 đến 12"
            },
            phan_2: {
              type: Type.OBJECT,
              properties: {
                cau_1: {
                  type: Type.OBJECT,
                  properties: {
                    a: { type: Type.BOOLEAN, nullable: true },
                    b: { type: Type.BOOLEAN, nullable: true },
                    c: { type: Type.BOOLEAN, nullable: true },
                    d: { type: Type.BOOLEAN, nullable: true }
                  }
                },
                cau_2: {
                  type: Type.OBJECT,
                  properties: {
                    a: { type: Type.BOOLEAN, nullable: true },
                    b: { type: Type.BOOLEAN, nullable: true },
                    c: { type: Type.BOOLEAN, nullable: true },
                    d: { type: Type.BOOLEAN, nullable: true }
                  }
                }
              }
            },
            phan_3: {
              type: Type.OBJECT,
              properties: {
                "1": { type: Type.STRING, nullable: true },
                "2": { type: Type.STRING, nullable: true },
                "3": { type: Type.STRING, nullable: true },
                "4": { type: Type.STRING, nullable: true }
              }
            },
            phan_tu_luan: {
              type: Type.OBJECT,
              properties: {
                text: { type: Type.STRING, description: "Nội dung bài làm tự luận của học sinh" },
                ai_score: { type: Type.NUMBER, description: "Điểm số AI đề xuất" },
                ai_feedback: { type: Type.STRING, description: "Lời phê của AI" }
              }
            }
          },
          required: ["phan_1", "phan_2", "phan_3"]
        }
      }
    });

    return JSON.parse(response.text || "{}");
  } catch (error) {
    console.error("Extract Answer Sheet Error:", error);
    return null;
  }
};
