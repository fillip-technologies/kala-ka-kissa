import { CONTACT } from '../constants/contact'

/** Floating bottom-right WhatsApp quick-contact icon button. */
export default function WhatsAppButton() {
  const digits = String(CONTACT.whatsappNumber || CONTACT.phoneHref || CONTACT.phone || '').replace(/\D/g, '')
  if (!digits) return null

  const href = `https://wa.me/${digits}`
  const displayNumber = CONTACT.phone || `+${digits}`

  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={`Chat with Kala Ka Kissa on WhatsApp (${displayNumber})`}
      title={`WhatsApp (${displayNumber})`}
      className="group fixed z-40 bottom-4 right-4 sm:bottom-6 sm:right-6 grid place-items-center w-12 h-12 sm:w-14 sm:h-14 rounded-full bg-[#25D366] text-white shadow-[0_14px_30px_-10px_rgba(37,211,102,0.8)] hover:bg-[#20BD5A] hover:-translate-y-0.5 hover:scale-105 transition-all duration-300"
    >
      <svg width="26" height="26" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
        <path d="M12.031 2c-5.516 0-9.969 4.453-9.969 9.969 0 1.766.469 3.484 1.344 5l-1.406 5.156 5.281-1.375c1.469.797 3.109 1.219 4.75 1.219 5.516 0 9.969-4.453 9.969-9.969S17.547 2 12.031 2Zm5.813 14.125c-.25.703-1.438 1.344-2 1.422-.516.078-1.172.109-1.891-.125-.438-.141-1-.328-1.719-.641-3.016-1.297-4.984-4.328-5.141-4.531-.141-.203-1.219-1.625-1.219-3.109 0-1.484.766-2.203 1.047-2.516.266-.297.594-.375.797-.375h.563c.188 0 .438-.078.688.516.25.609.859 2.094.938 2.25.078.156.125.344.031.547-.109.203-.156.328-.313.5-.156.172-.328.391-.469.531-.156.156-.328.328-.141.641.188.313.844 1.391 1.813 2.25 1.25 1.109 2.297 1.453 2.609 1.609.313.156.5.125.688-.078.188-.219.797-.938 1.016-1.25.219-.313.438-.266.734-.156.297.109 1.891.891 2.219 1.047.328.156.547.234.625.375.078.141.078.797-.172 1.5Z" />
      </svg>
    </a>
  )
}
