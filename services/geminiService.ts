
import { GoogleGenAI, Type } from "@google/genai";
import { PRODUCTS } from "../constants";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const getShoppingAssistantResponse = async (userPrompt: string, history: {role: string, content: string}[]) => {
  try {
    const productsContext = JSON.stringify(PRODUCTS.slice(0, 20).map(p => ({
      name: p.name,
      price: p.price,
      category: p.category,
      brand: p.brand
    })));

    const contents = [
      ...history.map(m => ({
        role: m.role === 'assistant' ? 'model' : 'user',
        parts: [{ text: m.content }]
      })),
      { 
        role: 'user', 
        parts: [{ text: `User: ${userPrompt}\n\nInventory: ${productsContext}` }] 
      }
    ];

    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents,
      config: {
        systemInstruction: "You are Tokari AI, a smart shopping assistant in Nepal. You help users find electronics, washing machines, clothing, and groceries. Refer to specific prices in Rs. Be helpful and expert.",
        temperature: 0.7,
      }
    });

    return response.text || "How can I help you find something in the Tokari marketplace?";
  } catch (error) {
    console.error("Gemini Error:", error);
    return "I'm having a bit of trouble connecting to the inventory. Try browsing our categories!";
  }
};

export const searchProductsWithAI = async (query: string) => {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: `User Query: "${query}". Analyze the query for intent. Return a JSON object with: 
      "ids": array of product IDs that strictly match criteria (brand, category, or type),
      "maxPrice": number (the price limit if mentioned in query, e.g. "under 50000" -> 50000),
      "category": string (if specific category like "laptops" is mentioned).
      Inventory: ${JSON.stringify(PRODUCTS.slice(0, 30).map(p => ({id: p.id, name: p.name, price: p.price, category: p.category, brand: p.brand})))}`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            ids: { type: Type.ARRAY, items: { type: Type.STRING } },
            maxPrice: { type: Type.NUMBER },
            category: { type: Type.STRING }
          }
        }
      }
    });

    const result = JSON.parse(response.text || "{}");
    
    let filtered = PRODUCTS;
    if (result.ids && result.ids.length > 0) {
      filtered = PRODUCTS.filter(p => result.ids.includes(p.id));
    } else {
      if (result.category) {
        filtered = filtered.filter(p => p.category.toLowerCase().includes(result.category.toLowerCase()));
      }
      if (result.maxPrice) {
        filtered = filtered.filter(p => p.price <= result.maxPrice);
      }
    }
    
    if (filtered.length === PRODUCTS.length) {
       return PRODUCTS.filter(p => 
          p.name.toLowerCase().includes(query.toLowerCase()) || 
          p.brand?.toLowerCase().includes(query.toLowerCase()) ||
          p.category.toLowerCase().includes(query.toLowerCase())
       ).slice(0, 15);
    }

    return filtered;
  } catch (error) {
    console.error("Gemini Search Error:", error);
    return PRODUCTS.filter(p => 
      p.name.toLowerCase().includes(query.toLowerCase()) || 
      p.category.toLowerCase().includes(query.toLowerCase())
    ).slice(0, 15);
  }
};

export const editImageWithAI = async (imageUrl: string, prompt: string): Promise<string | null> => {
  try {
    // Fetch image and convert to base64
    const imageResponse = await fetch(imageUrl);
    const blob = await imageResponse.blob();
    const base64Data = await new Promise<string>((resolve) => {
      const reader = new FileReader();
      reader.onloadend = () => resolve((reader.result as string).split(',')[1]);
      reader.readAsDataURL(blob);
    });

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash-image',
      contents: {
        parts: [
          {
            inlineData: {
              data: base64Data,
              mimeType: blob.type,
            },
          },
          {
            text: `Instruction: ${prompt}. Apply this edit to the image provided. Return only the edited image.`,
          },
        ],
      },
    });

    for (const part of response.candidates?.[0]?.content?.parts || []) {
      if (part.inlineData) {
        return `data:${part.inlineData.mimeType};base64,${part.inlineData.data}`;
      }
    }
    return null;
  } catch (error) {
    console.error("Image Edit Error:", error);
    return null;
  }
};
