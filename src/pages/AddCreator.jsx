import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { supabase } from '../client';
import CreatorCard from '../components/CreatorCard';
import { PlusCircle, ArrowLeft, Sparkles, User, Link2, FileText, ImageIcon, Check } from 'lucide-react';

export default function AddCreator() {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    name: '',
    url: '',
    description: '',
    imageURL: ''
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    // Quick validations
    if (!formData.name.trim()) {
      setError('Creator Name is required.');
      return;
    }
    if (!formData.url.trim()) {
      setError('Channel or Profile URL is required.');
      return;
    }
    
    // Check URL syntax loosely
    if (!formData.url.startsWith('http://') && !formData.url.startsWith('https://')) {
      setError('Please enter a valid URL starting with http:// or https://');
      return;
    }

    try {
      setLoading(true);
      const { data, error: insertError } = await supabase
        .from('creators')
        .insert([
          {
            name: formData.name.trim(),
            url: formData.url.trim(),
            description: formData.description.trim(),
            imageURL: formData.imageURL.trim()
          }
        ]);

      if (insertError) throw insertError;
      navigate('/');
    } catch (err) {
      console.error('Error inserting creator:', err.message);
      setError(err.message || 'An error occurred while registering the creator.');
    } finally {
      setLoading(false);
    }
  };

  // Mock creator object for real-time live preview
  const previewCreator = {
    id: 999, // dummy id
    name: formData.name.trim() || 'Creator Name Preview',
    url: formData.url.trim() || 'https://youtube.com',
    description: formData.description.trim() || 'Provide a beautiful overview of their specialty, content channels, or schedules to populate this card card preview.',
    imageURL: formData.imageURL.trim()
  };

  return (
    <section className="add-creator-page">
      {/* Back link */}
      <div style={{ marginBottom: '2rem' }}>
        <Link to="/" className="btn btn-secondary btn-sm" style={{ display: 'inline-flex', padding: '0.6rem 1.2rem', gap: '0.4rem' }}>
          <ArrowLeft size={16} />
          <span>Back to Portal</span>
        </Link>
      </div>

      <div className="form-page-layout">
        {/* Left Side: Creation Form */}
        <div className="form-card">
          <h2 className="form-heading">Register Creator</h2>
          <p className="form-subheading">
            Register a premium content creator or stream brand to the database catalog. Complete their metadata below.
          </p>

          {error && (
            <div style={{ background: 'rgba(239, 68, 68, 0.1)', border: '1px solid rgba(239, 68, 68, 0.25)', padding: '1rem', borderRadius: '12px', color: '#f87171', fontSize: '0.9rem', marginBottom: '1.5rem', fontWeight: 500 }}>
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="creator-form">
            <div className="form-group">
              <label className="form-label" htmlFor="name">
                <User size={14} />
                <span>Creator Name <span>*</span></span>
              </label>
              <input 
                type="text" 
                id="name"
                name="name"
                value={formData.name}
                onChange={handleChange}
                placeholder="e.g. Marques Brownlee"
                className="input-field"
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="url">
                <Link2 size={14} />
                <span>Channel / Page URL <span>*</span></span>
              </label>
              <input 
                type="url" 
                id="url"
                name="url"
                value={formData.url}
                onChange={handleChange}
                placeholder="https://www.youtube.com/@mkbhd"
                className="input-field"
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="imageURL">
                <ImageIcon size={14} />
                <span>Profile Banner Image URL</span>
              </label>
              <input 
                type="url" 
                id="imageURL"
                name="imageURL"
                value={formData.imageURL}
                onChange={handleChange}
                placeholder="https://images.unsplash.com/your-favorite-photo"
                className="input-field"
              />
              <span style={{ fontSize: '0.8rem', color: 'hsl(var(--text-muted))' }}>
                Optional. Leave blank to automatically apply a premium mesh gradient backdrop.
              </span>
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="description">
                <FileText size={14} />
                <span>Dossier Description</span>
              </label>
              <textarea 
                id="description"
                name="description"
                value={formData.description}
                onChange={handleChange}
                placeholder="A compelling, short biography or review of their style and content worth following..."
                className="input-field"
              />
            </div>

            <div className="form-actions-row">
              <Link to="/" className="btn btn-secondary" style={{ flex: 1 }}>
                Cancel
              </Link>
              <button 
                type="submit" 
                className="btn btn-primary" 
                style={{ flex: 1 }}
                disabled={loading}
              >
                <PlusCircle size={18} />
                <span>{loading ? 'Registering...' : 'Register Profile'}</span>
              </button>
            </div>
          </form>
        </div>

        {/* Right Side: Real-Time Live Preview */}
        <div className="preview-sidebar">
          <h4 className="preview-title">
            <Sparkles size={16} className="animate-pulse" style={{ color: 'hsl(var(--primary))' }} />
            <span>Live Card Preview</span>
          </h4>
          <div className="preview-wrapper">
            <CreatorCard creator={previewCreator} />
          </div>
        </div>
      </div>
    </section>
  );
}
