"use server";

import contactData from "@/_data/general-data.json";
import { verifyRecaptchaToken } from "@/_lib/verify-recaptcha";

const {
  contact: { email, phone },
} = contactData;

async function requireRecaptcha(recaptchaToken?: string) {
  if (!recaptchaToken) {
    throw new Error("reCAPTCHA verification required");
  }

  const recaptchaResult = await verifyRecaptchaToken(recaptchaToken);
  if (!recaptchaResult.success) {
    throw new Error(recaptchaResult.error || "reCAPTCHA verification failed");
  }
}

export const fetchEmailAddress = async (recaptchaToken?: string) => {
  await requireRecaptcha(recaptchaToken);
  return email;
};

export const fetchPhoneNumber = async (recaptchaToken?: string) => {
  await requireRecaptcha(recaptchaToken);
  return phone;
};
