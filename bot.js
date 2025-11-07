const TelegramBot = require("node-telegram-bot-api");
const PDFDocument = require("pdfkit");
const fs = require("fs");

// ✅ Replace with your Telegram bot token
const TOKEN = "8370433942:AAFFWrYfm2_x9hPFwzt_jQTif58u9rIOKX0";
const bot = new TelegramBot(TOKEN, { polling: true });

// Store user states
const userState = {};

bot.on("message", (msg) => {
  const chatId = msg.chat.id;
  const text = msg.text?.trim();

  if (!userState[chatId]) {
    userState[chatId] = { step: "sampleName", data: {} };
    return bot.sendMessage(chatId, "Please enter the sample name:");
  }

  const state = userState[chatId];

  switch (state.step) {
    case "sampleName":
      state.data.sampleName = text;
      state.step = "sampleDate";
      return bot.sendMessage(chatId, "Enter the sample date (YYYY-MM-DD):");

    case "sampleDate":
      state.data.sampleDate = text;
      state.step = "method";
      return bot.sendMessage(chatId, "Select method: XRF or ICP?");

    case "method":
      if (!/(xrf|icp)/i.test(text)) {
        return bot.sendMessage(chatId, "Invalid method. Please type XRF or ICP:");
      }
      state.data.method = text.toUpperCase();
      state.step = "pt";
      return bot.sendMessage(chatId, "Enter Pt percentage:");

    case "pt":
      state.data.pt = text;
      state.step = "pd";
      return bot.sendMessage(chatId, "Enter Pd percentage:");

    case "pd":
      state.data.pd = text;
      state.step = "rh";
      return bot.sendMessage(chatId, "Enter Rh percentage:");

    case "rh":
      state.data.rh = text;
      state.step = "w";
      return bot.sendMessage(chatId, "Enter W percentage:");

    case "w":
      state.data.w = text;
      state.step = "ta";
      return bot.sendMessage(chatId, "Enter Ta percentage:");

    case "ta":
      state.data.ta = text;
      state.step = "hf";
      return bot.sendMessage(chatId, "Enter Hf percentage:");

    case "hf":
      state.data.hf = text;

      const result = state.data;

      // ✅ Generate full BASF-style PDF layout replaced with MALDIVE TRADE
      const pdfFile = `report_${chatId}_${Date.now()}.pdf`;
      const doc = new PDFDocument({ size: "A4", margin: 30 });
      doc.pipe(fs.createWriteStream(pdfFile));

      // ===== HEADER BOX =====
      doc.rect(30, 30, 540, 80).stroke();
      doc.fontSize(26).text("Maldive Trade", 30, 55, { width: 540, align: "center" });

      // ===== SAMPLE INFORMATION (LEFT COLUMN) =====
      let y = 130;
      doc.fontSize(14).text("Sample Information", 30, y);
      y += 15;
      doc.rect(30, y, 260, 140).stroke();

      doc.fontSize(12).text(`Sample Name: ${result.sampleName}`, 40, y + 10);
      doc.text(`Sample Date: ${result.sampleDate}`, 40, y + 30);
      doc.text(`Method: ${result.method}`, 40, y + 50);

      // ===== ANALYSIS RESULTS TABLE =====
      y += 180;
      doc.fontSize(14).text("Analysis Results", 30, y);
      y += 15;
      doc.rect(30, y, 260, 200).stroke();

      const rows = [
        ["Element", "Percentage"],
        ["Pt", `${result.pt}%`],
        ["Pd", `${result.pd}%`],
        ["Rh", `${result.rh}%`],
        ["W", `${result.w}%`],
        ["Ta", `${result.ta}%`],
        ["Hf", `${result.hf}%`]
      ];

      let rowY = y + 10;
      rows.forEach((r) => {
        doc.text(r[0], 40, rowY);
        doc.text(r[1], 180, rowY);
        rowY += 28;
      });

      // ===== SAMPLE SPECTRUM BOX (RIGHT SIDE) =====
      doc.fontSize(14).text("Sample Spectrum", 320, 130);
      doc.rect(320, 150, 250, 300).stroke();
      doc.fontSize(12).text("(Reserved for image/graph)", 330, 300);

      // ===== FOOTER =====
      doc.moveTo(30, 780).lineTo(570, 780).stroke();
      doc.fontSize(10).text("Generated automatically by Maldive Trade Laboratory System", 30, 790);

      doc.end();

      bot.sendDocument(chatId, pdfFile);

      delete userState[chatId];
      return;
  }
});

console.log("✅ Bot is running...");