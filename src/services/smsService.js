const twilio = require("twilio");
const env = require("../config/env");

let twilioClient = null;

if (!env.useMockSms && env.twilioAccountSid && env.twilioAuthToken) {
  twilioClient = twilio(env.twilioAccountSid, env.twilioAuthToken);
}

const sendVerificationCode = async ({ phoneNumber, code }) => {
  if (env.useMockSms) {
    console.log(`MOCK SMS => ${phoneNumber}: Your OTP is ${code}`);
    return;
  }

  if (!twilioClient || !env.twilioPhoneNumber) {
    throw new Error("Twilio credentials or sender phone number are missing.");
  }

  await twilioClient.messages.create({
    to: phoneNumber,
    body: `Your verification code is ${code}. It expires in 2 minutes.`,
    from: env.twilioPhoneNumber,
  });
};

module.exports = { sendVerificationCode };
