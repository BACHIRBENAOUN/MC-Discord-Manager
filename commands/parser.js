const blocks = {
  "حجر": "stone",
  "الخشب": "oak_log",
  "خشب": "oak_log",
  "حديد": "iron_ore",
  "فحم": "coal_ore",
  "ذهب": "gold_ore",
  "الماس": "diamond_ore",
  "رمل": "sand",
  "تراب": "dirt",
  "حصى": "gravel"
};

module.exports = function parseCommand(message) {

  message = message.trim();

  if (message.includes("تعال") || message.includes("اتبعني"))
    return { action: "follow" };

  if (message.includes("وقف") || message.includes("اوقف"))
    return { action: "stop" };

  const countMatch = message.match(/\d+/);
  const count = countMatch ? parseInt(countMatch[0]) : 1;

  for (const word in blocks) {
    if (message.includes(word)) {
      return {
        action: "mine",
        block: blocks[word],
        count
      };
    }
  }

  if (message.includes("اجمع"))
    return { action: "collect" };

  return null;
};
