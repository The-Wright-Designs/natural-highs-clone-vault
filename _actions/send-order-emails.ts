"use server";

import nodemailer from "nodemailer";
import { orderEmailTemplate } from "@/_lib/order-email-template";
import { verifyRecaptchaToken } from "@/_lib/verify-recaptcha";
import { buildOrder } from "@/_lib/utils/build-order";
import { escapeHtml } from "@/_lib/utils/escape-html";
import { generateOrderNumber } from "@/_lib/utils/generate-order-number";

interface SubmitOrderResult {
  success: boolean;
  error?: string;
  orderNumber?: string;
  confirmationSent?: boolean;
}

const getField = (formData: FormData, name: string) =>
  formData.get(name)?.toString().trim() ?? "";

const isSingleEmailAddress = (email: string) =>
  /^[^\s@,;<>]+@[^\s@,;<>]+\.[^\s@,;<>]+$/.test(email);

export async function submitOrder(
  formData: FormData,
): Promise<SubmitOrderResult> {
  try {
    const recaptchaToken = getField(formData, "recaptchaToken");
    if (!recaptchaToken) {
      return { success: false, error: "reCAPTCHA verification required" };
    }

    const recaptchaResult = await verifyRecaptchaToken(recaptchaToken);
    if (!recaptchaResult.success) {
      return {
        success: false,
        error: recaptchaResult.error || "reCAPTCHA verification failed",
      };
    }

    const firstName = getField(formData, "firstName");
    const lastName = getField(formData, "lastName");
    const email = getField(formData, "email");
    const phone = getField(formData, "phone");
    const addressLine1 = getField(formData, "address-line1");
    const addressLine2 = getField(formData, "address-line2");
    const city = getField(formData, "address-level2");
    const province = getField(formData, "address-level1");
    const postalCode = getField(formData, "postal-code");
    const notes = getField(formData, "notes");

    if (
      !firstName ||
      !lastName ||
      !phone ||
      !addressLine1 ||
      !city ||
      !province ||
      !postalCode
    ) {
      return { success: false, error: "Please fill in all required fields" };
    }

    if (!isSingleEmailAddress(email)) {
      return { success: false, error: "Please enter a valid email address" };
    }

    const order = await buildOrder(formData.get("cartData"));
    if (order.error !== null) {
      return { success: false, error: order.error };
    }

    const orderNumber = generateOrderNumber();

    const templateData = {
      name: escapeHtml(`${firstName} ${lastName}`),
      email: escapeHtml(email),
      phone: escapeHtml(phone),
      addressLine1: escapeHtml(addressLine1),
      addressLine2: escapeHtml(addressLine2),
      city: escapeHtml(city),
      province: escapeHtml(province),
      postalCode: escapeHtml(postalCode),
      notes: escapeHtml(notes),
      items: order.items,
      totalPrice: order.totalPrice,
      deliveryFee: order.deliveryFee,
      totalWithDelivery: order.totalWithDelivery,
      orderNumber,
    };

    const transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST as string,
      port: 587,
      secure: false,
      auth: {
        user: process.env.SMTP_USER as string,
        pass: process.env.SMTP_PASS as string,
      },
      requireTLS: true,
    });

    const from = `Natural Highs Clone Vault <${process.env.SMTP_USER}>`;

    try {
      await transporter.sendMail({
        from,
        to: process.env.SMTP_SEND_TO as string,
        subject: `New Order - ${orderNumber} (Natural Highs Clone Vault)`,
        replyTo: email,
        html: orderEmailTemplate({ ...templateData, recipientType: "staff" }),
      });
    } catch (error) {
      console.error("Error sending order email:", error);
      return { success: false, error: "Failed to send order email" };
    }

    try {
      await transporter.sendMail({
        from,
        to: email,
        subject: `Natural Highs Clone Vault order confirmation - ${orderNumber}`,
        replyTo: "sales@naturalhighs.co.za",
        html: orderEmailTemplate({
          ...templateData,
          recipientType: "customer",
        }),
      });
    } catch (error) {
      console.error("Error sending customer order email:", error);
      return { success: true, orderNumber, confirmationSent: false };
    }

    return { success: true, orderNumber, confirmationSent: true };
  } catch (error) {
    console.error("Order submission error:", error);
    return { success: false, error: "Failed to process your order" };
  }
}
