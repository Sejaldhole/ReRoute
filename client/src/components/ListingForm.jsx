import { useState } from 'react';
import { AlertCircle, CheckCircle2, Image as ImageIcon, Loader2 } from 'lucide-react';
import { Button, Input, Select, Textarea } from './ui';
import {
  LISTING_CATEGORIES,
  LISTING_CONDITIONS,
  LISTING_UNITS,
} from '../services/listingService';

const buildInitialState = (initialData) => ({
  title: initialData?.title || '',
  materialType: initialData?.materialType || '',
  description: initialData?.description || '',
  category: initialData?.category || LISTING_CATEGORIES[0],
  condition: initialData?.condition || LISTING_CONDITIONS[0].value,
  quantity: initialData?.quantity ?? '',
  availableQuantity: initialData?.availableQuantity ?? '',
  unit: initialData?.unit || LISTING_UNITS[0],
  price: initialData?.price ?? '0',
  location: initialData?.location || '',
  imageUrls: Array.isArray(initialData?.imageUrls)
    ? initialData.imageUrls.join(', ')
    : '',
  status: initialData?.status === 'inactive' ? 'inactive' : 'active',
});

export function ListingForm({
  initialData = null,
  onSubmit,
  submitLabel = 'Publish Listing',
  onCancel,
}) {
  const isEditing = Boolean(initialData?._id);
  const [form, setForm] = useState(() => buildInitialState(initialData));
  const [errors, setErrors] = useState({});
  const [apiError, setApiError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const setField = (key, value) => {
    setForm((prev) => ({ ...prev, [key]: value }));
    if (errors[key]) {
      setErrors((prev) => ({ ...prev, [key]: undefined }));
    }
  };

  const validate = () => {
    const next = {};
    if (!form.title.trim() || form.title.trim().length < 3) {
      next.title = 'Title must be at least 3 characters.';
    }
    if (!form.description.trim() || form.description.trim().length < 10) {
      next.description = 'Description must be at least 10 characters.';
    }
    const qty = Number(form.quantity);
    if (!Number.isFinite(qty) || qty <= 0) {
      next.quantity = 'Quantity must be a positive number.';
    }
    const avail =
      form.availableQuantity === '' || form.availableQuantity === null
        ? qty
        : Number(form.availableQuantity);
    if (!Number.isFinite(avail) || avail < 0) {
      next.availableQuantity = 'Available quantity cannot be negative.';
    } else if (Number.isFinite(qty) && avail > qty) {
      next.availableQuantity = 'Available quantity cannot exceed total quantity.';
    }

    const priceNum = form.price === '' ? 0 : Number(form.price);
    if (!Number.isFinite(priceNum) || priceNum < 0) {
      next.price = 'Price cannot be negative.';
    }

    if (!form.location.trim() || form.location.trim().length < 2) {
      next.location = 'Pickup location is required.';
    }

    if (form.imageUrls.trim()) {
      const urls = form.imageUrls
        .split(',')
        .map((u) => u.trim())
        .filter(Boolean);
      const invalid = urls.some((u) => {
        try {
          const parsed = new URL(u);
          return parsed.protocol !== 'http:' && parsed.protocol !== 'https:';
        } catch {
          return true;
        }
      });
      if (invalid) {
        next.imageUrls = 'Enter valid http:// or https:// image URLs separated by commas.';
      }
    }

    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setApiError('');
    setSuccessMsg('');
    if (!validate()) return;

    const qty = Number(form.quantity);
    const avail =
      form.availableQuantity === '' || form.availableQuantity === null
        ? qty
        : Number(form.availableQuantity);

    const payload = {
      title: form.title.trim(),
      materialType: form.materialType.trim(),
      description: form.description.trim(),
      category: form.category,
      condition: form.condition,
      quantity: qty,
      availableQuantity: avail,
      unit: form.unit,
      price: form.price === '' ? 0 : Number(form.price),
      location: form.location.trim(),
      imageUrls: form.imageUrls
        .split(',')
        .map((u) => u.trim())
        .filter(Boolean),
      status: form.status,
    };

    setSubmitting(true);
    try {
      await onSubmit(payload);
      if (!isEditing) {
        setForm(buildInitialState(null));
        setSuccessMsg('Surplus material listing created!');
      }
    } catch (err) {
      setApiError(
        err.response?.data?.message ||
          'Unable to save listing. Please review your inputs.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  const previewUrl = form.imageUrls
    .split(',')
    .map((u) => u.trim())
    .find(Boolean);

  return (
    <form className="rr-listing-form" onSubmit={handleSubmit} noValidate>
      <div className="rr-listing-form__grid">
        <Input
          label="Material Title"
          placeholder="e.g., 18mm Baltic Birch Plywood Offcuts"
          value={form.title}
          onChange={(e) => setField('title', e.target.value)}
          error={errors.title}
          required
        />

        <Input
          label="Material Type (optional)"
          placeholder="e.g., Baltic Birch, 6061 Aluminum"
          value={form.materialType}
          onChange={(e) => setField('materialType', e.target.value)}
        />
      </div>

      <Textarea
        label="Description"
        placeholder="Describe dimensions, quality, storage condition, and any pickup notes..."
        value={form.description}
        onChange={(e) => setField('description', e.target.value)}
        error={errors.description}
        required
      />

      <div className="rr-listing-form__grid-3">
        <Select
          label="Category"
          value={form.category}
          onChange={(e) => setField('category', e.target.value)}
        >
          {LISTING_CATEGORIES.map((cat) => (
            <option key={cat} value={cat}>
              {cat}
            </option>
          ))}
        </Select>

        <Select
          label="Condition"
          value={form.condition}
          onChange={(e) => setField('condition', e.target.value)}
        >
          {LISTING_CONDITIONS.map((cond) => (
            <option key={cond.value} value={cond.value}>
              {cond.label}
            </option>
          ))}
        </Select>

        <Select
          label="Listing Status"
          value={form.status}
          onChange={(e) => setField('status', e.target.value)}
        >
          <option value="active">Active (Visible)</option>
          <option value="inactive">Inactive (Paused)</option>
        </Select>
      </div>

      <div className="rr-listing-form__grid-4">
        <Input
          label="Total Quantity"
          type="number"
          min="0.01"
          step="any"
          placeholder="e.g., 25"
          value={form.quantity}
          onChange={(e) => setField('quantity', e.target.value)}
          error={errors.quantity}
          required
        />

        <Input
          label="Available Quantity"
          type="number"
          min="0"
          step="any"
          placeholder={form.quantity ? String(form.quantity) : 'Defaults to total'}
          value={form.availableQuantity}
          onChange={(e) => setField('availableQuantity', e.target.value)}
          error={errors.availableQuantity}
        />

        <Select
          label="Unit"
          value={form.unit}
          onChange={(e) => setField('unit', e.target.value)}
        >
          {LISTING_UNITS.map((unit) => (
            <option key={unit} value={unit}>
              {unit}
            </option>
          ))}
        </Select>

        <Input
          label="Price ($)"
          type="number"
          min="0"
          step="0.01"
          hint="0 = Free for reuse"
          value={form.price}
          onChange={(e) => setField('price', e.target.value)}
          error={errors.price}
        />
      </div>

      <div className="rr-listing-form__grid">
        <Input
          label="Pickup Location"
          placeholder="e.g., Eastside Makerspace, Bay 4"
          value={form.location}
          onChange={(e) => setField('location', e.target.value)}
          error={errors.location}
          required
        />

        <Input
          label="Image URL(s) (optional)"
          placeholder="https://example.com/material.jpg"
          hint="Separate multiple URLs with commas"
          leftIcon={<ImageIcon size={16} />}
          value={form.imageUrls}
          onChange={(e) => setField('imageUrls', e.target.value)}
          error={errors.imageUrls}
        />
      </div>

      {previewUrl && !errors.imageUrls && (
        <div className="rr-image-preview">
          <img
            src={previewUrl}
            alt="Material preview"
            className="rr-image-preview__img"
            onError={(e) => {
              e.currentTarget.style.display = 'none';
            }}
          />
          <span className="rr-image-preview__label">Primary image preview</span>
        </div>
      )}

      {apiError && (
        <div className="rr-auth-alert rr-auth-alert--error" role="alert">
          <AlertCircle size={17} style={{ flexShrink: 0, marginTop: 2 }} />
          <span>{apiError}</span>
        </div>
      )}

      {successMsg && (
        <div className="rr-auth-alert rr-auth-alert--success" role="status">
          <CheckCircle2 size={17} style={{ flexShrink: 0, marginTop: 2 }} />
          <span>{successMsg}</span>
        </div>
      )}

      <div className="rr-listing-form__actions">
        {onCancel && (
          <Button variant="outline" onClick={onCancel} disabled={submitting}>
            Cancel
          </Button>
        )}
        <Button
          type="submit"
          variant="primary"
          disabled={submitting}
          leftIcon={submitting ? <Loader2 size={16} className="rr-spin" /> : null}
        >
          {submitting ? 'Saving...' : submitLabel}
        </Button>
      </div>
    </form>
  );
}
