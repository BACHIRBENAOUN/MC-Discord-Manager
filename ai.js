const { GoogleGenAI } = require("@google/genai");

const ai = new GoogleGenAI({
  apiKey: "AIzaSyCh1IbIuZGhhgP6clQSRBpqnhVJeJ8VMEo"
});

async function askAI(message) {
  const response = await ai.models.generateContent({
    model: "gemini-3.5-flash",
    contents: `
أنت عقل بوت ماينكرافت.

لا تشرح ولا تتكلم.

أرجع JSON فقط.

مثال:

{"action":"follow"}

أو

{"action":"stop"}

أو

{"action":"mine","block":"diamond_ore"}

أو

{"action":"farm"}

أو

{"action":"collect"}

رسالة اللاعب:
${message}
`
  });

  return response.text;
}

module.exports = askAI;

