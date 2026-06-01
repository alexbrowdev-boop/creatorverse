import { createClient } from '@supabase/supabase-js';

const URL = import.meta.env.VITE_SUPABASE_URL;
const API_KEY = import.meta.env.VITE_SUPABASE_ANON_KEY;

// Check if valid credentials are provided
const isSupabaseConfigured = 
  URL && 
  API_KEY && 
  URL !== 'YOUR_SUPABASE_PROJECT_URL' && 
  API_KEY !== 'YOUR_SUPABASE_ANON_KEY';

// Database Mode Switcher
export const getDbMode = () => {
  return localStorage.getItem("creatorverse_db_mode") || "local";
};

export const setDbMode = (mode) => {
  localStorage.setItem("creatorverse_db_mode", mode);
  window.location.reload(); // Reload to apply client changes
};

/**
 * Creates a beautiful local storage mock client that fully mimics 
 * Supabase query builders (select, eq, order, single, insert, update, delete, .then await structure)
 */
function createMockClient() {
  console.log(
    "%c💾 Creatorverse: Running in Local Storage Mode! Pre-seeded US influencers loaded.",
    "color: #3b82f6; font-weight: bold; font-size: 14px; background: #0f172a; padding: 6px 12px; border-radius: 8px; border: 1px solid #3b82f6;"
  );

  const SEED_DATA = [
    {
      id: 1,
      name: "MrBeast (Jimmy Donaldson)",
      url: "https://www.youtube.com/@MrBeast",
      description: "Pioneering highly popular stunt challenges, philanthropic giveaways, and massive-scale entertaining spectacles.",
      imageURL: "https://images.unsplash.com/photo-1560169897-fc0cdbdfa4d5?auto=format&fit=crop&w=800&q=80",
      created_at: new Date(Date.now() - 60000).toISOString()
    },
    {
      id: 2,
      name: "Mark Rober",
      url: "https://www.youtube.com/@MarkRober",
      description: "Former NASA and Apple engineer creating highly engaging science experiments and creative DIY engineering lessons.",
      imageURL: "https://images.unsplash.com/photo-1581092921461-eab62e97a780?auto=format&fit=crop&w=800&q=80",
      created_at: new Date(Date.now() - 50000).toISOString()
    },
    {
      id: 3,
      name: "Zach King",
      url: "https://www.tiktok.com/@zachking",
      description: "Master filmmaker and digital illusionist known for mind-bending, magical video transition effects on TikTok and YouTube.",
      imageURL: "https://images.unsplash.com/photo-1536240478700-b869070f9279?auto=format&fit=crop&w=800&q=80",
      created_at: new Date(Date.now() - 40000).toISOString()
    },
    {
      id: 4,
      name: "Lex Fridman",
      url: "https://www.youtube.com/@lexfridman",
      description: "AI research scientist at MIT hosting deep, long-form podcast conversations with leading minds in science, technology, and philosophy.",
      imageURL: "https://images.unsplash.com/photo-1511512578047-dfb367046420?auto=format&fit=crop&w=800&q=80",
      created_at: new Date(Date.now() - 30000).toISOString()
    },
    {
      id: 5,
      name: "Charli D'Amelio",
      url: "https://www.tiktok.com/@charlidamelio",
      description: "A leading American social media dancer and pop culture figure, recognized as one of the most followed stars on TikTok.",
      imageURL: "https://images.unsplash.com/photo-1518837695005-2083093ee35b?auto=format&fit=crop&w=800&q=80",
      created_at: new Date(Date.now() - 20000).toISOString()
    },
    {
      id: 6,
      name: "Marques Brownlee (MKBHD)",
      url: "https://www.youtube.com/@mkbhd",
      description: "One of the most trusted technology reviewers in the USA, evaluating the latest consumer electronics, smartphones, and electric vehicles.",
      imageURL: "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=800&q=80",
      created_at: new Date(Date.now() - 10000).toISOString()
    }
  ];

  if (!localStorage.getItem("creatorverse_creators")) {
    localStorage.setItem("creatorverse_creators", JSON.stringify(SEED_DATA));
  }

  const getCreators = () => JSON.parse(localStorage.getItem("creatorverse_creators") || "[]");
  const saveCreators = (data) => localStorage.setItem("creatorverse_creators", JSON.stringify(data));

  const queryBuilder = (tableName) => {
    let currentData = getCreators();
    let filterField = null;
    let filterValue = null;
    let isSingle = false;
    let isDelete = false;
    let isUpdate = false;
    let updatePayload = null;

    const builder = {
      select: (fields) => {
        return builder;
      },
      order: (column, { ascending = true } = {}) => {
        currentData.sort((a, b) => {
          const valA = a[column];
          const valB = b[column];
          if (valA < valB) return ascending ? -1 : 1;
          if (valA > valB) return ascending ? 1 : -1;
          return 0;
        });
        return builder;
      },
      eq: (field, value) => {
        filterField = field;
        filterValue = value;
        return builder;
      },
      single: () => {
        isSingle = true;
        return builder;
      },
      insert: (payload) => {
        const creators = getCreators();
        const records = Array.isArray(payload) ? payload : [payload];
        const newRecords = records.map(r => {
          const id = creators.length > 0 ? Math.max(...creators.map(c => c.id)) + 1 : 1;
          return {
            id,
            created_at: new Date().toISOString(),
            ...r
          };
        });
        const updatedList = [...creators, ...newRecords];
        saveCreators(updatedList);
        currentData = newRecords;
        return builder;
      },
      update: (payload) => {
        isUpdate = true;
        updatePayload = payload;
        return builder;
      },
      delete: () => {
        isDelete = true;
        return builder;
      },
      then: (onfulfilled, onrejected) => {
        try {
          let creators = getCreators();
          
          if (isDelete) {
            if (filterField && filterValue !== undefined) {
              creators = creators.filter(c => String(c[filterField]) !== String(filterValue));
              saveCreators(creators);
              currentData = [];
            }
          } else if (isUpdate && updatePayload) {
            if (filterField && filterValue !== undefined) {
              creators = creators.map(c => {
                if (String(c[filterField]) === String(filterValue)) {
                  return { ...c, ...updatePayload };
                }
                return c;
              });
              saveCreators(creators);
              currentData = creators.filter(c => String(c[filterField]) === String(filterValue));
            }
          } else {
            if (filterField && filterValue !== undefined) {
              currentData = currentData.filter(c => String(c[filterField]) === String(filterValue));
            }
          }

          let responseData = currentData;
          if (isSingle) {
            responseData = currentData.length > 0 ? currentData[0] : null;
          }

          return Promise.resolve({ data: responseData, error: null }).then(onfulfilled, onrejected);
        } catch (err) {
          return Promise.resolve({ data: null, error: err }).then(onfulfilled, onrejected);
        }
      }
    };

    return builder;
  };

  return {
    from: (tableName) => {
      if (tableName !== "creators") {
        throw new Error("Only 'creators' table is supported in local storage mock.");
      }
      return queryBuilder(tableName);
    }
  };
}

// Select client based on user toggle
const useRealSupabase = getDbMode() === "supabase" && isSupabaseConfigured;

export const supabase = useRealSupabase
  ? createClient(URL, API_KEY)
  : createMockClient();
