/**
 * Helper utility to build clean, cross-platform WhatsApp URLs and pre-formatted messages.
 */

export function buildWhatsAppUrl({
  phone = process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || "+919876543210",
  title = "Property",
  location = "",
  price = 0,
  propertyId = "",
  customMessage = ""
}: {
  phone?: string
  title?: string
  location?: string
  price?: number
  propertyId?: string
  customMessage?: string
}) {
  const fallback = (process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || "919876543210").replace(/[^0-9]/g, "")
  const cleanPhone = phone.replace(/[^0-9]/g, "") || fallback
  
  let text = ""
  
  if (customMessage) {
    text = customMessage
  } else {
    const pageUrl = typeof window !== "undefined" ? window.location.href : ""
    const lines = [
      "✨ *BHARAT BHOOMI PROPERTY INQUIRY* ✨",
      "",
      `🏠 *Property:* ${title}`,
      location ? `📍 *Location:* ${location}` : null,
      price > 0 ? `💰 *Asking Price:* ₹${price.toLocaleString("en-IN")}` : null,
      propertyId ? `📌 *Property ID:* ${propertyId}` : null,
      pageUrl ? `\n🔗 *View Property:* ${pageUrl}` : null,
      "",
      "💬 *Message:* Hello! I am interested in this verified property. Please share complete details, safety report, and arrange a visit for me."
    ].filter((line) => line !== null)

    text = lines.join("\n")
  }

  // Use official API URL for reliable desktop web & mobile app handling
  return `https://api.whatsapp.com/send?phone=${cleanPhone}&text=${encodeURIComponent(text)}`
}
