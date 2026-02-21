const { GoogleGenerativeAI } = require("@google/generative-ai");
require('dotenv').config();

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

async function runTest() {
    try {
        // Try 'gemini-1.5-flash' again, but wrapped in a more robust call
        const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" });
        
        console.log("Attempting to generate content...");
        const result = await model.generateContent("Hello!");
        const response = await result.response;
        console.log("Success! Response:", response.text());
    } catch (error) {
        console.log("Flash failed, trying Pro...");
        try {
            const proModel = genAI.getGenerativeModel({ model: "gemini-pro" });
            const result = await proModel.generateContent("Hello!");
            const response = await result.response;
            console.log("Success with Gemini-Pro! Response:", response.text());
        } catch (innerError) {
            console.error("All models failed. Check your API key permissions in Google AI Studio.");
        }
    }
}

runTest();