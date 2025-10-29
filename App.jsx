// frontend/src/App.jsx
import React, { useState, useEffect, useRef } from 'react';
import { Camera, Palette, Calendar, MessageSquare, LogOut, Download, Upload, Send, Sparkles, ShoppingBag } from 'lucide-react';
import axios from 'axios';

// API Configuration with fallback
const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';
axios.defaults.baseURL = API_URL;

// Add axios interceptor for better error handling
axios.interceptors.response.use(
  response => response,
  error => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.reload();
    }
    return Promise.reject(error);
  }
);

const getAuthHeader = () => {
  const token = localStorage.getItem('token');
  return token ? { Authorization: `Bearer ${token}` } : {};
};

// Test API connection on load
const testAPIConnection = async () => {
  try {
    const response = await axios.get('/health');
    console.log('✅ API Connection Successful:', response.data);
    return true;
  } catch (error) {
    console.error('❌ API Connection Failed:', error.message);
    console.error('Make sure backend server is running on http://localhost:5000');
    return false;
  }
};

export default function App() {
  const [currentPage, setCurrentPage] = useState('home');
  const [user, setUser] = useState(null);
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [authMode, setAuthMode] = useState('login');
  const [loading, setLoading] = useState(true);
  const [apiConnected, setApiConnected] = useState(false);

  useEffect(() => {
    const initialize = async () => {
      // Test API connection
      const connected = await testAPIConnection();
      setApiConnected(connected);

      // Load user from localStorage
      const token = localStorage.getItem('token');
      const savedUser = localStorage.getItem('user');
      
      if (token && savedUser) {
        setUser(JSON.parse(savedUser));
      }
      setLoading(false);
    };

    initialize();
  }, []);

  const handleLogin = async (email, password) => {
    try {
      const response = await axios.post('/auth/login', { email, password });
      
      if (response.data.success) {
        const { token, user: userData } = response.data;
        localStorage.setItem('token', token);
        localStorage.setItem('user', JSON.stringify(userData));
        setUser(userData);
        setShowAuthModal(false);
        alert('Login successful!');
      }
    } catch (error) {
      alert(error.response?.data?.message || 'Login failed. Please try again.');
    }
  };

  const handleRegister = async (name, email, password) => {
    try {
      const response = await axios.post('/auth/register', { name, email, password });
      
      if (response.data.success) {
        alert('Registration successful! Please login.');
        setAuthMode('login');
      }
    } catch (error) {
      alert(error.response?.data?.message || 'Registration failed. Please try again.');
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setUser(null);
    setCurrentPage('home');
    alert('Logged out successfully!');
  };

  const saveUserData = async (data) => {
    try {
      await axios.put('/auth/update-data', data, {
        headers: getAuthHeader()
      });
      
      const updatedUser = { ...user, data: { ...user.data, ...data } };
      setUser(updatedUser);
      localStorage.setItem('user', JSON.stringify(updatedUser));
    } catch (error) {
      console.error('Error saving user data:', error);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-purple-50 via-pink-50 to-blue-50">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-b-4 border-purple-600 mx-auto mb-4"></div>
          <p className="text-gray-600 text-lg">Loading FashIntel...</p>
        </div>
      </div>
    );
  }

  // Show API connection warning
  if (!apiConnected) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-purple-50 via-pink-50 to-blue-50 p-6">
        <div className="bg-white rounded-2xl shadow-2xl p-8 max-w-md text-center">
          <div className="text-red-500 text-6xl mb-4">⚠️</div>
          <h2 className="text-2xl font-bold text-gray-800 mb-4">Backend Server Not Running</h2>
          <p className="text-gray-600 mb-6">
            Please start the backend server before using FashIntel.
          </p>
          <div className="bg-gray-100 rounded-lg p-4 mb-6 text-left">
            <p className="text-sm font-mono text-gray-700">
              cd backend<br/>
              npm run dev
            </p>
          </div>
          <button 
            onClick={() => window.location.reload()}
            className="px-6 py-3 bg-gradient-to-r from-purple-600 to-pink-600 text-white rounded-lg font-medium hover:shadow-lg transition"
          >
            Retry Connection
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-pink-50 to-blue-50">
      <header className="bg-white/80 backdrop-blur-md shadow-lg sticky top-0 z-50">
        <nav className="container mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center space-x-8">
            <h1 className="text-3xl font-bold bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent cursor-pointer" onClick={() => setCurrentPage('home')}>
              FashIntel
            </h1>
            <div className="flex space-x-6">
              <button onClick={() => setCurrentPage('home')} className="text-gray-700 hover:text-purple-600 font-medium transition">
                Home
              </button>
              <button onClick={() => setCurrentPage('contact')} className="text-gray-700 hover:text-purple-600 font-medium transition">
                Contact
              </button>
              <button onClick={() => setCurrentPage('chatbot')} className="text-gray-700 hover:text-purple-600 font-medium transition flex items-center gap-2">
                <MessageSquare size={18} />
                AI Chatbot
              </button>
            </div>
          </div>
          <div className="flex items-center space-x-4">
            {user ? (
              <div className="flex items-center space-x-4">
                <span className="text-gray-700 font-medium">{user.name}</span>
                <button onClick={handleLogout} className="flex items-center gap-2 px-4 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600 transition">
                  <LogOut size={18} />
                  Logout
                </button>
              </div>
            ) : (
              <>
                <button onClick={() => { setAuthMode('login'); setShowAuthModal(true); }} className="px-6 py-2 text-purple-600 font-medium hover:bg-purple-50 rounded-lg transition">
                  Login
                </button>
                <button onClick={() => { setAuthMode('register'); setShowAuthModal(true); }} className="px-6 py-2 bg-gradient-to-r from-purple-600 to-pink-600 text-white rounded-lg hover:shadow-lg transition">
                  Register
                </button>
              </>
            )}
          </div>
        </nav>
      </header>

      <main>
        {currentPage === 'home' && <HomePage user={user} setCurrentPage={setCurrentPage} />}
        {currentPage === 'outfit-tryon' && <OutfitTryOn user={user} saveUserData={saveUserData} />}
        {currentPage === 'ai-analyser' && <AIAnalyser user={user} saveUserData={saveUserData} />}
        {currentPage === 'occasion-dress' && <OccasionDress user={user} saveUserData={saveUserData} />}
        {currentPage === 'contact' && <Contact />}
        {currentPage === 'chatbot' && <Chatbot user={user} />}
      </main>

      {showAuthModal && (
        <AuthModal mode={authMode} onClose={() => setShowAuthModal(false)} onLogin={handleLogin} onRegister={handleRegister} setMode={setAuthMode} />
      )}
    </div>
  );
}

function HomePage({ user, setCurrentPage }) {
  const features = [
    {
      title: 'AI Outfit Try-On',
      description: 'Upload your photo and try different outfits virtually with AI',
      icon: Camera,
      color: 'from-purple-500 to-pink-500',
      page: 'outfit-tryon'
    },
    {
      title: 'AI Body Analyser',
      description: 'Discover your body shape, skin tone, and perfect colors',
      icon: Palette,
      color: 'from-blue-500 to-cyan-500',
      page: 'ai-analyser'
    },
    {
      title: 'Occasion Dress Selector',
      description: 'Find perfect outfits for any occasion based on your body shape',
      icon: Calendar,
      color: 'from-pink-500 to-rose-500',
      page: 'occasion-dress'
    }
  ];

  const handleFeatureClick = (page) => {
    if (!user) {
      alert('Please register and login first to access this feature!');
      return;
    }
    setCurrentPage(page);
  };

  return (
    <div className="container mx-auto px-6 py-12">
      {user && (
        <div className="text-center mb-12 animate-fade-in">
          <h2 className="text-5xl font-bold text-gray-800 mb-3">Welcome to FashIntel</h2>
          <p className="text-2xl text-purple-600 font-semibold">{user.name}</p>
          {user.data?.bodyShape && (
            <div className="mt-4 flex justify-center gap-4">
              <span className="px-4 py-2 bg-blue-100 text-blue-700 rounded-full font-medium">
                Body Shape: {user.data.bodyShape}
              </span>
              <span className="px-4 py-2 bg-green-100 text-green-700 rounded-full font-medium">
                Skin Tone: {user.data.skinTone}
              </span>
            </div>
          )}
        </div>
      )}
      
      {!user && (
        <div className="text-center mb-16">
          <h2 className="text-5xl font-bold text-gray-800 mb-4">Transform Your Fashion Experience</h2>
          <p className="text-xl text-gray-600">AI-powered fashion analysis and virtual try-on</p>
        </div>
      )}

      <div className="grid md:grid-cols-3 gap-8 mt-16">
        {features.map((feature, idx) => (
          <div 
            key={idx} 
            onClick={() => handleFeatureClick(feature.page)} 
            className="bg-white rounded-2xl shadow-xl hover:shadow-2xl transition-all duration-300 cursor-pointer transform hover:-translate-y-2 overflow-hidden group"
          >
            <div className={`h-40 bg-gradient-to-br ${feature.color} flex items-center justify-center transition-transform group-hover:scale-110`}>
              <feature.icon size={72} className="text-white" />
            </div>
            <div className="p-6">
              <h3 className="text-2xl font-bold text-gray-800 mb-3">{feature.title}</h3>
              <p className="text-gray-600 leading-relaxed">{feature.description}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function OutfitTryOn({ user, saveUserData }) {
  const [userPhoto, setUserPhoto] = useState(null);
  const [outfitPhoto, setOutfitPhoto] = useState(null);
  const [selectedPart, setSelectedPart] = useState('full');
  const [result, setResult] = useState(null);
  const [isProcessing, setIsProcessing] = useState(false);

  const handleUserPhotoUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => setUserPhoto(reader.result);
      reader.readAsDataURL(file);
    }
  };

  const handleOutfitPhotoUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => setOutfitPhoto(reader.result);
      reader.readAsDataURL(file);
    }
  };

  const handleGenerate = async () => {
    if (!userPhoto || !outfitPhoto) {
      alert('Please upload both photos!');
      return;
    }
    
    setIsProcessing(true);
    try {
      const response = await axios.post('/analysis/virtual-tryon', {
        userPhoto,
        outfitPhoto,
        selectedPart
      }, {
        headers: getAuthHeader()
      });

      if (response.data.success) {
        setResult(response.data.resultImage);
        alert('Outfit try-on complete! AI has generated your virtual try-on result.');
      }
    } catch (error) {
      alert(error.response?.data?.message || 'Error processing virtual try-on. Please ensure API keys are configured.');
    } finally {
      setIsProcessing(false);
    }
  };

  const handleDownload = () => {
    const link = document.createElement('a');
    link.href = result;
    link.download = 'fashintel-tryon-result.jpg';
    link.click();
  };

  return (
    <div className="container mx-auto px-6 py-12">
      <h2 className="text-4xl font-bold text-center mb-4 bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent">
        AI Outfit Virtual Try-On
      </h2>
      <p className="text-center text-gray-600 mb-12 flex items-center justify-center gap-2">
        <Sparkles size={20} className="text-purple-500" />
        Powered by Advanced AI Technology
      </p>
      
      <div className="bg-white rounded-2xl shadow-xl p-8 max-w-5xl mx-auto">
        <div className="grid md:grid-cols-2 gap-8 mb-8">
          <div>
            <label className="block text-lg font-semibold mb-4 text-gray-700">Your Photo</label>
            <div className="border-4 border-dashed border-purple-300 rounded-xl p-8 text-center hover:border-purple-500 transition cursor-pointer">
              <input type="file" accept="image/*" onChange={handleUserPhotoUpload} className="hidden" id="user-photo" />
              <label htmlFor="user-photo" className="cursor-pointer block">
                {userPhoto ? (
                  <img src={userPhoto} className="max-h-64 mx-auto rounded-lg shadow-lg" alt="User" />
                ) : (
                  <div>
                    <Upload className="mx-auto mb-4 text-purple-500" size={48} />
                    <p className="text-gray-600 font-medium">Click to upload your photo</p>
                    <p className="text-gray-400 text-sm mt-2">Full body photo works best</p>
                  </div>
                )}
              </label>
            </div>
          </div>
          
          <div>
            <label className="block text-lg font-semibold mb-4 text-gray-700">Outfit Photo</label>
            <div className="border-4 border-dashed border-pink-300 rounded-xl p-8 text-center hover:border-pink-500 transition cursor-pointer">
              <input type="file" accept="image/*" onChange={handleOutfitPhotoUpload} className="hidden" id="outfit-photo" />
              <label htmlFor="outfit-photo" className="cursor-pointer block">
                {outfitPhoto ? (
                  <img src={outfitPhoto} className="max-h-64 mx-auto rounded-lg shadow-lg" alt="Outfit" />
                ) : (
                  <div>
                    <Upload className="mx-auto mb-4 text-pink-500" size={48} />
                    <p className="text-gray-600 font-medium">Click to upload outfit</p>
                    <p className="text-gray-400 text-sm mt-2">Any clothing item</p>
                  </div>
                )}
              </label>
            </div>
          </div>
        </div>

        <div className="mb-8">
          <label className="block text-lg font-semibold mb-4 text-gray-700">Select Part to Change</label>
          <div className="grid grid-cols-5 gap-3">
            {['Full', 'Top', 'Bottom', 'Dress', 'Kurta'].map((part) => (
              <button 
                key={part} 
                onClick={() => setSelectedPart(part.toLowerCase())} 
                className={`py-3 rounded-lg font-medium transition-all ${
                  selectedPart === part.toLowerCase() 
                    ? 'bg-gradient-to-r from-purple-600 to-pink-600 text-white shadow-lg scale-105' 
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                {part}
              </button>
            ))}
          </div>
        </div>

        <button 
          onClick={handleGenerate} 
          disabled={isProcessing}
          className="w-full py-4 bg-gradient-to-r from-purple-600 to-pink-600 text-white rounded-xl font-bold text-lg hover:shadow-lg transition disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
        >
          {isProcessing ? (
            <>
              <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
              Processing with AI...
            </>
          ) : (
            <>
              <Sparkles size={20} />
              Generate Virtual Try-On
            </>
          )}
        </button>

        {result && (
          <div className="mt-8 text-center bg-gradient-to-br from-purple-50 to-pink-50 rounded-xl p-8">
            <h3 className="text-2xl font-bold mb-6 text-gray-800">Your AI-Generated Result</h3>
            <img src={result} className="max-h-96 mx-auto rounded-xl shadow-2xl" alt="Result" />
            <button 
              onClick={handleDownload}
              className="mt-6 px-8 py-3 bg-green-500 text-white rounded-lg font-medium hover:bg-green-600 transition flex items-center gap-2 mx-auto shadow-lg"
            >
              <Download size={20} />
              Download Image
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

function AIAnalyser({ user, saveUserData }) {
  const [photo, setPhoto] = useState(null);
  const [analysis, setAnalysis] = useState(null);
  const [isAnalysing, setIsAnalysing] = useState(false);

  const handlePhotoUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => setPhoto(reader.result);
      reader.readAsDataURL(file);
    }
  };

  const handleAnalyse = async () => {
    if (!photo) {
      alert('Please upload your full body photo!');
      return;
    }
    
    setIsAnalysing(true);
    try {
      const response = await axios.post('/analysis/body-shape', {
        imageData: photo
      }, {
        headers: getAuthHeader()
      });

      if (response.data.success) {
        setAnalysis(response.data.analysis);
        saveUserData({
          bodyShape: response.data.analysis.bodyShape,
          skinTone: response.data.analysis.skinTone,
          suitableColors: response.data.analysis.suitableColors
        });
      }
    } catch (error) {
      alert(error.response?.data?.message || 'Error analyzing. Please ensure API keys are configured.');
    } finally {
      setIsAnalysing(false);
    }
  };

  return (
    <div className="container mx-auto px-6 py-12">
      <h2 className="text-4xl font-bold text-center mb-4 bg-gradient-to-r from-blue-600 to-cyan-600 bg-clip-text text-transparent">
        AI Body Shape & Color Analyser
      </h2>
      <p className="text-center text-gray-600 mb-12 flex items-center justify-center gap-2">
        <Sparkles size={20} className="text-blue-500" />
        Powered by Google Gemini AI
      </p>
      
      <div className="bg-white rounded-2xl shadow-xl p-8 max-w-5xl mx-auto">
        <div className="mb-8">
          <label className="block text-lg font-semibold mb-4 text-gray-700">Upload Full Body Photo</label>
          <div className="border-4 border-dashed border-blue-300 rounded-xl p-12 text-center hover:border-blue-500 transition cursor-pointer">
            <input type="file" accept="image/*" onChange={handlePhotoUpload} className="hidden" id="body-photo" />
            <label htmlFor="body-photo" className="cursor-pointer block">
              {photo ? (
                <img src={photo} className="max-h-80 mx-auto rounded-lg shadow-lg" alt="Body" />
              ) : (
                <div>
                  <Upload className="mx-auto mb-4 text-blue-500" size={64} />
                  <p className="text-gray-600 text-xl font-medium">Click to upload full body photo</p>
                  <p className="text-gray-400 mt-2">Required for accurate body shape analysis</p>
                  <p className="text-red-500 text-sm mt-3 font-medium">⚠️ Please ensure photo shows full body</p>
                </div>
              )}
            </label>
          </div>
        </div>

        <button 
          onClick={handleAnalyse} 
          disabled={isAnalysing}
          className="w-full py-4 bg-gradient-to-r from-blue-600 to-cyan-600 text-white rounded-xl font-bold text-lg hover:shadow-lg transition disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
        >
          {isAnalysing ? (
            <>
              <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
              Analysing with AI...
            </>
          ) : (
            <>
              <Sparkles size={20} />
              Analyse My Body Shape & Colors
            </>
          )}
        </button>

        {analysis && (
          <div className="mt-8 space-y-6">
            <div className="bg-gradient-to-br from-blue-50 to-cyan-50 rounded-xl p-8 shadow-lg">
              <h3 className="text-3xl font-bold text-gray-800 mb-2 text-center">Your Personal Analysis</h3>
              {analysis.confidence && (
                <p className="text-center text-sm text-gray-600 mb-6">Confidence: {analysis.confidence}%</p>
              )}
              
              <div className="grid md:grid-cols-2 gap-8 mb-8">
                <div className="bg-white rounded-xl p-6 shadow">
                  <p className="text-gray-600 mb-2 text-sm uppercase tracking-wide">Body Shape</p>
                  <p className="text-4xl font-bold text-blue-600">{analysis.bodyShape}</p>
                </div>
                <div className="bg-white rounded-xl p-6 shadow">
                  <p className="text-gray-600 mb-2 text-sm uppercase tracking-wide">Skin Tone</p>
                  <p className="text-4xl font-bold text-cyan-600">{analysis.skinTone}</p>
                </div>
              </div>

              {analysis.aiAnalysis && (
                <div className="mb-8 bg-white rounded-xl p-6 shadow">
                  <p className="text-gray-600 mb-3 font-semibold text-lg">AI Analysis</p>
                  <p className="text-gray-700 leading-relaxed">{analysis.aiAnalysis}</p>
                </div>
              )}

              <div className="mb-8 bg-white rounded-xl p-6 shadow">
                <p className="text-gray-600 mb-4 font-semibold text-lg">Colors That Suit You Best</p>
                <div className="flex flex-wrap gap-3">
                  {analysis.suitableColors.map((color, idx) => (
                    <span key={idx} className="px-5 py-3 bg-gradient-to-r from-blue-100 to-cyan-100 rounded-full font-medium text-gray-800 shadow-md">
                      {color}
                    </span>
                  ))}
                </div>
              </div>

              <div className="bg-white rounded-xl p-6 shadow">
                <p className="text-gray-600 mb-3 font-semibold text-lg">About Your Body Shape</p>
                <p className="text-gray-700 leading-relaxed text-lg">{analysis.description}</p>
              </div>
            </div>

            <div className="bg-white rounded-xl p-8 shadow-lg">
              <h4 className="text-2xl font-bold text-gray-800 mb-6 text-center">Recommended Dress Types for You</h4>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-6">
                {analysis.suitableDresses.map((dress, idx) => (
                  <div key={idx} className="bg-gradient-to-br from-blue-50 to-cyan-50 border-2 border-blue-200 rounded-xl p-6 text-center hover:border-blue-400 hover:shadow-lg transition-all transform hover:scale-105">
                    <div className="text-4xl mb-3 font-bold text-blue-600">{dress.type.charAt(0)}</div>
                    <p className="font-bold text-gray-800 text-lg mb-1">{dress.type}</p>
                    <p className="text-gray-600 text-sm">{dress.desc}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function OccasionDress({ user, saveUserData }) {
  const [photo, setPhoto] = useState(null);
  const [occasion, setOccasion] = useState('');
  const [recommendations, setRecommendations] = useState(null);
  const [isSearching, setIsSearching] = useState(false);

  const occasions = ['Wedding', 'Party', 'Office', 'Casual', 'Festival', 'Date Night', 'Formal', 'Beach', 'Travel'];

  const handlePhotoUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => setPhoto(reader.result);
      reader.readAsDataURL(file);
    }
  };

  const handleFind = async () => {
    if (!photo) {
      alert('Please upload your full body photo!');
      return;
    }
    if (!occasion) {
      alert('Please select an occasion!');
      return;
    }

    setIsSearching(true);
    try {
      const response = await axios.post('/recommendations/occasion-dress', {
        occasion,
        bodyShape: user.data?.bodyShape
      }, {
        headers: getAuthHeader()
      });

      if (response.data.success) {
        setRecommendations(response.data.recommendations);
      }
    } catch (error) {
      alert(error.response?.data?.message || 'Error fetching recommendations.');
    } finally {
      setIsSearching(false);
    }
  };

  const handleShopNow = (url) => {
    window.open(url, '_blank');
  };

  return (
    <div className="container mx-auto px-6 py-12">
      <h2 className="text-4xl font-bold text-center mb-4 bg-gradient-to-r from-pink-600 to-rose-600 bg-clip-text text-transparent">
        Occasion-Based Dress Selector
      </h2>
      <p className="text-center text-gray-600 mb-12 flex items-center justify-center gap-2">
        <ShoppingBag size={20} className="text-pink-500" />
        Real Products from Top Fashion Stores
      </p>
      
      <div className="bg-white rounded-2xl shadow-xl p-8 max-w-5xl mx-auto">
        <div className="mb-8">
          <label className="block text-lg font-semibold mb-4 text-gray-700">Upload Your Full Body Photo</label>
          <div className="border-4 border-dashed border-pink-300 rounded-xl p-12 text-center hover:border-pink-500 transition cursor-pointer">
            <input type="file" accept="image/*" onChange={handlePhotoUpload} className="hidden" id="occasion-photo" />
            <label htmlFor="occasion-photo" className="cursor-pointer block">
              {photo ? (
                <img src={photo} className="max-h-80 mx-auto rounded-lg shadow-lg" alt="User" />
              ) : (
                <div>
                  <Upload className="mx-auto mb-4 text-pink-500" size={64} />
                  <p className="text-gray-600 text-xl font-medium">Click to upload your photo</p>
                  <p className="text-gray-400 mt-2">Full body photo recommended</p>
                </div>
              )}
            </label>
          </div>
        </div>

        <div className="mb-8">
          <label className="block text-lg font-semibold mb-4 text-gray-700">Select Occasion</label>
          <div className="grid grid-cols-3 gap-3">
            {occasions.map((occ) => (
              <button 
                key={occ} 
                onClick={() => setOccasion(occ)} 
                className={`py-3 px-4 rounded-lg font-medium transition-all ${
                  occasion === occ 
                    ? 'bg-gradient-to-r from-pink-600 to-rose-600 text-white shadow-lg scale-105' 
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                {occ}
              </button>
            ))}
          </div>
        </div>

        <button 
          onClick={handleFind} 
          disabled={isSearching}
          className="w-full py-4 bg-gradient-to-r from-pink-600 to-rose-600 text-white rounded-xl font-bold text-lg hover:shadow-lg transition disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
        >
          {isSearching ? (
            <>
              <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
              Finding Perfect Dresses...
            </>
          ) : (
            <>
              <ShoppingBag size={20} />
              Find Perfect Dress
            </>
          )}
        </button>

        {recommendations && (
          <div className="mt-8">
            <h3 className="text-2xl font-bold text-gray-800 mb-6 text-center">
              Recommended for {occasion} - {user.data?.bodyShape || 'Your'} Body Shape
            </h3>
            <div className="space-y-4">
              {recommendations.map((item, idx) => (
                <div key={idx} className="flex flex-col md:flex-row items-center gap-6 bg-gradient-to-r from-pink-50 to-rose-50 rounded-xl p-6 shadow-md hover:shadow-xl transition">
                  {item.image && (
                    <img 
                      src={item.image} 
                      alt={item.name}
                      className="w-32 h-48 object-cover rounded-lg shadow-lg"
                      onError={(e) => {
                        e.target.src = 'https://via.placeholder.com/128x192/ec4899/ffffff?text=Dress';
                      }}
                    />
                  )}
                  <div className="flex-1">
                    <h4 className="text-xl font-bold text-gray-800">{item.name}</h4>
                    {item.description && (
                      <p className="text-sm text-gray-600 mt-1">{item.description}</p>
                    )}
                    <div className="flex items-center gap-4 mt-2">
                      <p className="text-3xl font-bold text-pink-600">{item.price}</p>
                      <span className="px-3 py-1 bg-yellow-100 text-yellow-700 rounded-full text-sm font-medium">
                        ⭐ {item.rating}
                      </span>
                    </div>
                  </div>
                  <button 
                    onClick={() => handleShopNow(item.url)}
                    className="px-8 py-3 bg-gradient-to-r from-pink-600 to-rose-600 text-white rounded-lg font-medium hover:shadow-lg transition transform hover:scale-105 whitespace-nowrap"
                  >
                    Shop on {item.store.charAt(0).toUpperCase() + item.store.slice(1)}
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function Contact() {
  const [formData, setFormData] = useState({ name: '', email: '', message: '' });
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = () => {
    if (!formData.name || !formData.email || !formData.message) {
      alert('Please fill all fields!');
      return;
    }
    setSubmitted(true);
    setTimeout(() => {
      alert('Thank you for contacting us! We will get back to you soon.');
      setFormData({ name: '', email: '', message: '' });
      setSubmitted(false);
    }, 1000);
  };

  return (
    <div className="container mx-auto px-6 py-12">
      <h2 className="text-4xl font-bold text-center mb-4 text-gray-800">Contact Us</h2>
      <p className="text-center text-gray-600 mb-12 text-lg">We'd love to hear from you! Share your thoughts or queries.</p>
      
      <div className="bg-white rounded-2xl shadow-xl p-8 max-w-2xl mx-auto">
        <div className="space-y-6">
          <div>
            <label className="block text-gray-700 font-medium mb-2">Name</label>
            <input 
              type="text" 
              value={formData.name}
              onChange={(e) => setFormData({...formData, name: e.target.value})}
              className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:border-purple-500 focus:outline-none transition" 
              placeholder="Your name" 
            />
          </div>
          <div>
            <label className="block text-gray-700 font-medium mb-2">Email</label>
            <input 
              type="email" 
              value={formData.email}
              onChange={(e) => setFormData({...formData, email: e.target.value})}
              className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:border-purple-500 focus:outline-none transition" 
              placeholder="your@email.com" 
            />
          </div>
          <div>
            <label className="block text-gray-700 font-medium mb-2">Message</label>
            <textarea 
              value={formData.message}
              onChange={(e) => setFormData({...formData, message: e.target.value})}
              className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:border-purple-500 focus:outline-none transition h-32" 
              placeholder="What do you want to tell us?"
            ></textarea>
          </div>
          <button 
            onClick={handleSubmit}
            disabled={submitted}
            className="w-full py-4 bg-gradient-to-r from-purple-600 to-pink-600 text-white rounded-xl font-bold text-lg hover:shadow-lg transition disabled:opacity-50"
          >
            {submitted ? 'Sending...' : 'Send Message'}
          </button>
        </div>
      </div>
    </div>
  );
}

function Chatbot({ user }) {
  const [messages, setMessages] = useState([
    { role: 'bot', text: `Hello ${user?.name || 'there'}! I'm FashIntel AI assistant powered by Google Gemini. I can help you with fashion advice, styling tips, and outfit recommendations based on your profile. What would you like to know?` }
  ]);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSend = async () => {
    if (!input.trim()) return;
    
    const userMessage = input;
    const newMessages = [...messages, { role: 'user', text: userMessage }];
    setMessages(newMessages);
    setInput('');
    setIsTyping(true);
    
    try {
      const response = await axios.post('/chatbot/chat', {
        message: userMessage,
        conversationHistory: messages
      }, {
        headers: getAuthHeader()
      });

      if (response.data.success) {
        setMessages([...newMessages, { role: 'bot', text: response.data.message }]);
      }
    } catch (error) {
      setMessages([...newMessages, { 
        role: 'bot', 
        text: 'Sorry, I encountered an error. Please ensure the Gemini API key is configured in the backend.' 
      }]);
    } finally {
      setIsTyping(false);
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <div className="container mx-auto px-6 py-12">
      <h2 className="text-4xl font-bold text-center mb-4 text-gray-800">FashIntel AI Chatbot</h2>
      <p className="text-center text-gray-600 mb-12 flex items-center justify-center gap-2">
        <Sparkles size={20} className="text-purple-500" />
        Powered by Google Gemini AI - Ask me anything about fashion!
      </p>
      
      <div className="bg-white rounded-2xl shadow-xl max-w-4xl mx-auto h-[600px] flex flex-col">
        <div className="flex-1 overflow-y-auto p-6 space-y-4 bg-gradient-to-br from-purple-50/30 to-pink-50/30">
          {messages.map((msg, idx) => (
            <div key={idx} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'} animate-fade-in`}>
              <div className={`max-w-xs md:max-w-md px-6 py-4 rounded-2xl shadow-md ${
                msg.role === 'user' 
                  ? 'bg-gradient-to-r from-purple-600 to-pink-600 text-white' 
                  : 'bg-white text-gray-800 border border-gray-100'
              }`}>
                <p className="leading-relaxed whitespace-pre-wrap">{msg.text}</p>
              </div>
            </div>
          ))}
          {isTyping && (
            <div className="flex justify-start">
              <div className="bg-white px-6 py-4 rounded-2xl shadow-md border border-gray-100">
                <div className="flex gap-2">
                  <div className="w-2 h-2 bg-purple-600 rounded-full animate-bounce"></div>
                  <div className="w-2 h-2 bg-pink-600 rounded-full animate-bounce" style={{animationDelay: '0.2s'}}></div>
                  <div className="w-2 h-2 bg-purple-600 rounded-full animate-bounce" style={{animationDelay: '0.4s'}}></div>
                </div>
              </div>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>
        
        <div className="border-t p-4 bg-white rounded-b-2xl">
          <div className="flex gap-3">
            <input 
              value={input} 
              onChange={(e) => setInput(e.target.value)} 
              onKeyPress={handleKeyPress}
              type="text" 
              className="flex-1 px-4 py-3 border-2 border-gray-200 rounded-lg focus:border-purple-500 focus:outline-none transition" 
              placeholder="Ask me about fashion, styling, colors, body shapes..." 
              disabled={isTyping}
            />
            <button 
              onClick={handleSend}
              disabled={isTyping}
              className="px-6 py-3 bg-gradient-to-r from-purple-600 to-pink-600 text-white rounded-lg font-medium hover:shadow-lg transition flex items-center gap-2 disabled:opacity-50"
            >
              <Send size={20} />
              Send
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

function AuthModal({ mode, onClose, onLogin, onRegister, setMode }) {
  const [formData, setFormData] = useState({ name: '', email: '', password: '' });
  const [loading, setLoading] = useState(false);

  const handleSubmit = async () => {
    setLoading(true);
    if (mode === 'login') {
      if (!formData.email || !formData.password) {
        alert('Please fill all fields');
        setLoading(false);
        return;
      }
      await onLogin(formData.email, formData.password);
    } else {
      if (!formData.name || !formData.email || !formData.password) {
        alert('Please fill all fields');
        setLoading(false);
        return;
      }
      if (formData.password.length < 6) {
        alert('Password must be at least 6 characters');
        setLoading(false);
        return;
      }
      await onRegister(formData.name, formData.email, formData.password);
    }
    setLoading(false);
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter') {
      handleSubmit();
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4" onClick={onClose}>
      <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full p-8 relative" onClick={(e) => e.stopPropagation()}>
        <button 
          onClick={onClose} 
          className="absolute top-4 right-4 text-gray-400 hover:text-gray-600 text-3xl font-light leading-none w-8 h-8 flex items-center justify-center"
        >
          ×
        </button>
        
        <h2 className="text-3xl font-bold text-center mb-6 bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent">
          {mode === 'login' ? 'Welcome Back!' : 'Join FashIntel'}
        </h2>
        
        <div className="space-y-4">
          {mode === 'register' && (
            <div>
              <label className="block text-gray-700 font-medium mb-2">Full Name</label>
              <input 
                type="text" 
                value={formData.name} 
                onChange={(e) => setFormData({...formData, name: e.target.value})} 
                onKeyPress={handleKeyPress}
                className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:border-purple-500 focus:outline-none transition" 
                placeholder="Enter your name"
              />
            </div>
          )}
          <div>
            <label className="block text-gray-700 font-medium mb-2">Email</label>
            <input 
              type="email" 
              value={formData.email} 
              onChange={(e) => setFormData({...formData, email: e.target.value})} 
              onKeyPress={handleKeyPress}
              className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:border-purple-500 focus:outline-none transition" 
              placeholder="your@email.com"
            />
          </div>
          <div>
            <label className="block text-gray-700 font-medium mb-2">Password</label>
            <input 
              type="password" 
              value={formData.password} 
              onChange={(e) => setFormData({...formData, password: e.target.value})} 
              onKeyPress={handleKeyPress}
              className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:border-purple-500 focus:outline-none transition" 
              placeholder={mode === 'register' ? 'At least 6 characters' : 'Enter password'}
            />
          </div>
          
          <button 
            onClick={handleSubmit}
            disabled={loading}
            className="w-full py-3 bg-gradient-to-r from-purple-600 to-pink-600 text-white rounded-lg font-bold hover:shadow-lg transition mt-6 disabled:opacity-50"
          >
            {loading ? 'Please wait...' : (mode === 'login' ? 'Login' : 'Create Account')}
          </button>
        </div>

        <p className="text-center mt-6 text-gray-600">
          {mode === 'login' ? "Don't have an account? " : "Already have an account? "}
          <button 
            onClick={() => setMode(mode === 'login' ? 'register' : 'login')} 
            className="text-purple-600 font-medium hover:underline"
          >
            {mode === 'login' ? 'Register' : 'Login'}
          </button>
        </p>
      </div>
    </div>
  );
}