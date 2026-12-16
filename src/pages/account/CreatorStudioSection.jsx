import { useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { listCreatorSubmissions, submitCreatorContent, uploadCreatorImage } from '../../api/creator'
import { Alert, btnGhost, btnPrimary } from '../shop/shopShared'
import SellingPricePreview from '../../components/common/SellingPricePreview'
import { formatIndiaDateTime } from './requestHelpers'

const STUDIO_TYPES = [
  {
    key: 'artist_profile',
    label: 'Artist Profile',
    tag: 'ARTISTS DIRECTORY',
    desc: 'Create an artist bio, regional background, and showcase images for Superadmin review.',
  },
  {
    key: 'artist_story',
    label: 'Stories of Artists',
    tag: 'EDITORIAL STORY',
    desc: 'Publish an interview, journey, or studio process story linked to a published artist.',
  },
  {
    key: 'podcast',
    label: 'Street Podcasts',
    tag: 'PODCAST EPISODE',
    desc: 'Submit a new Street Podcast episode with guest profile, duration, and thumbnail.',
  },
  {
    key: 'event',
    label: 'Exhibitions & Events',
    tag: 'ORGANISE EVENT',
    desc: 'Organise an exhibition, workshop, or cultural event with optional online ticket booking.',
  },
]

const STATUS_STYLE = {
  PENDING: 'bg-[#FFF5DE] text-[#9A630A]',
  APPROVED: 'bg-[#E8F3EA] text-[#2E6B3A]',
  REJECTED: 'bg-[#FDECEA] text-[#B4362F]',
}

const TYPE_LABEL = {
  artist_profile: 'Artist Profile',
  artist_story: 'Stories of Artists',
  podcast: 'Street Podcast',
  event: 'Exhibition & Event',
}

const fieldCls =
  'w-full rounded-xl border border-[#DED4C5] bg-white px-3.5 py-2.5 text-[14px] text-[#1C1613] focus:outline-none focus:border-[#904528]'
const labelCls = 'block text-[12px] font-semibold uppercase tracking-wide text-[#6B615B] mb-1.5'

const toSlug = (text = '') =>
  String(text)
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')

function ImageUploadField({ label, value, onChange, onError, required = true }) {
  const [busy, setBusy] = useState(false)

  async function handleFile(e) {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file) return
    setBusy(true)
    onError('')
    try {
      const path = await uploadCreatorImage(file)
      if (!path) throw new Error('Image upload did not return a file path')
      onChange(path)
    } catch (err) {
      onError(err.message || 'Image upload failed')
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="rounded-xl border border-[#EDE6DA] bg-[#FAF6F0]/60 p-3">
      <div className="flex items-center justify-between gap-2 mb-2">
        <span className="text-[12px] font-semibold uppercase tracking-wide text-[#6B615B]">
          {label} {required && '*'}
        </span>
        {value && (
          <span className="text-[11px] font-semibold text-[#2E6B3A]">Uploaded ✓</span>
        )}
      </div>
      <div className="flex items-center gap-3">
        {value ? (
          <img
            src={value}
            alt={label}
            className="w-12 h-12 rounded-lg object-cover border border-[#DED4C5] shrink-0 bg-white"
          />
        ) : (
          <div className="w-12 h-12 rounded-lg border border-dashed border-[#D3C6B4] bg-white grid place-items-center text-[11px] text-[#8C7F76] shrink-0">
            Img
          </div>
        )}
        <label className="cursor-pointer inline-flex items-center px-3 py-1.5 rounded-lg border border-[#DED4C5] bg-white text-[12.5px] font-semibold text-[#221C19] hover:border-[#904528]">
          {busy ? 'Uploading…' : value ? 'Replace image' : 'Choose image'}
          <input
            type="file"
            accept="image/png,image/jpeg,image/webp"
            disabled={busy}
            onChange={handleFile}
            className="hidden"
          />
        </label>
      </div>
    </div>
  )
}

export default function CreatorStudioSection({ userRole, onUnauthorized }) {
  const [selectedKind, setSelectedKind] = useState(
    userRole === 'organiser' ? 'event' : 'artist_profile'
  )
  const [submissions, setSubmissions] = useState([])
  const [artistOptions, setArtistOptions] = useState([])
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState('')
  const [statusFilter, setStatusFilter] = useState('')

  const [submitBusy, setSubmitBusy] = useState(false)
  const [formError, setFormError] = useState('')
  const [formSuccess, setFormSuccess] = useState('')

  const [profileForm, setProfileForm] = useState({
    artist_name: '',
    state_name: '',
    district_name: '',
    artist_quotes: '',
    artist_sub_quotes: '',
    work_experience: '',
    work_country: 'India',
    work_type: '',
    artForm: '',
    region: '',
    works: '1',
    years: '1',
    commissions: true,
    bio: '',
    achievementsText: '',
    instagram: '',
    website: '',
    youtube: '',
    portrait: '',
    cover: '',
  })

  const [storyForm, setStoryForm] = useState({
    artist_id: '',
    story_title: '',
    kind: 'Journey',
    art_form: '',
    from_date: new Date().toISOString().slice(0, 10),
    published_name: '',
    film_name: '',
    hasVideo: false,
    readTime: '5 min read',
    youtubeId: '',
    excerpt: '',
    story: '',
    image_one: '',
    image_two: '',
    image_three: '',
    image_four: '',
  })

  const [podcastForm, setPodcastForm] = useState({
    title: '',
    slug: '',
    number: '1',
    category: 'interview',
    description: '',
    guestName: '',
    guestDiscipline: '',
    duration: '25 min',
    publishedAt: new Date().toISOString().slice(0, 10),
    youtubeId: '',
    thumbnail: '',
  })

  const [eventForm, setEventForm] = useState({
    title: '',
    slug: '',
    type: 'exhibition',
    description: '',
    startDate: new Date().toISOString().slice(0, 10),
    endDate: '',
    time: '11:00 AM – 7:00 PM',
    venue: '',
    city: '',
    price: 'Free entry',
    status: 'Upcoming',
    cta: 'register',
    registerUrl: '',
    cover: '',
    bookingEnabled: false,
    ticketPrice: '0',
    stock: '50',
  })

  const loadData = useCallback(async () => {
    setLoading(true)
    setLoadError('')
    try {
      const res = await listCreatorSubmissions()
      setSubmissions(Array.isArray(res.rows) ? res.rows : [])
      setArtistOptions(Array.isArray(res.artistOptions) ? res.artistOptions : [])
    } catch (err) {
      if (err.status === 401) {
        onUnauthorized?.()
        return
      }
      setLoadError(err.message || 'Could not load Creator Studio data.')
    } finally {
      setLoading(false)
    }
  }, [onUnauthorized])

  useEffect(() => {
    loadData()
  }, [loadData])

  async function handleSubmit(e) {
    e.preventDefault()
    setFormError('')
    setFormSuccess('')
    setSubmitBusy(true)
    try {
      let payload
      if (selectedKind === 'artist_profile') {
        payload = {
          artist_name: profileForm.artist_name,
          state_name: profileForm.state_name,
          district_name: profileForm.district_name,
          artist_quotes: profileForm.artist_quotes,
          artist_sub_quotes: profileForm.artist_sub_quotes,
          work_experience: profileForm.work_experience,
          work_country: profileForm.work_country,
          work_type: profileForm.work_type,
          artForm: profileForm.artForm,
          region: profileForm.region,
          works: Number(profileForm.works || 0),
          years: Number(profileForm.years || 0),
          commissions: Boolean(profileForm.commissions),
          bio: profileForm.bio,
          achievements: profileForm.achievementsText
            .split('\n')
            .map((s) => s.trim())
            .filter(Boolean),
          socials: {
            instagram: profileForm.instagram,
            website: profileForm.website,
            youtube: profileForm.youtube,
          },
          portrait: profileForm.portrait,
          cover: profileForm.cover,
        }
      } else if (selectedKind === 'artist_story') {
        payload = {
          ...storyForm,
          artist_id: Number(storyForm.artist_id),
        }
      } else if (selectedKind === 'podcast') {
        payload = {
          ...podcastForm,
          number: Number(podcastForm.number),
        }
      } else {
        payload = {
          ...eventForm,
          bookingEnabled: Boolean(eventForm.bookingEnabled),
          ticketPrice: eventForm.bookingEnabled ? eventForm.ticketPrice || '0' : '0',
          stock: eventForm.bookingEnabled ? Number(eventForm.stock || 0) : 0,
        }
      }

      const res = await submitCreatorContent(selectedKind, payload)
      setFormSuccess(res.message || 'Submitted for admin approval.')
      if (selectedKind === 'podcast') {
        setPodcastForm((prev) => ({ ...prev, title: '', slug: '', description: '', youtubeId: '', thumbnail: '' }))
      } else if (selectedKind === 'event') {
        setEventForm((prev) => ({ ...prev, title: '', slug: '', description: '', venue: '', cover: '' }))
      } else if (selectedKind === 'artist_story') {
        setStoryForm((prev) => ({
          ...prev,
          story_title: '',
          excerpt: '',
          story: '',
          image_one: '',
          image_two: '',
          image_three: '',
          image_four: '',
        }))
      } else {
        setProfileForm((prev) => ({ ...prev, artist_name: '', bio: '', portrait: '', cover: '' }))
      }
      await loadData()
    } catch (err) {
      if (err.status === 401) {
        onUnauthorized?.()
        return
      }
      setFormError(err.message || 'Could not submit content. Please check required fields.')
    } finally {
      setSubmitBusy(false)
    }
  }

  const visibleSubmissions = statusFilter
    ? submissions.filter((row) => row.status === statusFilter)
    : submissions

  return (
    <div className="space-y-8">
      <div className="rounded-2xl border border-[#E8DDCF] bg-white p-6 sm:p-7">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <span className="inline-flex px-2.5 py-0.5 rounded-full bg-[#904528]/10 text-[#904528] text-[11px] font-semibold uppercase tracking-wider">
              {userRole === 'organiser' ? 'Approved Organiser Access' : 'Approved Artist Access'}
            </span>
            <h2 className="mt-2 font-master-body font-bold text-xl text-[#1C1613]">
              Creator &amp; Organiser Publishing Studio
            </h2>
            <p className="mt-1 text-[14px] text-[#6B615B]">
              Create Artist Profiles, Stories of Artists, Street Podcasts, or Exhibitions &amp; Events.
              Every submission requires Superadmin review and approval before going live on the website.
            </p>
          </div>
        </div>

        {/* Module Selector */}
        <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {STUDIO_TYPES.map((item) => {
            const active = selectedKind === item.key
            return (
              <button
                key={item.key}
                type="button"
                onClick={() => {
                  setSelectedKind(item.key)
                  setFormError('')
                  setFormSuccess('')
                }}
                className={`text-left rounded-2xl border p-4 transition-all cursor-pointer ${
                  active
                    ? 'border-[#904528] bg-[#FAF6F0] ring-1 ring-[#904528]/40'
                    : 'border-[#E8DDCF] bg-white hover:border-[#904528]/50'
                }`}
              >
                <p className="text-[10.5px] font-bold tracking-wider text-[#904528]">{item.tag}</p>
                <p className="mt-1 font-master-body font-bold text-[14.5px] text-[#1C1613]">{item.label}</p>
                <p className="mt-1 text-[12px] text-[#6B615B] leading-snug">{item.desc}</p>
              </button>
            )
          })}
        </div>

        {formError && (
          <div className="mt-5">
            <Alert>{formError}</Alert>
          </div>
        )}
        {formSuccess && (
          <div className="mt-5">
            <Alert tone="ok">{formSuccess}</Alert>
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-6 space-y-5 border-t border-[#EDE6DA] pt-6">
          {selectedKind === 'artist_profile' && (
            <div className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className={labelCls}>Artist Name *</label>
                  <input
                    required
                    value={profileForm.artist_name}
                    onChange={(e) => setProfileForm((p) => ({ ...p, artist_name: e.target.value }))}
                    placeholder="e.g. Aarav Mehta"
                    className={fieldCls}
                  />
                </div>
                <div>
                  <label className={labelCls}>Discipline / Work Type *</label>
                  <input
                    required
                    value={profileForm.work_type}
                    onChange={(e) => setProfileForm((p) => ({ ...p, work_type: e.target.value }))}
                    placeholder="e.g. Contemporary Painter"
                    className={fieldCls}
                  />
                </div>
                <div>
                  <label className={labelCls}>Art Form *</label>
                  <input
                    required
                    value={profileForm.artForm}
                    onChange={(e) => setProfileForm((p) => ({ ...p, artForm: e.target.value }))}
                    placeholder="e.g. Madhubani, Acrylic on Canvas"
                    className={fieldCls}
                  />
                </div>
                <div>
                  <label className={labelCls}>State *</label>
                  <input
                    required
                    value={profileForm.state_name}
                    onChange={(e) => setProfileForm((p) => ({ ...p, state_name: e.target.value }))}
                    placeholder="e.g. Rajasthan"
                    className={fieldCls}
                  />
                </div>
                <div>
                  <label className={labelCls}>District / City *</label>
                  <input
                    required
                    value={profileForm.district_name}
                    onChange={(e) => setProfileForm((p) => ({ ...p, district_name: e.target.value }))}
                    placeholder="e.g. Jaipur"
                    className={fieldCls}
                  />
                </div>
                <div>
                  <label className={labelCls}>Region *</label>
                  <input
                    required
                    value={profileForm.region}
                    onChange={(e) => setProfileForm((p) => ({ ...p, region: e.target.value }))}
                    placeholder="e.g. North India"
                    className={fieldCls}
                  />
                </div>
                <div>
                  <label className={labelCls}>Country *</label>
                  <input
                    required
                    value={profileForm.work_country}
                    onChange={(e) => setProfileForm((p) => ({ ...p, work_country: e.target.value }))}
                    className={fieldCls}
                  />
                </div>
                <div>
                  <label className={labelCls}>Experience Summary *</label>
                  <input
                    required
                    value={profileForm.work_experience}
                    onChange={(e) => setProfileForm((p) => ({ ...p, work_experience: e.target.value }))}
                    placeholder="e.g. 12 years independent studio practice"
                    className={fieldCls}
                  />
                </div>
                <div>
                  <label className={labelCls}>Number of Works *</label>
                  <input
                    type="number"
                    min="0"
                    required
                    value={profileForm.works}
                    onChange={(e) => setProfileForm((p) => ({ ...p, works: e.target.value }))}
                    className={fieldCls}
                  />
                </div>
                <div>
                  <label className={labelCls}>Years of Practice *</label>
                  <input
                    type="number"
                    min="0"
                    required
                    value={profileForm.years}
                    onChange={(e) => setProfileForm((p) => ({ ...p, years: e.target.value }))}
                    className={fieldCls}
                  />
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className={labelCls}>Featured Quote *</label>
                  <input
                    required
                    value={profileForm.artist_quotes}
                    onChange={(e) => setProfileForm((p) => ({ ...p, artist_quotes: e.target.value }))}
                    placeholder="Quote shown on artist highlight card"
                    className={fieldCls}
                  />
                </div>
                <div>
                  <label className={labelCls}>Short Introduction *</label>
                  <input
                    required
                    value={profileForm.artist_sub_quotes}
                    onChange={(e) => setProfileForm((p) => ({ ...p, artist_sub_quotes: e.target.value }))}
                    placeholder="One-line intro subtitle"
                    className={fieldCls}
                  />
                </div>
              </div>

              <div>
                <label className={labelCls}>Biography *</label>
                <textarea
                  rows="4"
                  required
                  value={profileForm.bio}
                  onChange={(e) => setProfileForm((p) => ({ ...p, bio: e.target.value }))}
                  placeholder="Share artist background, craft heritage, and exhibitions..."
                  className={fieldCls}
                />
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className={labelCls}>Achievements (one per line)</label>
                  <textarea
                    rows="3"
                    value={profileForm.achievementsText}
                    onChange={(e) => setProfileForm((p) => ({ ...p, achievementsText: e.target.value }))}
                    placeholder="National Craft Award 2024&#10;Solo Exhibition Mumbai"
                    className={fieldCls}
                  />
                </div>
                <div className="space-y-2.5">
                  <label className={labelCls}>Social Links (optional)</label>
                  <input
                    value={profileForm.instagram}
                    onChange={(e) => setProfileForm((p) => ({ ...p, instagram: e.target.value }))}
                    placeholder="Instagram URL"
                    className={fieldCls}
                  />
                  <input
                    value={profileForm.website}
                    onChange={(e) => setProfileForm((p) => ({ ...p, website: e.target.value }))}
                    placeholder="Website URL"
                    className={fieldCls}
                  />
                  <label className="flex items-center gap-2 pt-1 text-[13.5px] font-medium text-[#221C19]">
                    <input
                      type="checkbox"
                      checked={profileForm.commissions}
                      onChange={(e) => setProfileForm((p) => ({ ...p, commissions: e.target.checked }))}
                    />
                    Open for commissions
                  </label>
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <ImageUploadField
                  label="Portrait Image"
                  value={profileForm.portrait}
                  onChange={(url) => setProfileForm((p) => ({ ...p, portrait: url }))}
                  onError={setFormError}
                />
                <ImageUploadField
                  label="Cover Image"
                  value={profileForm.cover}
                  onChange={(url) => setProfileForm((p) => ({ ...p, cover: url }))}
                  onError={setFormError}
                />
              </div>
            </div>
          )}

          {selectedKind === 'artist_story' && (
            <div className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className={labelCls}>Artist Profile *</label>
                  <select
                    required
                    value={storyForm.artist_id}
                    onChange={(e) => setStoryForm((p) => ({ ...p, artist_id: e.target.value }))}
                    className={fieldCls}
                  >
                    <option value="">Choose active artist…</option>
                    {artistOptions.map((artist) => (
                      <option key={artist.id} value={artist.id}>
                        {artist.artist_name}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className={labelCls}>Story Title *</label>
                  <input
                    required
                    value={storyForm.story_title}
                    onChange={(e) => setStoryForm((p) => ({ ...p, story_title: e.target.value }))}
                    placeholder="e.g. Krishna in new colours"
                    className={fieldCls}
                  />
                </div>
                <div>
                  <label className={labelCls}>Story Kind *</label>
                  <select
                    value={storyForm.kind}
                    onChange={(e) => setStoryForm((p) => ({ ...p, kind: e.target.value }))}
                    className={fieldCls}
                  >
                    <option value="Journey">Journey</option>
                    <option value="Process">Process</option>
                    <option value="Interview">Interview</option>
                    <option value="Struggle">Struggle</option>
                  </select>
                </div>
                <div>
                  <label className={labelCls}>Art Form *</label>
                  <input
                    required
                    value={storyForm.art_form}
                    onChange={(e) => setStoryForm((p) => ({ ...p, art_form: e.target.value }))}
                    placeholder="e.g. Terracotta Pottery"
                    className={fieldCls}
                  />
                </div>
                <div>
                  <label className={labelCls}>Published By *</label>
                  <input
                    required
                    value={storyForm.published_name}
                    onChange={(e) => setStoryForm((p) => ({ ...p, published_name: e.target.value }))}
                    placeholder="Author / Editorial Desk"
                    className={fieldCls}
                  />
                </div>
                <div>
                  <label className={labelCls}>Published Date *</label>
                  <input
                    type="date"
                    required
                    value={storyForm.from_date}
                    onChange={(e) => setStoryForm((p) => ({ ...p, from_date: e.target.value }))}
                    className={fieldCls}
                  />
                </div>
                <div>
                  <label className={labelCls}>Reading Time *</label>
                  <input
                    required
                    value={storyForm.readTime}
                    onChange={(e) => setStoryForm((p) => ({ ...p, readTime: e.target.value }))}
                    placeholder="e.g. 6 min read"
                    className={fieldCls}
                  />
                </div>
                <div>
                  <label className={labelCls}>YouTube Video ID (11 chars, optional)</label>
                  <input
                    value={storyForm.youtubeId}
                    onChange={(e) =>
                      setStoryForm((p) => ({
                        ...p,
                        youtubeId: e.target.value,
                        hasVideo: Boolean(e.target.value.trim()),
                      }))
                    }
                    placeholder="e.g. dQw4w9WgXcQ"
                    className={fieldCls}
                  />
                </div>
              </div>

              <div>
                <label className={labelCls}>Short Excerpt *</label>
                <textarea
                  rows="2"
                  required
                  value={storyForm.excerpt}
                  onChange={(e) => setStoryForm((p) => ({ ...p, excerpt: e.target.value }))}
                  className={fieldCls}
                />
              </div>

              <div>
                <label className={labelCls}>Full Story *</label>
                <textarea
                  rows="5"
                  required
                  value={storyForm.story}
                  onChange={(e) => setStoryForm((p) => ({ ...p, story: e.target.value }))}
                  className={fieldCls}
                />
              </div>

              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                <ImageUploadField
                  label="Cover Image"
                  value={storyForm.image_one}
                  onChange={(url) => setStoryForm((p) => ({ ...p, image_one: url }))}
                  onError={setFormError}
                />
                <ImageUploadField
                  label="Gallery 1"
                  value={storyForm.image_two}
                  onChange={(url) => setStoryForm((p) => ({ ...p, image_two: url }))}
                  onError={setFormError}
                />
                <ImageUploadField
                  label="Gallery 2"
                  value={storyForm.image_three}
                  onChange={(url) => setStoryForm((p) => ({ ...p, image_three: url }))}
                  onError={setFormError}
                />
                <ImageUploadField
                  label="Gallery 3"
                  value={storyForm.image_four}
                  onChange={(url) => setStoryForm((p) => ({ ...p, image_four: url }))}
                  onError={setFormError}
                />
              </div>
            </div>
          )}

          {selectedKind === 'podcast' && (
            <div className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className={labelCls}>Episode Title *</label>
                  <input
                    required
                    value={podcastForm.title}
                    onChange={(e) => {
                      const title = e.target.value
                      setPodcastForm((p) => ({
                        ...p,
                        title,
                        slug: p.slug || toSlug(title),
                      }))
                    }}
                    placeholder="e.g. Singing louder than the traffic"
                    className={fieldCls}
                  />
                </div>
                <div>
                  <label className={labelCls}>URL Slug *</label>
                  <input
                    required
                    value={podcastForm.slug}
                    onChange={(e) => setPodcastForm((p) => ({ ...p, slug: toSlug(e.target.value) }))}
                    placeholder="singing-louder-than-traffic"
                    className={fieldCls}
                  />
                </div>
                <div>
                  <label className={labelCls}>Episode Number *</label>
                  <input
                    type="number"
                    min="1"
                    required
                    value={podcastForm.number}
                    onChange={(e) => setPodcastForm((p) => ({ ...p, number: e.target.value }))}
                    className={fieldCls}
                  />
                </div>
                <div>
                  <label className={labelCls}>Category *</label>
                  <select
                    value={podcastForm.category}
                    onChange={(e) => setPodcastForm((p) => ({ ...p, category: e.target.value }))}
                    className={fieldCls}
                  >
                    <option value="interview">Artist Interviews</option>
                    <option value="street">Street Conversations</option>
                    <option value="studio">Studio Sessions</option>
                  </select>
                </div>
                <div>
                  <label className={labelCls}>Guest Name *</label>
                  <input
                    required
                    value={podcastForm.guestName}
                    onChange={(e) => setPodcastForm((p) => ({ ...p, guestName: e.target.value }))}
                    className={fieldCls}
                  />
                </div>
                <div>
                  <label className={labelCls}>Guest Discipline *</label>
                  <input
                    required
                    value={podcastForm.guestDiscipline}
                    onChange={(e) => setPodcastForm((p) => ({ ...p, guestDiscipline: e.target.value }))}
                    placeholder="e.g. Street Vocalist"
                    className={fieldCls}
                  />
                </div>
                <div>
                  <label className={labelCls}>Duration *</label>
                  <input
                    required
                    value={podcastForm.duration}
                    onChange={(e) => setPodcastForm((p) => ({ ...p, duration: e.target.value }))}
                    placeholder="e.g. 24 min"
                    className={fieldCls}
                  />
                </div>
                <div>
                  <label className={labelCls}>Published Date *</label>
                  <input
                    type="date"
                    required
                    value={podcastForm.publishedAt}
                    onChange={(e) => setPodcastForm((p) => ({ ...p, publishedAt: e.target.value }))}
                    className={fieldCls}
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className={labelCls}>YouTube Video ID (11 characters, optional)</label>
                  <input
                    value={podcastForm.youtubeId}
                    onChange={(e) => setPodcastForm((p) => ({ ...p, youtubeId: e.target.value }))}
                    placeholder="11-character YouTube ID"
                    className={fieldCls}
                  />
                </div>
              </div>

              <div>
                <label className={labelCls}>Episode Description *</label>
                <textarea
                  rows="3"
                  required
                  value={podcastForm.description}
                  onChange={(e) => setPodcastForm((p) => ({ ...p, description: e.target.value }))}
                  className={fieldCls}
                />
              </div>

              <ImageUploadField
                label="Episode Thumbnail"
                value={podcastForm.thumbnail}
                onChange={(url) => setPodcastForm((p) => ({ ...p, thumbnail: url }))}
                onError={setFormError}
              />
            </div>
          )}

          {selectedKind === 'event' && (
            <div className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className={labelCls}>Event Title *</label>
                  <input
                    required
                    value={eventForm.title}
                    onChange={(e) => {
                      const title = e.target.value
                      setEventForm((p) => ({
                        ...p,
                        title,
                        slug: p.slug || toSlug(title),
                      }))
                    }}
                    placeholder="e.g. Colours of Mithila"
                    className={fieldCls}
                  />
                </div>
                <div>
                  <label className={labelCls}>URL Slug *</label>
                  <input
                    required
                    value={eventForm.slug}
                    onChange={(e) => setEventForm((p) => ({ ...p, slug: toSlug(e.target.value) }))}
                    placeholder="colours-of-mithila"
                    className={fieldCls}
                  />
                </div>
                <div>
                  <label className={labelCls}>Event Type *</label>
                  <select
                    value={eventForm.type}
                    onChange={(e) => setEventForm((p) => ({ ...p, type: e.target.value }))}
                    className={fieldCls}
                  >
                    <option value="exhibition">Exhibition</option>
                    <option value="workshop">Workshop</option>
                    <option value="fair">Art Fair</option>
                    <option value="competition">Competition</option>
                    <option value="cultural">Cultural Gathering</option>
                  </select>
                </div>
                <div>
                  <label className={labelCls}>Time *</label>
                  <input
                    required
                    value={eventForm.time}
                    onChange={(e) => setEventForm((p) => ({ ...p, time: e.target.value }))}
                    placeholder="e.g. 11 AM – 7 PM"
                    className={fieldCls}
                  />
                </div>
                <div>
                  <label className={labelCls}>Start Date *</label>
                  <input
                    type="date"
                    required
                    value={eventForm.startDate}
                    onChange={(e) => setEventForm((p) => ({ ...p, startDate: e.target.value }))}
                    className={fieldCls}
                  />
                </div>
                <div>
                  <label className={labelCls}>End Date (optional)</label>
                  <input
                    type="date"
                    value={eventForm.endDate}
                    onChange={(e) => setEventForm((p) => ({ ...p, endDate: e.target.value }))}
                    className={fieldCls}
                  />
                </div>
                <div>
                  <label className={labelCls}>Venue *</label>
                  <input
                    required
                    value={eventForm.venue}
                    onChange={(e) => setEventForm((p) => ({ ...p, venue: e.target.value }))}
                    placeholder="e.g. Bikaner House"
                    className={fieldCls}
                  />
                </div>
                <div>
                  <label className={labelCls}>City *</label>
                  <input
                    required
                    value={eventForm.city}
                    onChange={(e) => setEventForm((p) => ({ ...p, city: e.target.value }))}
                    placeholder="e.g. New Delhi"
                    className={fieldCls}
                  />
                </div>
                <div>
                  <label className={labelCls}>Entry Label / Display Price *</label>
                  <input
                    required
                    value={eventForm.price}
                    onChange={(e) => setEventForm((p) => ({ ...p, price: e.target.value }))}
                    placeholder="e.g. Free entry or ₹500"
                    className={fieldCls}
                  />
                </div>
                <div>
                  <label className={labelCls}>Status Badge (optional)</label>
                  <input
                    value={eventForm.status}
                    onChange={(e) => setEventForm((p) => ({ ...p, status: e.target.value }))}
                    placeholder="e.g. Next Up, Happening Now"
                    className={fieldCls}
                  />
                </div>
              </div>

              <div>
                <label className={labelCls}>Description *</label>
                <textarea
                  rows="3"
                  required
                  value={eventForm.description}
                  onChange={(e) => setEventForm((p) => ({ ...p, description: e.target.value }))}
                  className={fieldCls}
                />
              </div>

              <div className="rounded-xl border border-[#EDE6DA] bg-[#FAF6F0]/70 p-4 space-y-3">
                <label className="flex items-center gap-2 text-[14px] font-semibold text-[#1C1613]">
                  <input
                    type="checkbox"
                    checked={eventForm.bookingEnabled}
                    onChange={(e) => setEventForm((p) => ({ ...p, bookingEnabled: e.target.checked }))}
                  />
                  Enable direct ticket booking &amp; payment on Kala Ka Kissa
                </label>
                {eventForm.bookingEnabled && (
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <label className={labelCls}>Ticket Price (INR, 0 for free pass)</label>
                      <input
                        type="number"
                        min="0"
                        step="0.01"
                        value={eventForm.ticketPrice}
                        onChange={(e) => setEventForm((p) => ({ ...p, ticketPrice: e.target.value }))}
                        className={fieldCls}
                      />
                    </div>
                    <div>
                      <label className={labelCls}>Available Seats *</label>
                      <input
                        type="number"
                        min="1"
                        required={eventForm.bookingEnabled}
                        value={eventForm.stock}
                        onChange={(e) => setEventForm((p) => ({ ...p, stock: e.target.value }))}
                        className={fieldCls}
                      />
                    </div>
                    {eventForm.type === 'workshop' && Number(eventForm.ticketPrice) > 0 && (
                      <div className="sm:col-span-2">
                        <SellingPricePreview price={eventForm.ticketPrice} category="paidWorkshop" />
                      </div>
                    )}
                  </div>
                )}
              </div>

              <ImageUploadField
                label="Event Cover Image"
                value={eventForm.cover}
                onChange={(url) => setEventForm((p) => ({ ...p, cover: url }))}
                onError={setFormError}
              />
            </div>
          )}

          <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
            <p className="text-[12.5px] text-[#8C7F76]">
              Submissions go straight to Superadmin for verification before public visibility.
            </p>
            <button type="submit" disabled={submitBusy} className={btnPrimary}>
              {submitBusy ? 'Submitting…' : 'Submit for admin approval'}
            </button>
          </div>
        </form>
      </div>

      {/* Submission History */}
      <div className="rounded-2xl border border-[#E8DDCF] bg-white p-6 sm:p-7 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="font-master-body font-bold text-lg text-[#1C1613]">My publishing submissions</h3>
            <p className="text-[13px] text-[#6B615B]">Track Superadmin review decisions and live links.</p>
          </div>
          <div className="flex flex-wrap gap-2">
            {[
              { value: '', label: 'All' },
              { value: 'PENDING', label: 'Pending' },
              { value: 'APPROVED', label: 'Approved' },
              { value: 'REJECTED', label: 'Rejected' },
            ].map((item) => (
              <button
                key={item.value}
                type="button"
                onClick={() => setStatusFilter(item.value)}
                className={`px-3 py-1.5 rounded-full text-[12px] font-semibold cursor-pointer ${
                  statusFilter === item.value
                    ? 'bg-[#221C19] text-white'
                    : 'bg-[#F5EFE6] text-[#5C534E] hover:bg-[#EDE3D4]'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>

        {loadError && <Alert>{loadError}</Alert>}
        {loading && !submissions.length && <p className="text-[14px] text-[#8C7F76]">Loading submissions…</p>}

        {!loading && !visibleSubmissions.length && (
          <div className="rounded-xl border border-dashed border-[#DED4C5] bg-[#FAF6F0]/60 p-6 text-center text-[14px] text-[#6B615B]">
            No publishing submissions in this view yet.
          </div>
        )}

        {visibleSubmissions.length > 0 && (
          <div className="divide-y divide-[#EDE6DA]">
            {visibleSubmissions.map((row) => (
              <div key={row.id} className="py-4 flex flex-wrap items-center justify-between gap-4">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="px-2 py-0.5 rounded bg-[#F5EFE6] font-mono text-[11px] font-semibold text-[#6B615B]">
                      {row.reference}
                    </span>
                    <span className="px-2.5 py-0.5 rounded-full bg-[#FAF0E8] text-[#904528] text-[11.5px] font-semibold">
                      {TYPE_LABEL[row.kind] || row.kind}
                    </span>
                    <span className={`px-2.5 py-0.5 rounded-full text-[11.5px] font-semibold ${STATUS_STYLE[row.status] || ''}`}>
                      {row.status}
                    </span>
                  </div>
                  <p className="mt-1.5 font-semibold text-[15px] text-[#1C1613]">{row.title}</p>
                  <p className="text-[12.5px] text-[#8C7F76]">Submitted {formatIndiaDateTime(row.createdAt)}</p>
                  {row.adminNote && (
                    <p className="mt-1.5 text-[13px] text-[#4E4641] bg-[#FAF6F0] px-3 py-1.5 rounded-lg inline-block">
                      Admin note: {row.adminNote}
                    </p>
                  )}
                </div>

                {row.status === 'APPROVED' && row.publicPath && (
                  <Link to={row.publicPath} className={`${btnGhost} text-[#904528]`}>
                    Visit live page →
                  </Link>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
