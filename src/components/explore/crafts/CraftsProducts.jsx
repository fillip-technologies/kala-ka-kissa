import { useSection } from '../../../context/usePublicData.js'
import { usePublicData } from '../../../context/usePublicData.js'
import { useMemo, useRef, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { useGSAP } from '@gsap/react'
import { gsap } from '../../../animations'
import { CRAFT_PRICE_RANGES, CRAFT_SORTS } from '../../../data/crafts'
import CraftCard from './CraftCard'

const ALL = 'all'


const SearchIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true">
    <circle cx="11" cy="11" r="7" />
    <path d="m20 20-3.5-3.5" />
  </svg>
)

function sortProducts(list, sort) {
  const out = [...list]
  if (sort === 'price-asc') out.sort((a, b) => a.price - b.price)
  else if (sort === 'price-desc') out.sort((a, b) => b.price - a.price)
  else if (sort === 'new') out.sort((a, b) => Number(b.isNew) - Number(a.isNew))
  // Sold-out pieces always go last
  return out.sort((a, b) => Number(a.stock <= 0) - Number(b.stock <= 0))
}

const pill = (active) =>
  `inline-flex items-center gap-1.5 h-10 px-4 rounded-full border text-[13.5px] font-medium whitespace-nowrap transition-colors cursor-pointer ${
    active ? 'bg-[#221C19] border-[#221C19] text-white' : 'bg-[#FFFDF9] border-[#E3D7C6] text-[#4F4640] hover:border-[#904528]/60'
  }`

/**
 * Shop Crafts page — product grid (#products).
 * Category pills (with counts; Art prints "Soon"), search, price chips, in-stock toggle, sort.
 * `?category=pottery` (hero tags) preselects a category; `?edit=festive` (Curated edits) filters to an edit.
 */
export default function CraftsProducts() {
  // Editable page content; markup, classes and animation stay below.
  const { copy: pageCopy } = useSection('page-crafts-crafts-products')


  // Live API records; the visual markup below is unchanged.
  const { CRAFT_CATEGORIES, CRAFT_COMING_SOON, CRAFT_EDITS, CRAFT_PRODUCTS } = usePublicData()
  const KEYS = useMemo(() => CRAFT_CATEGORIES.map((c) => c.key), [CRAFT_CATEGORIES])

  const sectionRef = useRef(null)
  const [searchParams] = useSearchParams()
  const rawCat = searchParams.get('category')
  const paramCat = KEYS.includes(rawCat) ? rawCat : ALL
  const paramEdit = CRAFT_EDITS.some((e) => e.key === searchParams.get('edit')) ? searchParams.get('edit') : null

  const [category, setCategory] = useState(paramCat)
  const [query, setQuery] = useState('')
  const [price, setPrice] = useState(null)
  const [inStock, setInStock] = useState(false)
  const [sort, setSort] = useState('featured')
  const [edit, setEdit] = useState(paramEdit)

  // A hero tag was clicked while already on the page → follow it
  const [syncedCat, setSyncedCat] = useState(paramCat)
  if (paramCat !== syncedCat) {
    setSyncedCat(paramCat)
    setCategory(paramCat)
  }
  // A curated edit was opened → filter to it
  const [syncedEdit, setSyncedEdit] = useState(paramEdit)
  if (paramEdit !== syncedEdit) {
    setSyncedEdit(paramEdit)
    setEdit(paramEdit)
  }
  const activeEdit = CRAFT_EDITS.find((e) => e.key === edit)

  const counts = useMemo(() => {
    const c = { [ALL]: CRAFT_PRODUCTS.length }
    KEYS.forEach((k) => (c[k] = CRAFT_PRODUCTS.filter((p) => p.category === k).length))
    return c
  }, [CRAFT_PRODUCTS, KEYS])

  const results = useMemo(() => {
    const q = query.trim().toLowerCase()
    const range = CRAFT_PRICE_RANGES.find((r) => r.key === price)
    const list = CRAFT_PRODUCTS.filter((p) => {
      if (activeEdit && !activeEdit.match(p)) return false
      if (category !== ALL && p.category !== category) return false
      if (range && !range.test(p.price)) return false
      if (inStock && p.stock <= 0) return false
      if (!q) return true
      return [p.title, p.maker.name, p.maker.location, p.material].some((f) => f.toLowerCase().includes(q))
    })
    return sortProducts(list, sort)
  }, [query, CRAFT_PRODUCTS, sort, price, activeEdit, category, inStock])

  const isFiltered = category !== ALL || query.trim() || price || inStock || activeEdit
  const clearAll = () => {
    setCategory(ALL)
    setQuery('')
    setPrice(null)
    setInStock(false)
    setEdit(null)
  }
  const catLabel = CRAFT_CATEGORIES.find((c) => c.key === category)?.label

  useGSAP(
    () => {
      const st = { trigger: sectionRef.current, start: 'top 75%' }
      gsap.from('.cp-line', { yPercent: 110, duration: 1.1, ease: 'power4.out', stagger: 0.12, scrollTrigger: st })
      gsap.from('.cp-fade', { y: 22, opacity: 0, duration: 0.8, stagger: 0.08, delay: 0.2, ease: 'power3.out', scrollTrigger: st })
    },
    { scope: sectionRef }
  )

  const resultKey = results.map((r) => r.id).join(',')
  useGSAP(
    () => {
      gsap.fromTo('.cp-card', { y: 30, opacity: 0 }, { y: 0, opacity: 1, duration: 0.7, ease: 'power3.out', stagger: 0.05, overwrite: true })
    },
    { scope: sectionRef, dependencies: [resultKey] }
  )

  return (
    <section ref={sectionRef} id="products" className="relative w-full font-master-body bg-[#FFFDF9] py-20 sm:py-28 scroll-mt-24">
      <div className="max-w-7xl mx-auto px-6 sm:px-10 lg:px-16">
        {/* ============ Header ============ */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-12 items-end">
          <div className="lg:col-span-7">
            <div className="cp-fade flex items-center gap-4 mb-6">
              <span className="w-10 sm:w-14 h-[1.5px] bg-[#904528]" />
              <span className="text-[11px] sm:text-xs font-semibold tracking-[0.32em] uppercase text-[#904528]">{pageCopy('text01', "All crafts")}<span className="ml-2 normal-case tracking-normal italic font-master-heading font-medium text-[#6B615B] text-sm">— {CRAFT_PRODUCTS.length}{pageCopy('text02', " pieces")}</span>
              </span>
            </div>
            <h2 className="font-master-heading font-normal text-[#1C1613] tracking-[-0.02em] leading-[0.98] text-[2.6rem] sm:text-6xl lg:text-[4.2rem]">
              <span className="block overflow-hidden pb-[0.08em]">
                <span className="cp-line block">{pageCopy('text03', "Something for")}</span>
              </span>
              <span className="block overflow-hidden pb-[0.08em] pl-[0.6em]">
                <span className="cp-line block">{pageCopy('text04', "every ")}<span className="italic font-medium text-[#904528]">{pageCopy('text05', "corner")}</span>
                  <span className="text-[#D48D3B]">.</span>
                </span>
              </span>
            </h2>
          </div>
          <p className="cp-fade lg:col-span-5 lg:pb-3 max-w-md text-[15px] leading-relaxed text-[#5C534D]">{pageCopy('text06', "Every piece is made by hand in small batches, so no two are exactly alike. Free shipping across India on orders above ₹999.")}</p>
        </div>

        {/* ============ Filters ============ */}
        <div className="cp-fade mt-12 space-y-4">
          {/* Categories */}
          <ul className="flex gap-2 overflow-x-auto -mx-6 px-6 sm:mx-0 sm:px-0 sm:flex-wrap [scrollbar-width:none] [&::-webkit-scrollbar]:hidden" aria-label="Craft categories">
            <li className="shrink-0">
              <button type="button" onClick={() => setCategory(ALL)} aria-pressed={category === ALL} className={pill(category === ALL)}>{pageCopy('text07', "All ")}<span className={`text-[11px] ${category === ALL ? 'text-white/60' : 'text-[#ADA29A]'}`}>{counts[ALL]}</span>
              </button>
            </li>
            {CRAFT_CATEGORIES.map((c) => (
              <li key={c.key} className="shrink-0">
                <button type="button" onClick={() => setCategory(c.key)} aria-pressed={category === c.key} className={pill(category === c.key)}>
                  {c.label} <span className={`text-[11px] ${category === c.key ? 'text-white/60' : 'text-[#ADA29A]'}`}>{counts[c.key]}</span>
                </button>
              </li>
            ))}
            {CRAFT_COMING_SOON.map((c) => (
              <li key={c.key} className="shrink-0">
                <span className="inline-flex items-center gap-2 h-10 px-4 rounded-full border border-dashed border-[#D9CFC1] text-[13.5px] text-[#ADA29A] whitespace-nowrap">
                  {c.label}
                  <span className="px-1.5 py-0.5 rounded-full bg-[#F3EEE6] text-[9.5px] font-bold tracking-[0.12em] uppercase text-[#904528]">{pageCopy('text08', "Soon")}</span>
                </span>
              </li>
            ))}
          </ul>

          {/* Search + price + stock + sort */}
          <div className="flex flex-col lg:flex-row lg:items-center gap-3 lg:gap-4 pt-4 border-t border-[#EDE6DA]">
            <label className="relative lg:w-64">
              <span className="sr-only">{pageCopy('text09', "Search crafts")}</span>
              <span className="absolute left-4 top-1/2 -translate-y-1/2 text-[#8C7F76]">
                <SearchIcon />
              </span>
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search crafts or makers"
                className="w-full h-10 pl-11 pr-4 rounded-full bg-[#F7F2EA] border border-transparent text-[14px] text-[#221C19] placeholder:text-[#ADA29A] outline-none focus:bg-white focus:border-[#904528]/40 focus:ring-4 focus:ring-[#904528]/10 transition"
              />
            </label>

            <div className="flex flex-wrap items-center gap-2">
              {CRAFT_PRICE_RANGES.map((r) => (
                <button
                  key={r.key}
                  type="button"
                  onClick={() => setPrice((p) => (p === r.key ? null : r.key))}
                  aria-pressed={price === r.key}
                  className={`h-9 px-3.5 rounded-full text-[12.5px] font-medium transition-colors cursor-pointer ${
                    price === r.key ? 'bg-[#904528] text-white' : 'bg-[#F7F2EA] text-[#4F4640] hover:bg-[#EFE6D9]'
                  }`}
                >
                  {r.label}
                </button>
              ))}
            </div>

            <div className="flex items-center justify-between lg:justify-end gap-5 lg:ml-auto">
              <label className="inline-flex items-center gap-2.5 cursor-pointer select-none text-[13px] text-[#4F4640]">
                <input type="checkbox" checked={inStock} onChange={(e) => setInStock(e.target.checked)} className="peer sr-only" />
                <span className="relative w-9 h-5 rounded-full bg-[#E3D9CB] transition-colors peer-checked:bg-[#904528] peer-focus-visible:ring-4 peer-focus-visible:ring-[#904528]/15 after:absolute after:top-0.5 after:left-0.5 after:w-4 after:h-4 after:rounded-full after:bg-white after:shadow after:transition-transform peer-checked:after:translate-x-4" />{pageCopy('text10', "In stock only")}</label>
              <label className="flex items-center gap-2 text-[13px] text-[#6B615B]">
                <span className="hidden sm:inline">{pageCopy('text11', "Sort")}</span>
                <select
                  value={sort}
                  onChange={(e) => setSort(e.target.value)}
                  className="h-9 pl-3 pr-8 rounded-full bg-[#F7F2EA] border border-transparent text-[13px] font-medium text-[#221C19] outline-none focus:border-[#904528]/40 cursor-pointer"
                >
                  {CRAFT_SORTS.map((s) => (
                    <option key={s.key} value={s.key}>
                      {s.label}
                    </option>
                  ))}
                </select>
              </label>
            </div>
          </div>
        </div>

        {/* Result line */}
        <div className="mt-6 flex items-center justify-between gap-3 text-[13px] text-[#6B615B]" aria-live="polite">
          <p className="flex flex-wrap items-center gap-x-1 gap-y-2">
            {activeEdit && (
              <button
                type="button"
                onClick={() => setEdit(null)}
                className="mr-2 inline-flex items-center gap-2 h-8 pl-3.5 pr-2.5 rounded-full bg-[#904528] text-white text-[12.5px] font-semibold cursor-pointer"
                aria-label={`Remove edit: ${activeEdit.title}`}
              >{pageCopy('text12', "Edit: ")}{activeEdit.title}
                <span aria-hidden="true" className="text-base leading-none">×</span>
              </button>
            )}{pageCopy('text13', "Showing ")}<span className="font-semibold text-[#221C19]">{results.length}</span>{pageCopy('text14', " of ")}{CRAFT_PRODUCTS.length}
            {catLabel && (
              <>
                {' '}{pageCopy('text15', "in ")}<span className="font-semibold text-[#904528]">{catLabel}</span>
              </>
            )}
          </p>
          {isFiltered && (
            <button type="button" onClick={clearAll} className="font-semibold text-[#904528] underline underline-offset-4 cursor-pointer">{pageCopy('text16', "Clear filters")}</button>
          )}
        </div>

        {/* ============ Grid ============ */}
        {results.length ? (
          <ul className="mt-8 grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-x-5 sm:gap-x-6 gap-y-10">
            {results.map((p) => (
              <li key={p.id}>
                <CraftCard product={p} />
              </li>
            ))}
          </ul>
        ) : (
          <div className="py-20 text-center">
            <h3 className="font-master-heading text-3xl text-[#1C1613]">{pageCopy('text17', "Nothing here yet")}<span className="text-[#D48D3B]">.</span>
            </h3>
            <p className="mt-2 text-[14px] text-[#6B615B]">{pageCopy('text18', "Try another category or price — new pieces arrive every week.")}</p>
            <button
              type="button"
              onClick={clearAll}
              className="mt-6 inline-flex items-center h-11 px-6 rounded-full bg-[#221C19] text-white text-[13px] font-semibold hover:bg-[#904528] transition-colors cursor-pointer"
            >{pageCopy('text19', "Clear filters")}</button>
          </div>
        )}
      </div>
    </section>
  )
}
