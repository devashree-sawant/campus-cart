import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
  AlertCircle,
  ImagePlus,
  Loader2,
  MapPin,
  PlusCircle,
  Save,
  Tag,
  Trash2,
} from 'lucide-react';
import { useAuth } from '../context/useAuth';
import { useMarketplace } from '../context/useMarketplace';
import { listingService } from '../services/api';
import {
  CATEGORIES,
  CONDITIONS,
  extractErrorMessage,
} from '../utils/constants';

export default function SellItemPage() {
  const { id: editId } = useParams();
  const isEditMode = Boolean(editId);
  const { user } = useAuth();
  const { showToast } = useMarketplace();
  const navigate = useNavigate();

  const [title, setTitle] = useState('');
  const [category, setCategory] = useState(CATEGORIES[0]);
  const [condition, setCondition] = useState(CONDITIONS[1]);
  const [price, setPrice] = useState('');
  const [originalPrice, setOriginalPrice] = useState('');
  const [negotiable, setNegotiable] = useState(true);
  const [location, setLocation] = useState(user?.hostel || 'Central Library Steps');
  const [description, setDescription] = useState('');
  const [selectedFiles, setSelectedFiles] = useState([]);
  const [previewUrls, setPreviewUrls] = useState([]);
  const [loadingInitial, setLoadingInitial] = useState(isEditMode);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    if (!isEditMode) return;
    let active = true;

    listingService
      .getById(editId)
      .then((res) => {
        if (!active) return;
        const item = res.data.listing;
        const sellerId = item.seller?._id || item.seller;
        if (user && sellerId && user.id !== sellerId) {
          setErrorMsg('You can only edit your own listings.');
          return;
        }
        setTitle(item.title || '');
        setCategory(item.category || CATEGORIES[0]);
        setCondition(item.condition || CONDITIONS[1]);
        setPrice(item.price !== undefined ? String(item.price) : '');
        setOriginalPrice(
          item.originalPrice !== undefined ? String(item.originalPrice) : ''
        );
        setNegotiable(Boolean(item.negotiable));
        setLocation(item.location || '');
        setDescription(item.description || '');
      })
      .catch((err) => {
        if (!active) return;
        setErrorMsg(extractErrorMessage(err, 'Failed to load listing for edit.'));
      })
      .finally(() => {
        if (active) setLoadingInitial(false);
      });

    return () => {
      active = false;
    };
  }, [editId, isEditMode, user]);

  useEffect(() => {
    return () => {
      previewUrls.forEach((url) => URL.revokeObjectURL(url));
    };
  }, [previewUrls]);

  const handleImageFiles = (e) => {
    const files = Array.from(e.target.files || []).slice(0, 4);
    if (files.length === 0) return;

    const combined = [...selectedFiles, ...files].slice(0, 4);
    setSelectedFiles(combined);
    setPreviewUrls((prev) => {
      prev.forEach((u) => URL.revokeObjectURL(u));
      return combined.map((file) => URL.createObjectURL(file));
    });
  };

  const removeImage = (index) => {
    setSelectedFiles((prev) => prev.filter((_, i) => i !== index));
    setPreviewUrls((prev) => {
      if (prev[index]) URL.revokeObjectURL(prev[index]);
      return prev.filter((_, i) => i !== index);
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');

    if (!title.trim() || price === '' || Number(price) < 0 || !description.trim()) {
      setErrorMsg('Please complete title, valid price, and description.');
      return;
    }

    setSubmitting(true);
    try {
      if (isEditMode) {
        const res = await listingService.update(editId, {
          title: title.trim(),
          category,
          condition,
          price: Number(price),
          originalPrice: originalPrice ? Number(originalPrice) : undefined,
          negotiable,
          location: location.trim() || 'Main Campus',
          description: description.trim(),
        });
        showToast('Listing updated successfully!', 'success');
        navigate(`/product/${res.data.listing._id}`);
      } else {
        let payload;
        if (selectedFiles.length > 0) {
          const formData = new FormData();
          formData.append('title', title.trim());
          formData.append('category', category);
          formData.append('condition', condition);
          formData.append('price', String(Number(price)));
          if (originalPrice) {
            formData.append('originalPrice', String(Number(originalPrice)));
          }
          formData.append('negotiable', String(negotiable));
          formData.append('location', location.trim() || 'Main Campus');
          formData.append('description', description.trim());
          selectedFiles.forEach((file) => formData.append('images', file));
          payload = formData;
        } else {
          payload = {
            title: title.trim(),
            category,
            condition,
            price: Number(price),
            originalPrice: originalPrice ? Number(originalPrice) : undefined,
            negotiable,
            location: location.trim() || 'Main Campus',
            description: description.trim(),
          };
        }

        const res = await listingService.create(payload);
        showToast('Listing published to Campus Cart!', 'success');
        navigate(`/product/${res.data.listing._id}`);
      }
    } catch (err) {
      setErrorMsg(extractErrorMessage(err, 'Could not save listing.'));
    } finally {
      setSubmitting(false);
    }
  };

  if (loadingInitial) {
    return (
      <div className="container page-content narrow-container">
        <div className="loading-state-card">
          <Loader2 size={28} className="spin-icon" />
          <p>Loading listing details...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="container page-content narrow-container">
      <div className="page-header-row">
        <div>
          <h1>{isEditMode ? 'Edit Listing' : 'Sell an Item on Campus'}</h1>
          <p>
            {isEditMode
              ? 'Update your item price, condition, or meetup details'
              : 'Create a listing visible to students at your college'}
          </p>
        </div>
      </div>

      {errorMsg && (
        <div className="error-state-card" style={{ marginBottom: '1.25rem' }}>
          <AlertCircle size={20} />
          <p>{errorMsg}</p>
        </div>
      )}

      <form className="card-form" onSubmit={handleSubmit}>
        <div className="form-field">
          <label htmlFor="sell-title">Item Title *</label>
          <div className="input-with-icon">
            <Tag size={17} />
            <input
              id="sell-title"
              type="text"
              placeholder="e.g. Operating System Concepts (10th Ed.)"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
            />
          </div>
        </div>

        <div className="form-two-col">
          <div className="form-field">
            <label htmlFor="sell-category">Category *</label>
            <select
              id="sell-category"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
            >
              {CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>

          <div className="form-field">
            <label htmlFor="sell-condition">Condition *</label>
            <select
              id="sell-condition"
              value={condition}
              onChange={(e) => setCondition(e.target.value)}
            >
              {CONDITIONS.map((cond) => (
                <option key={cond} value={cond}>
                  {cond}
                </option>
              ))}
            </select>
          </div>

          <div className="form-field">
            <label htmlFor="sell-price">Selling Price (₹) *</label>
            <input
              id="sell-price"
              type="number"
              min="0"
              placeholder="e.g. 550"
              value={price}
              onChange={(e) => setPrice(e.target.value)}
              required
            />
          </div>

          <div className="form-field">
            <label htmlFor="sell-mrp">Original Price / MRP (Optional)</label>
            <input
              id="sell-mrp"
              type="number"
              min="0"
              placeholder="e.g. 1100"
              value={originalPrice}
              onChange={(e) => setOriginalPrice(e.target.value)}
            />
          </div>
        </div>

        <div className="form-two-col">
          <div className="form-field">
            <label htmlFor="sell-location">Preferred Campus Meetup Spot</label>
            <div className="input-with-icon">
              <MapPin size={17} />
              <input
                id="sell-location"
                type="text"
                placeholder="e.g. Central Library / Hostel Gate"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
              />
            </div>
          </div>

          <div className="form-field checkbox-align-end">
            <label className="checkbox-row">
              <input
                type="checkbox"
                checked={negotiable}
                onChange={(e) => setNegotiable(e.target.checked)}
              />
              <span>Price is negotiable</span>
            </label>
          </div>
        </div>

        <div className="form-field">
          <label htmlFor="sell-description">Description *</label>
          <textarea
            id="sell-description"
            rows="4"
            placeholder="Describe condition, accessories included, semester used, and any defects..."
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            required
          />
        </div>

        {!isEditMode && (
          <div className="form-field">
            <label htmlFor="sell-images">
              Item Photos (Optional · up to 4 images via Cloudinary)
            </label>
            <label htmlFor="sell-images" className="upload-dropzone">
              <ImagePlus size={24} />
              <span>Click to select photos from your device</span>
              <small>
                Requires Cloudinary credentials in backend/.env when uploading files
              </small>
              <input
                id="sell-images"
                type="file"
                accept="image/*"
                multiple
                onChange={handleImageFiles}
                className="sr-only-input"
              />
            </label>

            {previewUrls.length > 0 && (
              <div className="upload-preview-grid">
                {previewUrls.map((src, idx) => (
                  <div key={idx} className="upload-preview-item">
                    <img src={src} alt={`Upload preview ${idx + 1}`} />
                    <button
                      type="button"
                      className="remove-upload-btn"
                      onClick={() => removeImage(idx)}
                      aria-label="Remove image"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        <div className="form-submit-row">
          <button
            type="button"
            className="btn btn-outline-navy"
            onClick={() => navigate(-1)}
          >
            Cancel
          </button>
          <button
            type="submit"
            className="btn btn-electric"
            disabled={submitting}
          >
            {isEditMode ? <Save size={18} /> : <PlusCircle size={18} />}
            <span>
              {submitting
                ? 'Saving...'
                : isEditMode
                  ? 'Save Changes'
                  : 'Publish Listing'}
            </span>
          </button>
        </div>
      </form>
    </div>
  );
}
