// Helpers, labels, and client-side validators matching backend `utils/requestValidation.js`.

export const REQUEST_STATUS_META = {
  PENDING: ['Pending review', 'bg-[#FFF4E0] text-[#9A5B00]'],
  APPROVED: ['Approved', 'bg-[#E8F3EA] text-[#2E6B3A]'],
  REJECTED: ['Rejected', 'bg-[#FDF3F1] text-[#9B2C22]'],
  CANCELLED: ['Cancelled', 'bg-[#F3EEEA] text-[#7A6E66]'],
}

export const KIND_LABEL = {
  SELL: 'Artwork sale',
  SECOND_HAND: 'Pre-loved sale',
  BOOK_ARTIST: 'Artist booking',
  COLLABORATION: 'Collaboration',
  OTHER: 'General request',
}

export const CONDITION_OPTIONS = {
  SELL: [
    { value: 'NEW', label: 'New' },
    { value: 'HANDMADE', label: 'Handmade' },
  ],
  SECOND_HAND: [
    { value: 'USED_GOOD', label: 'Used — Good' },
    { value: 'USED_FAIR', label: 'Used — Fair' },
    { value: 'RESTORED', label: 'Restored' },
  ],
}

export const CONDITION_LABEL = {
  NEW: 'New',
  HANDMADE: 'Handmade',
  USED_GOOD: 'Used — Good',
  USED_FAIR: 'Used — Fair',
  RESTORED: 'Restored',
}

export const ALLOWED_IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp']
export const MAX_IMAGES = 6
export const MAX_IMAGE_BYTES = 5 * 1024 * 1024

/** Current YYYY-MM-DD in India Standard Time (UTC+05:30). */
export function indiaTodayIso() {
  return new Date(Date.now() + 330 * 60000).toISOString().slice(0, 10)
}

/** Format an ISO timestamp in India time for readable display. */
export function formatIndiaDateTime(iso) {
  if (!iso) return '—'
  return new Date(iso).toLocaleString('en-IN', {
    timeZone: 'Asia/Kolkata',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  })
}

/** Normalize optional http(s) URL or validate format. */
function isValidHttpUrl(value) {
  try {
    const parsed = new URL(value)
    return parsed.protocol === 'http:' || parsed.protocol === 'https:'
  } catch {
    return false
  }
}

/**
 * Validate draft values for the selected RequestType before calling POST /api/requests.
 * Returns an object keyed by field name. Empty object = valid.
 */
export function validateRequestDraft(draft, kind) {
  const errors = {}
  const title = (draft.title || '').trim()
  const message = (draft.message || '').trim()

  if (title.length < 3 || title.length > 191) {
    errors.title = 'Enter a title between 3 and 191 characters.'
  }
  if (message.length < 10 || message.length > 5000) {
    errors.message = 'Enter details between 10 and 5000 characters.'
  }
  if (!draft.consent) {
    errors.consent = 'Please confirm that these details are accurate.'
  }

  const isSale = kind === 'SELL' || kind === 'SECOND_HAND'
  if (isSale) {
    if (!['painting', 'craft'].includes(draft.categoryKind)) {
      errors.categoryKind = 'Choose Painting or Craft.'
    }
    if (!draft.categoryId) {
      errors.categoryId = 'Select an active category.'
    }

    const priceText = String(draft.price || '').trim()
    const priceNumber = Number(priceText)
    if (!/^\d{1,6}(\.\d{1,2})?$/.test(priceText) || !Number.isFinite(priceNumber) || priceNumber < 0.01 || priceNumber > 999999.99) {
      errors.price = 'Enter a valid price between 0.01 and 999999.99 (max 2 decimals).'
    }

    const qty = Number(draft.quantity)
    if (!Number.isSafeInteger(qty) || qty < 1 || qty > 1000) {
      errors.quantity = 'Enter a whole quantity between 1 and 1000.'
    }

    const allowedConditions = (CONDITION_OPTIONS[kind] || []).map((opt) => opt.value)
    if (!allowedConditions.includes(draft.condition)) {
      errors.condition = 'Select a valid condition.'
    }
    if ((draft.material || '').trim().length < 1 || (draft.material || '').trim().length > 191) {
      errors.material = 'Enter the artwork material / medium (1–191 characters).'
    }
    if ((draft.size || '').trim().length < 2 || (draft.size || '').trim().length > 191) {
      errors.size = 'Enter dimensions / size (at least 2 characters).'
    }
    const phoneDigits = (draft.contactPhone || '').replace(/[\s()-]/g, '')
    if (!/^\+?\d{10,15}$/.test(phoneDigits)) {
      errors.contactPhone = 'Enter a valid 10–15 digit contact phone number.'
    }
    if (!Array.isArray(draft.images) || draft.images.length < 1 || draft.images.length > MAX_IMAGES) {
      errors.images = 'Upload between 1 and 6 artwork images (JPG, PNG, or WebP).'
    }
    if (kind === 'SECOND_HAND') {
      const note = (draft.ownershipNote || '').trim()
      if (note.length < 10 || note.length > 2000) {
        errors.ownershipNote = 'Provide ownership history (10–2000 characters).'
      }
    }
  } else {
    if (['painting', 'craft'].includes(draft.categoryKind) && draft.categoryId === '__invalid__') {
      errors.categoryId = 'Choose a valid category.'
    }

    if (kind === 'BOOK_ARTIST') {
      if (!draft.artistId) {
        errors.artistId = 'Choose an available artist to book.'
      }
      const dateText = (draft.scheduledDate || '').trim()
      if (!/^\d{4}-\d{2}-\d{2}$/.test(dateText)) {
        errors.scheduledDate = 'Choose a valid booking date.'
      } else if (dateText < indiaTodayIso()) {
        errors.scheduledDate = 'Booking date must be today or later (India time).'
      }
      const location = (draft.location || '').trim()
      if (location.length < 2 || location.length > 500) {
        errors.location = 'Enter the location or city (2–500 characters).'
      }
      const duration = (draft.duration || '').trim()
      if (duration.length < 2 || duration.length > 191) {
        errors.duration = 'Enter the duration (2–191 characters, e.g. 2 hours).'
      }
      const budgetText = String(draft.price || '').trim()
      if (budgetText) {
        const budgetNum = Number(budgetText)
        if (!/^\d{1,6}(\.\d{1,2})?$/.test(budgetText) || !Number.isFinite(budgetNum) || budgetNum <= 0 || budgetNum > 999999.99) {
          errors.price = 'Enter a valid fee between 1 and 999999.99.'
        }
      }
    } else if (kind === 'COLLABORATION') {
      const brandName = (draft.brandName || '').trim()
      if (brandName.length < 2 || brandName.length > 191) {
        errors.brandName = 'Enter a brand or organisation name (2–191 characters).'
      }
      const proposal = (draft.proposal || '').trim()
      if (proposal.length < 10 || proposal.length > 5000) {
        errors.proposal = 'Describe your collaboration proposal (10–5000 characters).'
      }
      const website = (draft.website || '').trim()
      if (website) {
        if (website.length > 1000 || !isValidHttpUrl(website)) {
          errors.website = 'Enter a complete http:// or https:// website URL.'
        }
      }
      const budgetText = String(draft.price || '').trim()
      if (budgetText) {
        const budgetNum = Number(budgetText)
        if (!/^\d{1,6}(\.\d{1,2})?$/.test(budgetText) || !Number.isFinite(budgetNum) || budgetNum <= 0 || budgetNum > 999999.99) {
          errors.price = 'Enter a valid budget between 1 and 999999.99.'
        }
      }
    }
  }

  return errors
}

/**
 * Build the exact JSON body expected by `POST /api/requests` for the chosen type & kind.
 */
export function buildRequestPayload(type, draft) {
  const kind = type.kind
  const categoryKind = ['SELL', 'SECOND_HAND'].includes(kind)
    ? draft.categoryKind
    : kind === 'COLLABORATION'
      ? 'other'
      : draft.categoryKind || 'other'

  const payload = {
    typeId: Number(type.id),
    title: draft.title.trim(),
    message: draft.message.trim(),
    consent: true,
    categoryKind,
  }

  if (['SELL', 'SECOND_HAND', 'OTHER'].includes(kind) && categoryKind !== 'other' && draft.categoryId) {
    payload.categoryId = Number(draft.categoryId)
  }

  if (kind === 'SELL' || kind === 'SECOND_HAND') {
    payload.price = String(draft.price).trim()
    payload.quantity = Number(draft.quantity || 1)
    payload.condition = draft.condition
    if (draft.material.trim()) payload.material = draft.material.trim()
    if (draft.size.trim()) payload.size = draft.size.trim()
    if ((draft.contactPhone || '').trim()) payload.contactPhone = draft.contactPhone.trim()
    payload.images = draft.images
    if (kind === 'SECOND_HAND') {
      payload.ownershipNote = draft.ownershipNote.trim()
    }
  } else if (kind === 'BOOK_ARTIST') {
    payload.artistId = Number(draft.artistId)
    payload.scheduledDate = draft.scheduledDate
    payload.location = draft.location.trim()
    payload.duration = draft.duration.trim()
    if (String(draft.price || '').trim()) payload.price = String(draft.price).trim()
  } else if (kind === 'COLLABORATION') {
    payload.brandName = draft.brandName.trim()
    payload.proposal = draft.proposal.trim()
    if (draft.website.trim()) payload.website = draft.website.trim()
    if (draft.artistId) payload.artistId = Number(draft.artistId)
    if (String(draft.price || '').trim()) payload.price = String(draft.price).trim()
  }

  return payload
}

const PAINTING_ARTIST_RE =
  /paint|painter|canvas|mural|madhubani|mithila|sketch|draw|oil|acrylic|watercol|miniature|tanjore|warli|pattachitra|kalighat|portrait|fine\s*art/i
const CRAFT_ARTIST_RE =
  /craft|potter|pottery|clay|terracotta|ceramic|wood|carv|bamboo|cane|textile|weav|handloom|embroider|metal|brass|sculpt|artisan|jewel|basket|papier/i

/** Check whether an artist profile belongs to the selected category group for booking. */
export function matchesArtistCategoryGroup(artist, categoryKind) {
  if (!artist) return false
  if (!categoryKind || categoryKind === 'other') return true
  const raw = `${artist.work_type || ''} ${artist.artForm || ''}`.trim()
  if (!raw) return false
  if (categoryKind === 'painting') {
    return PAINTING_ARTIST_RE.test(raw) || /\bart\b/i.test(raw)
  }
  if (categoryKind === 'craft') {
    return CRAFT_ARTIST_RE.test(raw)
  }
  return true
}

/** Produce readable key/value pairs for request detail view. */
export function formatPayloadDetails(row) {
  if (!row) return []
  const p = row.payload || {}
  const entries = []
  if (p.categoryName) entries.push(['Category', p.categoryName])
  else if (
    row.categoryKind &&
    !(row.typeSnapshot?.kind === 'COLLABORATION' && row.categoryKind === 'other')
  ) {
    entries.push(['Category group', row.categoryKind])
  }
  if (p.artistName) entries.push(['Artist', p.artistName])
  if (p.price !== undefined) entries.push(['Proposed price', `₹${Number(p.price).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`])
  if (p.quantity !== undefined) entries.push(['Quantity', String(p.quantity)])
  if (p.condition) entries.push(['Condition', CONDITION_LABEL[p.condition] || p.condition])
  if (p.material) entries.push(['Material', p.material])
  if (p.size) entries.push(['Dimensions / size', p.size])
  if (p.contactPhone) entries.push(['Contact number', p.contactPhone])
  if (p.ownershipNote) entries.push(['Ownership note', p.ownershipNote])
  if (p.scheduledDate) entries.push(['Scheduled date', p.scheduledDate])
  if (p.location) entries.push(['Location', p.location])
  if (p.duration) entries.push(['Duration', p.duration])
  if (p.brandName) entries.push(['Brand / organisation', p.brandName])
  if (p.proposal) entries.push(['Proposal', p.proposal])
  if (p.website) entries.push(['Website', p.website])
  return entries
}
