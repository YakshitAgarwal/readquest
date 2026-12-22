const fs = require("fs");
const path = require("path");
const { google } = require("googleapis");

let sheets = null;

const getSheets = () => {
  if (sheets) return sheets;

  const keyFile = path.join(__dirname, "../credentials.json");

  if (!fs.existsSync(keyFile)) {
    const err = new Error("Task verification is not configured");
    err.status = 503;
    throw err;
  }

  const auth = new google.auth.GoogleAuth({
    keyFile,
    scopes: ["https://www.googleapis.com/auth/spreadsheets.readonly"],
  });

  sheets = google.sheets({ version: "v4", auth });
  return sheets;
};

const checkGoogleFormResponse = async (task, verificationCode) => {
  const response = await getSheets().spreadsheets.values.get({
    spreadsheetId: task.responseSheetId,
    range: "Form Responses 1!A:Z",
  });

  const rows = response.data.values || [];

  if (rows.length < 2) {
    return false;
  }

  const headers = rows[0];

  const codeIndex = headers.indexOf("ReadQuest code");

  if (codeIndex === -1) {
    throw new Error("Verification Code column not found");
  }

  return rows.slice(1).some((row) => row[codeIndex] === verificationCode);
};

module.exports = { checkGoogleFormResponse };
