import React, { useState, useEffect } from 'react';
import { Search, Home, Map, User, Star, Check, X, Menu, ShieldAlert, Plus, Trash2 } from 'lucide-react';
import { initializeApp } from 'firebase/app';
import { getAuth, signInAnonymously, onAuthStateChanged } from 'firebase/auth';
import { getFirestore, collection, onSnapshot, addDoc, deleteDoc, doc } from 'firebase/firestore';

const firebaseConfig = {
  apiKey: "AIzaSyDUuHQG5moic72xBlVplx5QXTG9N72Ar00",
  authDomain: "accomodation-app-b0664.firebaseapp.com",
  projectId: "accomodation-app-b0664",
  storageBucket: "accomodation-app-b0664.firebasestorage.app",
  messagingSenderId: "984247324095",
  appId: "1:984247324095:web:14a25ef8bc56bd7db9250a",
  measurementId: "G-BHQ5FZT9KF"
};

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);

const defaultListings = [
  {
    title: 'Emergency Shelter Space - Women Only',
    location: 'Port Harcourt, Nigeria',
    type: 'Shared Space',
    host: 'SafeHaven NGO',
    rating: 4.9,
    condition: 'Strictly for women in emergency transit. Max stay 3 nights.',
    description: 'Safe, communal sleeping area managed by our organization.',
    image: 'https://placehold.co/600x400/f4a261/ffffff?text=Safe+Space',
    amenities: ['Security', 'Meals provided', 'Showers'],
    availableDates: 'Always open',
    tags: ['Emergency', 'Women Only'],
    createdAt: Date.now()
  }
];

const App = () => {
  const [user, setUser] = useState(null);
  const [listings, setListings] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    signInAnonymously(auth).catch(console.error);
    const unsubAuth = onAuthStateChanged(auth, setUser);
    return () => unsubAuth();
  }, []);

  useEffect(() => {
    if (!user) return;
    const listingsRef = collection(db, 'listings');
    const unsubscribe = onSnapshot(listingsRef, async (snapshot) => {
      const fetched = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      if (fetched.length === 0) {
        for (const item of defaultListings) await addDoc(listingsRef, item);
      } else {
        setListings(fetched.sort((a, b) => b.createdAt - a.createdAt));
        setLoading(false);
      }
    });
    return () => unsubscribe();
  }, [user]);

  const addListing = async () => {
    if (!user) return;
    await addDoc(collection(db, 'listings'), {
      title: 'New Free Room',
      location: 'Lagos, Nigeria',
      type: 'Private Room',
      host: 'Anonymous User',
      rating: 5.0,
      condition: 'Must be clean.',
      description: 'A newly added free room.',
      image: 'https://placehold.co/600x400/2a9d8f/ffffff?text=New+Room',
      amenities: ['Wifi'],
      availableDates: 'Anytime',
      tags: ['New'],
      userId: user.uid,
      createdAt: Date.now()
    });
  };

  const deleteListing = async (id) => {
    if (user) await deleteDoc(doc(db, 'listings', id));
  };

  return (
    <div className="min-h-screen bg-gray-50 p-8 font-sans">
      <div className="max-w-4xl mx-auto">
        <header className="flex justify-between items-center mb-8 bg-white p-4 rounded-xl shadow-sm border border-gray-200">
          <h1 className="text-2xl font-bold text-blue-600 flex items-center gap-2"><Home /> ShelterShare</h1>
          <button onClick={addListing} className="bg-blue-600 text-white px-4 py-2 rounded-lg font-bold flex items-center gap-2"><Plus size={18}/> Offer Space</button>
        </header>

        {loading ? <p className="text-center text-gray-500">Loading database...</p> : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {listings.map(listing => (
              <div key={listing.id} className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden relative">
                <img src={listing.image} alt={listing.title} className="w-full h-48 object-cover" />
                {user && listing.userId === user.uid && (
                  <button onClick={() => deleteListing(listing.id)} className="absolute top-2 right-2 bg-red-500 text-white p-2 rounded-full shadow"><Trash2 size={16}/></button>
                )}
                <div className="p-4">
                  <span className="bg-green-100 text-green-800 text-xs font-bold px-2 py-1 rounded-full">FREE</span>
                  <h2 className="text-lg font-bold mt-2">{listing.location}</h2>
                  <p className="text-gray-600 text-sm mb-2">{listing.title} · {listing.type}</p>
                  <div className="bg-orange-50 border border-orange-100 p-2 rounded-lg flex gap-2 items-start mt-4">
                    <ShieldAlert size={16} className="text-orange-600 shrink-0 mt-0.5" />
                    <p className="text-xs text-orange-800 font-medium">{listing.condition}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default App;