
import { GoogleGenAI } from "@google/genai";
import { AspectRatio } from "../types";

/**
 * Helper to convert a file to Base64 string suitable for Gemini InlineData
 */
export const fileToGenerativePart = async (file: File): Promise<string> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      const base64String = reader.result as string;
      // Remove data url prefix (e.g. "data:image/jpeg;base64,")
      const base64Data = base64String.split(',')[1];
      resolve(base64Data);
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
};

/**
 * Helper to convert Base64 string back to a File object (for restoring history)
 */
export const base64ToFile = (base64Data: string, filename: string, mimeType: string): File => {
    const byteCharacters = atob(base64Data);
    const byteNumbers = new Array(byteCharacters.length);
    for (let i = 0; i < byteCharacters.length; i++) {
        byteNumbers[i] = byteCharacters.charCodeAt(i);
    }
    const byteArray = new Uint8Array(byteNumbers);
    const blob = new Blob([byteArray], { type: mimeType });
    return new File([blob], filename, { type: mimeType });
};

export const generateGameMap = async (
  apiKey: string,
  imageBase64: string,
  mimeType: string,
  prompt: string,
  aspectRatio: AspectRatio,
  styleImageBase64?: string,
  styleImageMimeType?: string
): Promise<string> => {
  try {
    const ai = new GoogleGenAI({ apiKey });

    // 使用 Gemini 2.5 Flash Image，这不需要特殊的计费项目连接流程
    const modelName = 'gemini-2.5-flash-image';

    const parts: any[] = [
      {
        text: `Generate a top-down 2D game map asset. ${prompt}. The image should be seamless and suitable for use as a background or tile in a MMORPG similar to Legend of Mir or Diablo. High fidelity, sharp details.`,
      },
      {
        inlineData: {
          mimeType: mimeType,
          data: imageBase64,
        },
      },
    ];

    if (styleImageBase64) {
      parts.push({
        text: "Use the following image as a style reference:",
      });
      parts.push({
        inlineData: {
          mimeType: styleImageMimeType || mimeType, // Fallback to main mimeType if not provided
          data: styleImageBase64,
        },
      });
    }

    const response = await ai.models.generateContent({
      model: modelName,
      contents: {
        parts: parts,
      },
      config: {
        imageConfig: {
          aspectRatio: aspectRatio,
          // imageSize is not supported in gemini-2.5-flash-image, so we remove it
        },
      },
    });

    // Parse response
    if (response.candidates && response.candidates.length > 0) {
        const content = response.candidates[0].content;
        if (content && content.parts) {
            for (const part of content.parts) {
                if (part.inlineData && part.inlineData.data) {
                    return part.inlineData.data;
                }
            }
        }
    }

    throw new Error("在响应中未找到图像数据。");
  } catch (error) {
    console.error("Gemini API Error:", error);
    throw error;
  }
};
