import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { supabase } from '../client';
import { detectPlatform } from '../components/CreatorCard';
import { ArrowLeft, Edit, Trash2, ExternalLink, Loader, ShieldAlert, Sparkles } from 'lucide-react';

export default function ViewCreator() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [creator, setCreator] = useState(null);
  const [loading, setLoading] = useState(true);
  const [showConfirmDelete, setShowConfirmDelete] = useState(false);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    fetchCreator();
  }, [id]);

  const fetchCreator = async () => {
    try {
      setLoading(true);
      const { data, error } = await supabase
        .from('creators')
        .select('*')
        .eq('id', id)
        .single();

      if (error) throw error;
      setCreator(data);
    } catch (err) {
      console.error('Error fetching creator:', err.message);
      // Redirect home if creator not found
      navigate('/');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async () => {
    try {
      setDeleting(true);
      const { error } = await supabase
        .from('creators')
        .delete()
        .eq('id', id);

      if (error) throw error;
      navigate('/');
    } catch (err) {
      console.error('Error deleting creator:', err.message);
      setDeleting(false);
      setShowConfirmDelete(false);
    }
  };

  if (loading) {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', minHeight: '400px', gap: '1rem' }}>
        <Loader size={48} className="animate-spin" style={{ color: 'hsl(var(--primary))' }} />
        <p style={{ color: 'hsl(var(--text-muted))', fontSize: '1.1rem', fontWeight: 500 }}>Retrieving profile dossier...</p>
      </div>
    );
  }

  if (!creator) return null;

  const platform = detectPlatform(creator.url);
  const displayImage = creator.imageURL && creator.imageURL.trim() !== '' 
    ? creator.imageURL 
    : 'https://images.unsplash.com/photo-1579546929518-9e396f3cc809?auto=format&fit=crop&w=800&q=80';

  return (
    <section className="view-creator-page">
      {/* Back navigation */}
      <div style={{ marginBottom: '2rem' }}>
        <Link to="/" className="btn btn-secondary btn-sm" style={{ display: 'inline-flex', padding: '0.6rem 1.2rem', gap: '0.4rem' }}>
          <ArrowLeft size={16} />
          <span>Back to Portal</span>
        </Link>
      </div>

      <div className="detail-container">
        {/* Left Side: Avatar/Image display */}
        <div className="detail-media">
          <img 
            src={displayImage} 
            alt={creator.name} 
            className="detail-img"
            onError={(e) => {
              e.target.src = 'https://images.unsplash.com/photo-1579546929518-9e396f3cc809?auto=format&fit=crop&w=800&q=80';
            }}
          />
        </div>

        {/* Right Side: Informational profile */}
        <div className="detail-info-card">
          <div className="detail-header">
            <div className={`platform-badge detail-platform-badge platform-${platform.name}`}>
              {platform.icon}
              <span>{platform.label}</span>
            </div>
            <h2 className="detail-name">{creator.name}</h2>
          </div>

          <div style={{ marginBottom: '2.5rem' }}>
            <h4 className="detail-desc-heading">Dossier / Overview</h4>
            <p className="detail-desc">
              {creator.description || "This creator has no description provided. You can edit this profile to add a descriptive overview outlining their core focus, stream schedules, or specialized content."}
            </p>
          </div>

          {/* Action Footer */}
          <div className="detail-actions">
            <a 
              href={creator.url} 
              target="_blank" 
              rel="noopener noreferrer" 
              className="btn btn-primary"
              style={{ flex: '1', minWidth: '160px' }}
            >
              <ExternalLink size={18} />
              <span>Launch Channel</span>
            </a>

            <div className="detail-crud-group">
              <Link to={`/edit/${creator.id}`} className="btn btn-secondary" title="Edit dossier">
                <Edit size={18} />
                <span>Edit</span>
              </Link>
              
              <button 
                onClick={() => setShowConfirmDelete(true)} 
                className="btn btn-danger"
                title="Delete creator"
              >
                <Trash2 size={18} />
                <span>Delete</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Delete Confirmation Modal Overlay */}
      {showConfirmDelete && (
        <div className="dialog-overlay">
          <div className="dialog-box">
            <div className="dialog-icon">
              <ShieldAlert size={36} />
            </div>
            <h3 className="dialog-title">Confirm Deletion</h3>
            <p className="dialog-desc">
              Are you absolute sure you want to permanently erase <strong>{creator.name}</strong> from the Creatorverse directory? This transaction cannot be undone.
            </p>
            <div className="dialog-actions">
              <button 
                onClick={() => setShowConfirmDelete(false)} 
                className="btn btn-secondary"
                disabled={deleting}
              >
                Cancel
              </button>
              <button 
                onClick={handleDelete} 
                className="btn btn-danger"
                style={{ padding: '0.75rem 2rem' }}
                disabled={deleting}
              >
                {deleting ? 'Erasing...' : 'Confirm Erase'}
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
