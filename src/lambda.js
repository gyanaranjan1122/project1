const serverless = require("serverless-http");
const app = require("./app");
const connectDb = require("./config/db");

let isDbConnected = false;

const ensureDbConnection = async () => {
  if (!isDbConnected) {
    await connectDb();
    isDbConnected = true;
  }
};

const handler = async (event, context) => {
  await ensureDbConnection();
  const wrapped = serverless(app);
  return wrapped(event, context);
};

module.exports = { handler };
