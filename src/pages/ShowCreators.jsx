import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { supabase } from '../client';
import CreatorCard, { detectPlatform } from '../components/CreatorCard';
import { Search, PlusCircle, Compass, Sparkles, AlertCircle, Loader } from 'lucide-react';

export default function ShowCreators() {
  const [creators, setCreators] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');

  useEffect(() => {
    fetchCreators();
  }, []);

  const fetchCreators = async () => {
    try {
      setLoading(true);
      // Fetch all creators ordered by creation time (newest first)
      let { data, error } = await supabase
        .from('creators')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) throw error;

      // Auto-seeder: if your live Supabase creators table is completely empty, 
      // seed it with 6 premium US influencers immediately!
      if (!data || data.length === 0) {
        console.log("Database table is empty. Auto-seeding 6 elite USA influencers...");
        const SEED_DATA = [
          {
            name: "MrBeast (Jimmy Donaldson)",
            url: "https://www.youtube.com/@MrBeast",
            description: "Pioneering highly popular stunt challenges, philanthropic giveaways, and massive-scale entertaining spectacles.",
            imageURL: "https://images.unsplash.com/photo-1560169897-fc0cdbdfa4d5?auto=format&fit=crop&w=800&q=80"
          },
          {
            name: "Mark Rober",
            url: "https://www.youtube.com/@MarkRober",
            description: "Former NASA and Apple engineer creating highly engaging science experiments and creative DIY engineering lessons.",
            imageURL: "https://images.unsplash.com/photo-1581092921461-eab62e97a780?auto=format&fit=crop&w=800&q=80"
          },
          {
            name: "Zach King",
            url: "https://www.tiktok.com/@zachking",
            description: "Master filmmaker and digital illusionist known for mind-bending, magical video transition effects on TikTok and YouTube.",
            imageURL: "https://images.unsplash.com/photo-1536240478700-b869070f9279?auto=format&fit=crop&w=800&q=80"
          },
          {
            name: "Lex Fridman",
            url: "https://www.youtube.com/@lexfridman",
            description: "AI research scientist at MIT hosting deep, long-form podcast conversations with leading minds in science, technology, and philosophy.",
            imageURL: "https://images.unsplash.com/photo-1511512578047-dfb367046420?auto=format&fit=crop&w=800&q=80"
          },
          {
            name: "Charli D'Amelio",
            url: "https://www.tiktok.com/@charlidamelio",
            description: "A leading American social media dancer and pop culture figure, recognized as one of the most followed stars on TikTok.",
            imageURL: "https://images.unsplash.com/photo-1518837695005-2083093ee35b?auto=format&fit=crop&w=800&q=80"
          },
          {
            name: "Marques Brownlee (MKBHD)",
            url: "https://www.youtube.com/@mkbhd",
            description: "One of the most trusted technology reviewers in the USA, evaluating the latest consumer electronics, smartphones, and electric vehicles.",
            imageURL: "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=800&q=80"
          }
        ];

        const { error: seedError } = await supabase
          .from('creators')
          .insert(SEED_DATA);

        if (!seedError) {
          // Fetch again to pull seeded records with their generated DB IDs
          const { data: seededData } = await supabase
            .from('creators')
            .select('*')
            .order('created_at', { ascending: false });
          data = seededData || SEED_DATA;
        } else {
          console.error("Failed to seed database:", seedError.message);
        }
      }

      setCreators(data || []);
    } catch (err) {
      console.error('Error fetching creators:', err.message);
    } finally {
      setLoading(false);
    }
  };

  // Filter logic based on search query and category
  const filteredCreators = creators.filter(c => {
    const matchesSearch = 
      c.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
      (c.description && c.description.toLowerCase().includes(searchQuery.toLowerCase()));

    const platformInfo = detectPlatform(c.url);
    const matchesCategory = selectedCategory === 'all' || platformInfo.name === selectedCategory;

    return matchesSearch && matchesCategory;
  });

  const categories = [
    { value: 'all', label: 'All Platforms' },
    { value: 'youtube', label: 'YouTube' },
    { value: 'twitch', label: 'Twitch' },
    { value: 'tiktok', label: 'TikTok' },
    { value: 'instagram', label: 'Instagram' },
    { value: 'podcast', label: 'Podcasts' },
    { value: 'other', label: 'Other Web' }
  ];

  return (
    <section className="show-creators-container">
      {/* Hero Header */}
      <div className="hero-section">
        <h1 className="hero-title">
          Explore the <span>Creatorverse</span>
        </h1>
        <p className="hero-subtitle">
          A premium directory of elite content creators, streamers, podcast hosts, and digital innovators. Discover their channels and curate your favorites.
        </p>
        <Link to="/new" className="btn btn-primary">
          <PlusCircle size={18} />
          <span>Add New Creator</span>
        </Link>
      </div>

      {/* Search, Filter, and Controls Panel */}
      <div className="controls-panel">
        <div className="controls-row">
          <div className="search-wrapper">
            <Search className="search-icon" size={18} />
            <input 
              type="text" 
              placeholder="Search by creator name or keyword..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="search-input"
            />
          </div>

          <div className="creators-count">
            {!loading && (
              <span>
                {filteredCreators.length} of {creators.length} Creator{creators.length !== 1 ? 's' : ''} Listed
              </span>
            )}
          </div>
        </div>

        <div className="filter-group">
          {categories.map((cat) => (
            <button
              key={cat.value}
              onClick={() => setSelectedCategory(cat.value)}
              className={`filter-badge ${selectedCategory === cat.value ? 'active' : ''}`}
            >
              {cat.label}
            </button>
          ))}
        </div>
      </div>

      {/* Main Grid View */}
      {loading ? (
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', minHeight: '300px', gap: '1rem' }}>
          <Loader size={48} className="animate-spin" style={{ color: 'hsl(var(--primary))' }} />
          <p style={{ color: 'hsl(var(--text-muted))', fontSize: '1.1rem', fontWeight: 500 }}>Synchronizing with database...</p>
        </div>
      ) : filteredCreators.length > 0 ? (
        <div className="creators-grid">
          {filteredCreators.map((creator) => (
            <CreatorCard key={creator.id} creator={creator} />
          ))}
        </div>
      ) : (
        /* Empty State */
        <div className="empty-state">
          <AlertCircle size={48} className="empty-icon" />
          <h3 className="empty-title">No Creators Found</h3>
          <p className="empty-desc">
            {creators.length === 0 
              ? "Your Creatorverse is currently empty. Be the first to add an elite content creator to the database!"
              : "We couldn't find any creators matching your current search criteria or category filter."}
          </p>
          {creators.length === 0 ? (
            <Link to="/new" className="btn btn-primary">
              <PlusCircle size={18} />
              <span>Create Initial Entry</span>
            </Link>
          ) : (
            <button 
              onClick={() => { setSearchQuery(''); setSelectedCategory('all'); }} 
              className="btn btn-secondary"
            >
              <Compass size={18} />
              <span>Reset Filters</span>
            </button>
          )}
        </div>
      )}
    </section>
  );
}
