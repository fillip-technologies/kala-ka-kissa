import { ADMIN_ENDPOINTS, endpoint as endpointPath } from '../shared/apiEndpoints.js';
// ArtProductForm: create/edit inputs for this page are written directly below.
// Change a label/input here. Backend validation/save: controllers/artProductController.js.
import { PricingResult } from './CommercePricing.jsx';
import SellingPricePreview from '../../components/common/SellingPricePreview.jsx';
import { useState } from 'react';
import { Link, useNavigate, useOutletContext, useParams } from 'react-router-dom';
import { api } from '../api.js';
import { useData, Loading, Message } from '../components/Common.jsx';
import { KeyValueListField } from '../components/JsonFieldsEditor.jsx';

export default function ArtProductForm() {
  // 1. Read the record. No ID means the Create page.
  const { id } = useParams();
  const { account } = useOutletContext() || {};
  const isSuperadmin = account?.role === 'superadmin';
  const endpoint = (id ? endpointPath(ADMIN_ENDPOINTS.ART_PRODUCTS_BY_ID_EDIT, { id: id }) : ADMIN_ENDPOINTS.ART_PRODUCTS_CREATE);
  const { data, loading, error } = useData(endpoint);
  const navigate = useNavigate();
  const [saveError, setSaveError] = useState('');
  const [busy, setBusy] = useState(false);
  const [preview, setPreview] = useState(null);
  const [enteredPrice, setEnteredPrice] = useState(null);
  const [selectedCondition, setSelectedCondition] = useState(null);
  const [orientation, setOrientation] = useState(null);

  function detectOrientationFromFile(event) {
    const file = event.target.files?.[0];
    if (!file) return;
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      if (img.naturalWidth && img.naturalHeight) {
        setOrientation(img.naturalWidth > img.naturalHeight ? 'LANDSCAPE' : 'PORTRAIT');
      }
      URL.revokeObjectURL(url);
    };
    img.onerror = () => URL.revokeObjectURL(url);
    img.src = url;
  }
  async function previewPrice(event) {
    const form = event.currentTarget.form;
    const fd = new FormData(form);
    const cond = String(fd.get('condition') || '');
    const cat = ['USED_GOOD', 'USED_FAIR', 'RESTORED'].includes(cond)
      ? 'secondHandPainting'
      : 'originalPainting';
    try {
      setPreview(
        await api(ADMIN_ENDPOINTS.COMMERCE_PREVIEW, 'POST', {
          price: fd.get('price'),
          category: cat,
        }),
      );
    } catch (error) {
      setSaveError(error.message);
    }
  }

  // 2. Submit the named inputs and image files to the existing API.
  async function submit(event) {
    event.preventDefault();
    setBusy(true);
    setSaveError('');
    const form = new FormData(event.currentTarget);
    try {
      const result = await api(endpoint, 'POST', form);
      navigate('/art_products', { state: { message: result.message } });
    } catch (err) {
      setSaveError(err.message);
    } finally {
      setBusy(false);
    }
  }

  if (!data) return <Loading loading={loading} error={error} />;
  const row = data.row;
  const activeCondition =
    selectedCondition !== null
      ? selectedCondition
      : ['USED_GOOD', 'USED_FAIR', 'RESTORED'].includes(row?.additional_information?.condition)
        ? row.additional_information.condition
        : '';
  const commissionCategory = ['USED_GOOD', 'USED_FAIR', 'RESTORED'].includes(activeCondition)
    ? 'secondHandPainting'
    : 'originalPainting';

  // 3. This page's labels, inputs and dropdowns.
  return (
    <>
      <div className="d-flex justify-content-between align-items-center mb-3">
        <h1 className="admin-title mb-0">{data.title}</h1>
        <Link className="btn btn-outline-secondary" to="/art_products">
          Back to list
        </Link>
      </div>
      <Message error={saveError} />
      {data.artistSelection?.message && (
        <div className="alert alert-warning">
          {data.artistSelection.message}{' '}
          <Link to="/artist_profiles/create">Create profile</Link>
        </div>
      )}
      <div className="card">
        <div className="card-body">
          <form onSubmit={submit}>
            <div className="row g-3">
              <h2 className="form-part">The painting</h2>
              {/* Product name: name matches the backend/database field. */}
              <div className="col-md-6">
                <label htmlFor="product_name" className="form-label">
                  Product name *
                </label>
                <input
                  id="product_name"
                  name="product_name"
                  type="text"
                  className="form-control"
                  defaultValue={row?.product_name ?? ''}
                  required
                />
              </div>

              {/* Art category: name matches the backend/database field. */}
              <div className="col-md-6">
                <label htmlFor="art_category_id" className="form-label">
                  Art category *
                </label>
                <select
                  id="art_category_id"
                  name="art_category_id"
                  className="form-select"
                  defaultValue={row?.art_category_id ?? ''}
                  required
                >
                  <option value="">Select Art category</option>
                  {(data.options.artCategory || []).map((category) => (
                    <option key={category.id} value={category.id}>
                      {category.category_name}
                    </option>
                  ))}
                </select>
              </div>

              {/* Artist: name matches the backend/database field. */}
              <div className="col-md-6">
                <label htmlFor="artist_id" className="form-label">
                  Artist
                </label>
                {/* Backend selects the vendor's own artist. The hidden input submits its ID. */}
                {data.artistSelection?.locked ? (
                  <>
                    <select
                      id="artist_id"
                      className="form-select"
                      value={data.artistSelection.id || ''}
                      disabled
                    >
                      <option value={data.artistSelection.id || ''}>
                        {data.artistSelection.name || 'Create your artist profile first'}
                      </option>
                    </select>
                    <input
                      type="hidden"
                      name="artist_id"
                      value={data.artistSelection.id || ''}
                    />
                    <small className="text-secondary">
                      Your own artist profile is selected automatically.
                    </small>
                  </>
                ) : (
                  <select
                    id="artist_id"
                    name="artist_id"
                    className="form-select"
                    defaultValue={row?.artist_id ?? ''}
                  >
                    <option value="">Select Artist</option>
                    {(data.options.artist || []).map((artist) => (
                      <option
                        key={artist.id}
                        value={artist.id}
                        disabled={!artist.status && artist.id !== Number(row?.artist_id)}
                      >
                        {artist.artist_name}
                        {!artist.status ? ' (inactive)' : ''}
                      </option>
                    ))}
                  </select>
                )}
              </div>

              {/* Style / medium: name matches the backend/database field. */}
              <div className="col-md-6">
                <label htmlFor="style" className="form-label">
                  Style / medium *
                </label>
                <input
                  id="style"
                  name="style"
                  type="text"
                  className="form-control"
                  defaultValue={row?.style ?? ''}
                  required
                />
              </div>

              {/* Size: name matches the backend/database field. */}
              <div className="col-md-6">
                <label htmlFor="size" className="form-label">
                  Dimensions / Size *
                </label>
                <input
                  id="size"
                  name="size"
                  type="text"
                  className="form-control"
                  defaultValue={row?.size ?? ''}
                  placeholder="e.g. 24 x 36 inches"
                  required
                />
              </div>

              {/* Year: name matches the backend/database field. */}
              <div className="col-md-6">
                <label htmlFor="year" className="form-label">
                  Year *
                </label>
                <input
                  id="year"
                  name="year"
                  type="text"
                  className="form-control"
                  defaultValue={row?.year ?? ''}
                  required
                />
              </div>

              {/* Framing: name matches the backend/database field. */}
              <div className="col-md-6">
                <label htmlFor="framming" className="form-label">
                  Framing *
                </label>
                <input
                  id="framming"
                  name="framming"
                  type="text"
                  className="form-control"
                  defaultValue={row?.framming ?? ''}
                  required
                />
              </div>

              {/* Authenticity: name matches the backend/database field. */}
              <div className="col-md-6">
                <label htmlFor="authenticity" className="form-label">
                  Authenticity *
                </label>
                <input
                  id="authenticity"
                  name="authenticity"
                  type="text"
                  className="form-control"
                  defaultValue={row?.authenticity ?? ''}
                  required
                />
              </div>

              {/* Condition: saved inside additional_information.condition. Pre-owned paintings
                  are listed on the public "Pre-loved Paintings" page (/paintings/pre-loved). */}
              <div className="col-md-6">
                <label htmlFor="condition" className="form-label">
                  Condition
                </label>
                <select
                  id="condition"
                  name="condition"
                  className="form-select"
                  defaultValue={['USED_GOOD', 'USED_FAIR', 'RESTORED'].includes(row?.additional_information?.condition) ? row.additional_information.condition : ''}
                  onChange={(event) => setSelectedCondition(event.target.value)}
                >
                  <option value="">Original (new from the artist)</option>
                  <option value="USED_GOOD">Pre-loved: good condition</option>
                  <option value="USED_FAIR">Pre-loved: fair condition</option>
                  <option value="RESTORED">Pre-loved: restored</option>
                </select>
              </div>

              {/* Orientation: saved inside additional_information.orientation so buyers can filter
                  paintings by Portrait or Landscape angle on the public /paintings page. */}
              <div className="col-md-6">
                <label htmlFor="orientation" className="form-label">
                  Orientation (Angle)
                </label>
                <select
                  id="orientation"
                  name="orientation"
                  className="form-select"
                  value={
                    orientation !== null
                      ? orientation
                      : ['PORTRAIT', 'LANDSCAPE'].includes(String(row?.additional_information?.orientation || '').toUpperCase())
                        ? String(row.additional_information.orientation).toUpperCase()
                        : ''
                  }
                  onChange={(e) => setOrientation(e.target.value)}
                >
                  <option value="">Select Orientation</option>
                  <option value="PORTRAIT">Portrait</option>
                  <option value="LANDSCAPE">Landscape</option>
                </select>
              </div>

              {/* Description: name matches the backend/database field. */}
              <div className="col-12">
                <label htmlFor="about" className="form-label">
                  Description *
                </label>
                <textarea
                  id="about"
                  name="about"
                  rows={4}
                  className="form-control"
                  defaultValue={row?.about ?? ''}
                  required
                />
              </div>

              {/* Additional specifications: stored as JSON for backend compatibility without exposing raw JSON to admin users. */}
              <div className="col-12">
                <KeyValueListField
                  name="additional_information"
                  label="Additional details (optional)"
                  defaultValue={row?.additional_information}
                />
              </div>

              <h2 className="form-part">Price and stock</h2>
              {/* Price (INR): name matches the backend/database field. */}
              <div className="col-md-6">
                <label htmlFor="price" className="form-label">
                  Price (INR) *
                </label>
                <input
                  id="price"
                  name="price"
                  type="number"
                  className="form-control"
                  defaultValue={row?.price ?? ''}
                  onChange={(event) => setEnteredPrice(event.target.value)}
                  min={0}
                  step="0.01"
                  required
                />
              </div>

              {/* Stock: name matches the backend/database field. */}
              <div className="col-md-6">
                <label htmlFor="stock" className="form-label">
                  Stock *
                </label>
                <input
                  id="stock"
                  name="stock"
                  type="number"
                  className="form-control"
                  defaultValue={row?.stock ?? ''}
                  min={0}
                  required
                />
              </div>

              {/* SKU: name matches the backend/database field. */}
              <div className="col-md-6">
                <label htmlFor="sku" className="form-label">
                  SKU *
                </label>
                <input
                  id="sku"
                  name="sku"
                  type="text"
                  className="form-control"
                  defaultValue={row?.sku ?? ''}
                  required
                />
              </div>

              <div className="col-12">
                <SellingPricePreview
                  price={enteredPrice ?? row?.price ?? ''}
                  category={commissionCategory}
                  admin
                />
              </div>
              <div className="col-12">
                <button
                  type="button"
                  className="btn btn-outline-secondary mb-3"
                  onClick={previewPrice}
                >
                  Show full GST and commission
                </button>
                <PricingResult result={preview} />
              </div>

              <h2 className="form-part">Photos</h2>
              {/* Main image: name matches the backend/database field. */}
              <div className="col-md-4">
                <label htmlFor="image_one" className="form-label">
                  Main image *
                </label>
                {row?.image_one && (
                  <img
                    src={row.image_one}
                    alt="Current Main image"
                    className="admin-form-image"
                  />
                )}
                <input
                  id="image_one"
                  name="image_one"
                  type="file"
                  accept="image/png,image/jpeg,image/webp"
                  className="form-control"
                  onChange={detectOrientationFromFile}
                  required={!row?.image_one}
                />
                <small className="text-secondary">JPG, PNG or WebP, up to 5 MB</small>
              </div>

              {/* Second image: name matches the backend/database field. */}
              <div className="col-md-4">
                <label htmlFor="image_two" className="form-label">
                  Second image *
                </label>
                {row?.image_two && (
                  <img
                    src={row.image_two}
                    alt="Current Second image"
                    className="admin-form-image"
                  />
                )}
                <input
                  id="image_two"
                  name="image_two"
                  type="file"
                  accept="image/png,image/jpeg,image/webp"
                  className="form-control"
                  required={!row?.image_two}
                />
                <small className="text-secondary">JPG, PNG or WebP, up to 5 MB</small>
              </div>

              {/* Third image: name matches the backend/database field. */}
              <div className="col-md-4">
                <label htmlFor="image_three" className="form-label">
                  Third image *
                </label>
                {row?.image_three && (
                  <img
                    src={row.image_three}
                    alt="Current Third image"
                    className="admin-form-image"
                  />
                )}
                <input
                  id="image_three"
                  name="image_three"
                  type="file"
                  accept="image/png,image/jpeg,image/webp"
                  className="form-control"
                  required={!row?.image_three}
                />
                <small className="text-secondary">JPG, PNG or WebP, up to 5 MB</small>
              </div>

              <h2 className="form-part">Publishing</h2>
              <div className="col-md-6">
                <label htmlFor="contactPhone" className="form-label">
                  Contact number {!isSuperadmin ? '*' : ''}
                </label>
                <input
                  id="contactPhone"
                  name="contactPhone"
                  type="tel"
                  className="form-control"
                  defaultValue={row?.additional_information?.contactPhone ?? account?.kyc?.phone ?? ''}
                  placeholder="10–15 digit phone number"
                  required={!isSuperadmin}
                />
              </div>

              {/* Featured on homepage: name matches the backend/database field. */}
              <div className="col-md-6">
                <label htmlFor="featured" className="form-label">
                  Featured on homepage *
                </label>
                <select
                  id="featured"
                  name="featured"
                  className="form-select"
                  defaultValue={(row ? row.featured : false) ? '1' : '0'}
                >
                  <option value="1">Yes</option>
                  <option value="0">No</option>
                </select>
              </div>

              <div className="col-md-6">
                {isSuperadmin ? (
                  <>
                    <label htmlFor="status" className="form-label">
                      Status
                    </label>
                    <select
                      id="status"
                      name="status"
                      className="form-select"
                      defaultValue={(row ? row.status : true) ? '1' : '0'}
                    >
                      <option value="1">Published</option>
                      <option value="0">Hidden</option>
                    </select>
                  </>
                ) : (
                  <>
                    <input type="hidden" name="status" value="0" />
                    <div className="alert alert-info py-2 small mb-0 mt-4">
                      Uploaded products stay Pending until Superadmin checks image, dimensions, and contact number.
                    </div>
                  </>
                )}
              </div>
            </div>
            <button
              className="btn btn-primary mt-4"
              disabled={busy || Boolean(data.artistSelection?.message)}
            >
              {busy ? 'Saving…' : id ? 'Save changes' : 'Add product'}
            </button>
          </form>
        </div>
      </div>
    </>
  );
}
