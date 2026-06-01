import React from 'react';
import { Link } from 'react-router-dom';
import { ExternalLink, Info, Edit, Radio, Globe, Video } from 'lucide-react';

// Custom inline SVG Brand Icons to avoid package export issues
const YoutubeIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M2.5 17a24.12 24.12 0 0 1 0-10 2 2 0 0 1 1.4-1.4 49.56 49.56 0 0 1 16.2 0A2 2 0 0 1 21.5 7a24.12 24.12 0 0 1 0 10 2 2 0 0 1-1.4 1.4 49.55 49.55 0 0 1-16.2 0A2 2 0 0 1 2.5 17" />
    <polygon points="10 15 15 12 10 9" fill="currentColor" />
  </svg>
);

const TwitchIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M21 2H3v16h5v4l4-4h5l4-4V2zm-10 9H9V6h2v5zm4 0h-2V6h2v5z" />
  </svg>
);

const InstagramIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
    <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
    <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
  </svg>
);

// Platform detector
export const detectPlatform = (url) => {
  if (!url) return { name: 'other', label: 'Web', icon: <Globe size={14} /> };
  const lowerUrl = url.toLowerCase();
  if (lowerUrl.includes('youtube.com') || lowerUrl.includes('youtu.be')) {
    return { name: 'youtube', label: 'YouTube', icon: <YoutubeIcon /> };
  }
  if (lowerUrl.includes('twitch.tv')) {
    return { name: 'twitch', label: 'Twitch', icon: <TwitchIcon /> };
  }
  if (lowerUrl.includes('tiktok.com')) {
    return { name: 'tiktok', label: 'TikTok', icon: <Video size={14} /> };
  }
  if (lowerUrl.includes('instagram.com')) {
    return { name: 'instagram', label: 'Instagram', icon: <InstagramIcon /> };
  }
  if (lowerUrl.includes('spotify.com') || lowerUrl.includes('podcast') || lowerUrl.includes('apple.com')) {
    return { name: 'podcast', label: 'Podcast', icon: <Radio size={14} /> };
  }
  return { name: 'other', label: 'Web', icon: <Globe size={14} /> };
};

export default function CreatorCard({ creator }) {
  const { id, name, url, description, imageURL } = creator;
  
  const platform = detectPlatform(url);
  
  const displayImage = imageURL && imageURL.trim() !== '' 
    ? imageURL 
    : 'https://images.unsplash.com/photo-1579546929518-9e396f3cc809?auto=format&fit=crop&w=800&q=80';

  return (
    <article className="creator-card">
      <div className="card-header-media">
        <img 
          src={displayImage} 
          alt={name} 
          className="card-banner"
          onError={(e) => {
            e.target.src = 'https://images.unsplash.com/photo-1579546929518-9e396f3cc809?auto=format&fit=crop&w=800&q=80';
          }}
        />
        <div className={`platform-badge platform-${platform.name}`}>
          {platform.icon}
          <span>{platform.label}</span>
        </div>
      </div>
      
      <div className="card-content">
        <h3 className="card-title" title={name}>{name}</h3>
        <p className="card-desc">{description || 'No description provided.'}</p>
        
        <div className="card-footer">
          <div className="card-links">
            <a 
              href={url} 
              target="_blank" 
              rel="noopener noreferrer" 
              className="btn btn-secondary btn-sm"
              title="Visit Channel"
            >
              <ExternalLink size={14} />
              <span>Visit</span>
            </a>
            
            <Link 
              to={`/view/${id}`} 
              className="btn btn-primary btn-sm"
              title="View full profile"
            >
              <Info size={14} />
              <span>Details</span>
            </Link>
          </div>
          
          <Link 
            to={`/edit/${id}`} 
            className="quick-edit-btn"
            title="Edit creator"
          >
            <Edit size={16} />
          </Link>
        </div>
      </div>
    </article>
  );
}
