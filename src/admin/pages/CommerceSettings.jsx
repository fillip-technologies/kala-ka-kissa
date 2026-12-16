import { ADMIN_ENDPOINTS } from '../shared/apiEndpoints.js';
import { useEffect, useState } from 'react';
import { api } from '../api.js';

const CATEGORY_COMMISSION_FIELDS = [
  { key: 'originalPainting', label: 'Original painting sale %', fallback: 10 },
  { key: 'secondHandPainting', label: 'Second-hand painting sale %', fallback: 8 },
  { key: 'handmadeCraft', label: 'Handmade crafts sale %', fallback: 10 },
  { key: 'artistBooking', label: 'Artist booking (singer, dancer, musician) %', fallback: 10 },
  { key: 'paidWorkshop', label: "Artist's paid workshop %", fallback: 10 },
  { key: 'brandCollaboration', label: 'Brand collaboration through KKK %', fallback: 15 },
];
export default function CommerceSettings() {
  const [data, setData] = useState(null),
    [error, setError] = useState(''),
    [message, setMessage] = useState(''),
    [vendor, setVendor] = useState(''),
    [credentials, setCredentials] = useState({}),
    [courierSecrets, setCourierSecrets] = useState({}),
    [pincodes, setPincodes] = useState('');
  useEffect(() => {
    api(ADMIN_ENDPOINTS.COMMERCE_SETTINGS)
      .then((result) => {
        setData(result);
        setPincodes(
          result.delivery.pincodes
            .map((row) =>
              [
                row.pincode,
                row.shipping ?? result.delivery.shipping,
                row.enabled ? 'yes' : 'no',
              ].join(','),
            )
            .join('\n'),
        );
      })
      .catch((error) => setError(error.message));
  }, []);
  if (!data) return <p>{error || 'Loading settings…'}</p>;
  const pricing = vendor
    ? { ...data.pricing, ...data.pricing.vendorOverrides?.[vendor] }
    : data.pricing;
  function price(key, value) {
    const next = vendor
      ? {
          ...data.pricing,
          vendorOverrides: {
            ...data.pricing.vendorOverrides,
            [vendor]: { ...data.pricing.vendorOverrides?.[vendor], [key]: value },
          },
        }
      : { ...data.pricing, [key]: value };
    setData({ ...data, pricing: next });
  }
  function categoryCommission(key, value) {
    if (vendor) {
      const prevVendor = data.pricing.vendorOverrides?.[vendor] || {};
      const nextVendorRates = {
        ...(data.pricing.categoryCommissions || {}),
        ...(prevVendor.categoryCommissions || {}),
        [key]: value,
      };
      setData({
        ...data,
        pricing: {
          ...data.pricing,
          vendorOverrides: {
            ...data.pricing.vendorOverrides,
            [vendor]: { ...prevVendor, categoryCommissions: nextVendorRates },
          },
        },
      });
      return;
    }
    setData({
      ...data,
      pricing: {
        ...data.pricing,
        categoryCommissions: {
          ...(data.pricing.categoryCommissions || {}),
          [key]: value,
        },
      },
    });
  }
  function gateway(name, key, value) {
    setData({
      ...data,
      gateways: { ...data.gateways, [name]: { ...data.gateways[name], [key]: value } },
    });
  }
  function secret(name, environment, field, value) {
    setCredentials({
      ...credentials,
      [name]: {
        ...credentials[name],
        [environment]: { ...credentials[name]?.[environment], [field]: value },
      },
    });
  }
  function courierField(name, key, value) {
    const prev = data.delivery?.couriers || {};
    setData({
      ...data,
      delivery: {
        ...data.delivery,
        couriers: {
          ...prev,
          [name]: { ...(prev[name] || {}), [key]: value },
        },
      },
    });
  }
  function courierSecret(name, environment, field, value) {
    setCourierSecrets({
      ...courierSecrets,
      [name]: {
        ...courierSecrets[name],
        [environment]: { ...courierSecrets[name]?.[environment], [field]: value },
      },
    });
  }
  async function save(event) {
    event.preventDefault();
    setError('');
    setMessage('');
    try {
      const gateways = Object.fromEntries(
        Object.entries(data.gateways).map(([name, value]) => [
          name,
          {
            enabled: value.enabled,
            environment: value.environment,
            sandbox: { credentials: credentials[name]?.sandbox || {} },
            production: { credentials: credentials[name]?.production || {} },
          },
        ]),
      );
      const entries = pincodes
        .split('\n')
        .filter((line) => line.trim())
        .map((line) => {
          const [pincode, shipping, enabled = 'yes'] = line
            .split(',')
            .map((value) => value.trim());
          return {
            pincode,
            shipping: shipping || data.delivery.shipping,
            enabled: enabled !== 'no',
          };
        });
      const couriers = Object.fromEntries(
        Object.entries(data.delivery?.couriers || {}).map(([name, value]) => [
          name,
          {
            enabled: Boolean(value.enabled),
            environment: value.environment || 'sandbox',
            pickupPincode: value.pickupPincode || '110001',
            baseRate: value.baseRate ?? data.delivery.shipping,
            sandbox: { credentials: courierSecrets[name]?.sandbox || {} },
            production: { credentials: courierSecrets[name]?.production || {} },
          },
        ]),
      );
      const result = await api(ADMIN_ENDPOINTS.COMMERCE_SETTINGS, 'PUT', {
        pricing: data.pricing,
        delivery: { ...data.delivery, pincodes: entries, couriers },
        gateways,
      });
      setData({ ...data, ...result });
      setCredentials({});
      setCourierSecrets({});
      setMessage(result.message);
    } catch (error) {
      setError(error.message);
    }
  }
  return (
    <>
      <p className="commerce-eyebrow">SUPERADMIN CONTROL</p>
      <h1 className="admin-title">Commerce settings</h1>
      <p className="text-secondary">
        Prices are calculated on the server. Changes apply to new quotes; placed orders keep
        their saved calculation.
      </p>
      {error && <p className="alert alert-danger">{error}</p>}
      {message && <p className="alert alert-success">{message}</p>}
      <form onSubmit={save}>
        <section className="card p-4 my-4">
          <div className="d-flex flex-wrap justify-content-between align-items-start gap-2 mb-2">
            <div>
              <h2 className="h5 mb-1">Commission & GST</h2>
              <p className="text-secondary mb-0">
                For base price + commission, then GST on (price + commission) + delivery: choose{' '}
                <strong>GST exclusive</strong> and <strong>Product + commission</strong>.
              </p>
            </div>
            <button
              type="button"
              className="btn btn-sm btn-outline-primary"
              onClick={() => {
                const updated = {
                  ...(vendor ? data.pricing.vendorOverrides?.[vendor] : data.pricing),
                  enteredIncludesGst: false,
                  taxScope: 'product_and_commission',
                };
                const next = vendor
                  ? {
                      ...data.pricing,
                      vendorOverrides: { ...data.pricing.vendorOverrides, [vendor]: updated },
                    }
                  : { ...data.pricing, enteredIncludesGst: false, taxScope: 'product_and_commission' };
                setData({ ...data, pricing: next });
              }}
            >
              Use (Price + Commission) + GST formula
            </button>
          </div>
          <label className="mb-3">
            Apply to
            <select
              className="form-select"
              value={vendor}
              onChange={(e) => setVendor(e.target.value)}
            >
              <option value="">Global defaults</option>
              {data.vendors.map((row) => (
                <option key={row.id} value={row.id}>
                  {row.username} (#{row.id})
                </option>
              ))}
            </select>
          </label>
          <div className="row g-3">
            <label className="col-md-4">
              Commission %
              <input
                type="number"
                min="0"
                max="100"
                step="0.01"
                className="form-control"
                required
                value={pricing.commissionPercent}
                onChange={(e) => price('commissionPercent', e.target.value)}
              />
            </label>
            <label className="col-md-4">
              Product GST %
              <input
                type="number"
                min="0"
                max="100"
                step="0.01"
                className="form-control"
                required
                value={pricing.productGstPercent}
                onChange={(e) => price('productGstPercent', e.target.value)}
              />
            </label>
            <label className="col-md-4">
              Commission GST %
              <input
                type="number"
                min="0"
                max="100"
                step="0.01"
                className="form-control"
                required
                value={pricing.commissionGstPercent}
                onChange={(e) => price('commissionGstPercent', e.target.value)}
              />
            </label>
            <label className="col-md-6">
              Vendor entered price
              <select
                className="form-select"
                value={String(pricing.enteredIncludesGst)}
                onChange={(e) => price('enteredIncludesGst', e.target.value === 'true')}
              >
                <option value="true">GST inclusive</option>
                <option value="false">GST exclusive</option>
              </select>
            </label>
            <label className="col-md-6">
              GST calculation
              <select
                className="form-select"
                value={pricing.taxScope}
                onChange={(e) => price('taxScope', e.target.value)}
              >
                <option value="commission">Commission only</option>
                <option value="product_and_commission">Product + commission</option>
              </select>
            </label>
            <label className="col-md-6">
              <input
                type="checkbox"
                checked={pricing.showCommissionToVendor}
                onChange={(e) => price('showCommissionToVendor', e.target.checked)}
              />{' '}
              Show commission in vendor listing preview
            </label>
            <label className="col-md-6">
              <input
                type="checkbox"
                checked={pricing.showGstToVendor}
                onChange={(e) => price('showGstToVendor', e.target.checked)}
              />{' '}
              Show GST preview to vendor
            </label>
          </div>
          <div className="border-top pt-3 mt-3">
            <h3 className="h6 fw-semibold mb-1">Category &amp; service commission rates</h3>
            <p className="text-secondary small mb-3">
              Dynamic commission rates applied separately per artwork or service category before GST and delivery.
            </p>
            <div className="row g-3">
              {CATEGORY_COMMISSION_FIELDS.map((item) => {
                const currentRates = {
                  ...(data.pricing.categoryCommissions || {}),
                  ...(vendor ? data.pricing.vendorOverrides?.[vendor]?.categoryCommissions || {} : {}),
                };
                const value = currentRates[item.key] ?? item.fallback;
                return (
                  <label key={item.key} className="col-md-4">
                    {item.label}
                    <input
                      type="number"
                      min="0"
                      max="100"
                      step="0.01"
                      className="form-control"
                      required
                      value={value}
                      onChange={(e) => categoryCommission(item.key, e.target.value)}
                    />
                  </label>
                );
              })}
            </div>
          </div>
          {vendor && (
            <button
              className="btn btn-outline-secondary align-self-start mt-3"
              type="button"
              onClick={() => {
                const overrides = { ...data.pricing.vendorOverrides };
                delete overrides[vendor];
                setData({ ...data, pricing: { ...data.pricing, vendorOverrides: overrides } });
              }}
            >
              Reset vendor to global defaults
            </button>
          )}
        </section>
        <section className="card p-4 my-4">
          <h2 className="h5">Delivery & stock reservation</h2>
          <div className="row g-3">
            <label className="col-md-4">
              Default shipping ₹ (GST inclusive)
              <input
                className="form-control"
                required
                type="number"
                min="0"
                step="0.01"
                value={data.delivery.shipping}
                onChange={(e) =>
                  setData({
                    ...data,
                    delivery: { ...data.delivery, shipping: e.target.value },
                  })
                }
              />
            </label>
            <label className="col-md-4">
              Shipping GST %
              <input
                className="form-control"
                required
                type="number"
                min="0"
                max="100"
                step="0.01"
                value={data.delivery.shippingGstPercent}
                onChange={(e) =>
                  setData({
                    ...data,
                    delivery: { ...data.delivery, shippingGstPercent: e.target.value },
                  })
                }
              />
            </label>
            <label className="col-md-4">
              Reserve unpaid stock (minutes)
              <input
                className="form-control"
                required
                type="number"
                min="5"
                max="180"
                value={data.delivery.reservationMinutes}
                onChange={(e) =>
                  setData({
                    ...data,
                    delivery: { ...data.delivery, reservationMinutes: Number(e.target.value) },
                  })
                }
              />
            </label>
            <label className="col-12">
              <input
                type="checkbox"
                checked={data.delivery.allIndia}
                onChange={(e) =>
                  setData({
                    ...data,
                    delivery: { ...data.delivery, allIndia: e.target.checked },
                  })
                }
              />{' '}
              Deliver to all valid Indian pincodes (explicit disabled pincodes still blocked)
            </label>
            <label className="col-12">
              Pincode rules · one line per rule: pincode, shipping amount, yes/no
              <textarea
                className="form-control"
                rows="6"
                value={pincodes}
                onChange={(e) => setPincodes(e.target.value)}
                placeholder="110001,50,yes"
              />
            </label>
          </div>
          <p className="small text-secondary mt-2 mb-0">
            Configure Shiprocket, Delhivery, or Ecom Express below for live dynamic pincode checks and checkout shipping quotes.
          </p>
        </section>

        <section className="card p-4 my-4">
          <h2 className="h5 mb-1">Courier API Integrations (Shiprocket, Delhivery, Ecom Express)</h2>
          <p className="text-secondary small mb-3">
            Enable one or more courier partners with sandbox or production credentials. Enabled couriers calculate pincode serviceability and shipping charges dynamically during checkout.
          </p>
          {Object.entries(data.delivery?.couriers || {}).map(([name, value]) => {
            const labelMap = { shiprocket: 'Shiprocket', delhivery: 'Delhivery', ecom_express: 'Ecom Express' };
            const fields = data.courierCredentialFields?.[name] || [];
            return (
              <div className="border rounded p-3 mb-3 bg-light" key={name}>
                <div className="d-flex justify-content-between align-items-center mb-2">
                  <h3 className="h6 fw-bold mb-0">{labelMap[name] || name}</h3>
                  <label className="fw-semibold">
                    <input
                      type="checkbox"
                      checked={Boolean(value.enabled)}
                      onChange={(e) => courierField(name, 'enabled', e.target.checked)}
                    />{' '}
                    Enabled
                  </label>
                </div>
                <div className="row g-3 mb-3">
                  <label className="col-md-4 small">
                    Active environment
                    <select
                      className="form-select form-select-sm"
                      value={value.environment || 'sandbox'}
                      onChange={(e) => courierField(name, 'environment', e.target.value)}
                    >
                      <option value="sandbox">Development / sandbox</option>
                      <option value="production">Production</option>
                    </select>
                  </label>
                  <label className="col-md-4 small">
                    Pickup pincode
                    <input
                      className="form-control form-control-sm"
                      maxLength={6}
                      value={value.pickupPincode || '110001'}
                      onChange={(e) => courierField(name, 'pickupPincode', e.target.value)}
                    />
                  </label>
                  <label className="col-md-4 small">
                    Fallback / base rate ₹
                    <input
                      type="number"
                      min="0"
                      step="0.01"
                      className="form-control form-control-sm"
                      value={value.baseRate ?? '90.00'}
                      onChange={(e) => courierField(name, 'baseRate', e.target.value)}
                    />
                  </label>
                </div>
                <div className="row g-3">
                  {['sandbox', 'production'].map((environment) => (
                    <fieldset className="col-md-6" key={environment}>
                      <legend className="small fw-semibold text-capitalize mb-1">
                        {environment} · {value[environment]?.configured ? 'Credentials saved' : 'Not configured'}
                      </legend>
                      {fields.map((field) => (
                        <label className="d-block small mb-2" key={field}>
                          {field}
                          <input
                            className="form-control form-control-sm"
                            type="password"
                            autoComplete="new-password"
                            value={courierSecrets[name]?.[environment]?.[field] || ''}
                            onChange={(e) => courierSecret(name, environment, field, e.target.value)}
                            placeholder={value[environment]?.fields?.includes(field) ? 'Saved · leave blank to keep' : ''}
                          />
                        </label>
                      ))}
                    </fieldset>
                  ))}
                </div>
              </div>
            );
          })}
        </section>

        <section>
          <h2 className="h5">Payment gateways &amp; Cash on Delivery (COD)</h2>
          <p className="text-secondary">
            Razorpay is used as the default online checkout method when enabled. You can also toggle Cash on Delivery (COD) independently across Development / Sandbox and Production.
          </p>
          {Object.entries(data.gateways).map(([name, value]) => {
            const labelMap = {
              razorpay: 'Razorpay (Default Online Payment)',
              cod: 'Cash on Delivery (COD)',
            };
            const gatewayFields = data.credentialFields[name] || [];
            return (
              <div className="card p-4 my-3" key={name}>
                <div className="d-flex justify-content-between gap-3">
                  <h3 className="h5 text-capitalize">{labelMap[name] || name}</h3>
                  <label>
                    <input
                      type="checkbox"
                      checked={value.enabled}
                      onChange={(e) => gateway(name, 'enabled', e.target.checked)}
                    />{' '}
                    Enabled
                  </label>
                </div>
                <label>
                  Active environment
                  <select
                    className="form-select mb-3"
                    value={value.environment}
                    onChange={(e) => gateway(name, 'environment', e.target.value)}
                  >
                    <option value="sandbox">Development / sandbox</option>
                    <option value="production">Production</option>
                  </select>
                </label>
                {gatewayFields.length > 0 && (
                  <div className="row g-3">
                    {['sandbox', 'production'].map((environment) => (
                      <fieldset className="col-md-6" key={environment}>
                        <legend className="h6 text-capitalize">
                          {environment} ·{' '}
                          {value[environment].configured ? 'Credentials saved' : 'Not configured'}
                        </legend>
                        {gatewayFields.map((field) => (
                          <label className="d-block small mb-2" key={field}>
                            {field}
                            <input
                              className="form-control"
                              type="password"
                              autoComplete="new-password"
                              value={credentials[name]?.[environment]?.[field] || ''}
                              onChange={(e) => secret(name, environment, field, e.target.value)}
                              placeholder={
                                value[environment].fields.includes(field)
                                  ? 'Saved · leave blank to keep'
                                  : ''
                              }
                            />
                          </label>
                        ))}
                      </fieldset>
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </section>
        <button className="btn btn-primary btn-lg mb-4">Save commerce settings</button>
      </form>
    </>
  );
}
