const path = require("path");
const { google } = require("googleapis");

const auth = new google.auth.GoogleAuth({
  keyFile: path.join(__dirname, "../credentials.json"),
  scopes: ["https://www.googleapis.com/auth/spreadsheets.readonly"],
});

const sheets = google.sheets({
  version: "v4",
  auth,
});

const checkGoogleFormResponse = async (task, verificationCode) => {
  const response = await sheets.spreadsheets.values.get({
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
