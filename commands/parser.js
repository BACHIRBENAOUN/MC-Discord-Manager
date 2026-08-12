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

  message = String(message || "")
    .trim()
    .toLowerCase();

  /*
   * ==========================
   * FOLLOW
   * ==========================
   */
  if (
    message.includes("تعال") ||
    message.includes("اتبعني") ||
    message.includes("come") ||
    message.includes("come here") ||
    message.includes("arwa7") ||
    message.includes("ارواح")
  ) {
    return {
      action: "follow"
    };
  }


  /*
   * ==========================
   * STOP
   * ==========================
   */
  if (
    message.includes("وقف") ||
    message.includes("اوقف") ||
    message.includes("stop")
  ) {
    return {
      action: "stop"
    };
  }


  /*
   * ==========================
   * AFK
   *
   * أمثلة:
   * افك
   * افك هنا
   * afk
   * afk here
   * احفظ المكان
   * ==========================
   */
  if (
    message === "افك" ||
    message === "afk" ||
    message.includes("افك هنا") ||
    message.includes("afk here") ||
    message.includes("احفظ المكان")
  ) {
    return {
      action: "afk_here"
    };
  }


  /*
   * ==========================
   * STAY
   * ==========================
   */
  if (
    message.includes("ابق") ||
    message.includes("خليك") ||
    message === "stay"
  ) {
    return {
      action: "stay"
    };
  }


  /*
   * ==========================
   * SLEEP
   * ==========================
   */
  if (
      message.includes("نام") ||
      message.includes("ارقد") ||
      message === "ar9d" ||
      message === "sleep"
    ) {
    return {
      action: "sleep"
    };
  }


  /*
   * ==========================
   * BOAT
   * ==========================
   */
  if (
    message.includes("قارب") ||
    message === "boat"
  ) {
    return {
      action: "boat"
    };
  }


  /*
   * ==========================
   * MINECART
   * ==========================
   */
  if (
    message.includes("عربة") ||
    message.includes("minecart")
  ) {
    return {
      action: "minecart"
    };
  }


  /*
   * ==========================
   * STORE
   * ==========================
   */
  if (
    message.includes("خزن") ||
    message.includes("صندوق") ||
    message === "store"
  ) {
    return {
      action: "store"
    };
  }


  /*
   * ==========================
   * COLLECT
   * ==========================
   */
  if (
    message.includes("اجمع") ||
    message === "collect"
  ) {
    return {
      action: "collect"
    };
  }


  /*
   * ==========================
   * MINE
   * ==========================
   */
  const countMatch =
    message.match(/\d+/);

  const count =
    countMatch
      ? parseInt(countMatch[0])
      : 1;

  for (const word in blocks) {

    if (message.includes(word)) {

      return {
        action: "mine",
        block: blocks[word],
        count
      };
    }
  }


  return null;
};
