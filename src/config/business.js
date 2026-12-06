export const BUSINESS_WHATSAPP_NUMBER = "5492215113411";

export const buildWhatsAppUrl = (message = "") => {
  const baseUrl = `https://wa.me/${BUSINESS_WHATSAPP_NUMBER}`;
  return message ? `${baseUrl}?text=${encodeURIComponent(message)}` : baseUrl;
};
