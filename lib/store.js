// Datos de contacto de la tienda, en un solo lugar.
export const WHATSAPP_NUMBER = "528123408200";
export const WHATSAPP_LABEL = "+52 81 2340 8200";
export const WHATSAPP_URL = "https://wa.me/" + WHATSAPP_NUMBER;
export const whatsappText = (text) =>
  WHATSAPP_URL + "?text=" + encodeURIComponent(text);
