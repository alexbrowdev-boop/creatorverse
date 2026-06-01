import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { supabase } from '../client';
import CreatorCard from '../components/CreatorCard';
import { Save, ArrowLeft, Sparkles, User, Link2, FileText, ImageIcon, Loader, ShieldAlert } from 'lucide-react';

export default function EditCreator() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    name: '',
    url: '',
    description: '',
    imageURL: ''
  });
  const [fetching, setFetching] = useState(true);
  const [updating, setUpdating] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchCreator();
  }, [id]);

  const fetchCreator = async () => {
    try {
      setFetching(true);
      const { data, error: fetchError } = await supabase
        .from('creators')
        .select('*')
        .eq('id', id)
        .single();

      if (fetchError) throw fetchError;
      
      setFormData({
        name: data.name || '',
        url: data.url || '',
        description: data.description || '',
        imageURL: data.imageURL || ''
      });
    } catch (err) {
      console.error('Error fetching creator:', err.message);
      navigate('/');
    } finally {
      setFetching(false);
    }
  };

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
      setUpdating(true);
      const { error: updateError } = await supabase
        .from('creators')
        .update({
          name: formData.name.trim(),
          url: formData.url.trim(),
          description: formData.description.trim(),
          imageURL: formData.imageURL.trim()
        })
        .eq('id', id);

      if (updateError) throw updateError;
      navigate(`/view/${id}`);
    } catch (err) {
      console.error('Error updating creator:', err.message);
      setError(err.message || 'An error occurred while saving creator edits.');
    } finally {
      setUpdating(false);
    }
  };

  // Mock creator object for real-time live preview
  const previewCreator = {
    id: Number(id) || 999,
    name: formData.name.trim() || 'Creator Name Preview',
    url: formData.url.trim() || 'https://youtube.com',
    description: formData.description.trim() || 'Provide a beautiful overview of their specialty, content channels, or schedules to populate this card card preview.',
    imageURL: formData.imageURL.trim()
  };

  if (fetching) {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', minHeight: '400px', gap: '1rem' }}>
        <Loader size={48} className="animate-spin" style={{ color: 'hsl(var(--primary))' }} />
        <p style={{ color: 'hsl(var(--text-muted))', fontSize: '1.1rem', fontWeight: 500 }}>Retrieving profile data...</p>
      </div>
    );
  }

  return (
    <section className="edit-creator-page">
      {/* Back link */}
      <div style={{ marginBottom: '2rem' }}>
        <Link to={`/view/${id}`} className="btn btn-secondary btn-sm" style={{ display: 'inline-flex', padding: '0.6rem 1.2rem', gap: '0.4rem' }}>
          <ArrowLeft size={16} />
          <span>Back to Dossier</span>
        </Link>
      </div>

      <div className="form-page-layout">
        {/* Left Side: Edit Form */}
        <div className="form-card">
          <h2 className="form-heading">Edit Dossier</h2>
          <p className="form-subheading">
            Modify the metadata or links for this registered creator profile. Save changes below.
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
              <Link to={`/view/${id}`} className="btn btn-secondary" style={{ flex: 1 }}>
                Cancel
              </Link>
              <button 
                type="submit" 
                className="btn btn-primary" 
                style={{ flex: 1 }}
                disabled={updating}
              >
                <Save size={18} />
                <span>{updating ? 'Saving...' : 'Save Dossier'}</span>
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
