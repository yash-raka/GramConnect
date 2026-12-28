/**
 * ============================================================================
 * FILE: client/src/components/tickets/TicketForm.jsx
 * PURPOSE: Citizen complaint submission form with AI Auto-Fill (AWS Bedrock),
 *          GPS geolocation + Leaflet preview, MediaRecorder voice notes, and
 *          image/video attachment upload.
 * ============================================================================
 */

import { useState } from 'react';
import {
  User,
  Phone,
  MapPin,
  ImagePlus,
  X,
  Mic,
  Square,
  Sparkles,
  Loader2,
} from 'lucide-react';
import { MapContainer, TileLayer, Marker, useMap } from 'react-leaflet';
import L from 'leaflet';
import {
  TICKET_CATEGORIES,
  TICKET_PRIORITIES,
} from '../../constants/ticketConstants.js';
import { analyzeComplaintWithAI } from '../../services/ticketService.js';

// Fix Leaflet's default marker icon URLs when bundled with Vite
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
});

function MapRecenter({ lat, lng }) {
  const map = useMap();
  map.setView([lat, lng], 15);
  return null;
}

export function TicketForm({ onSubmit, defaultName = '', defaultPhone = '' }) {
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    category: '',
    priority: 'medium',
    location: '',
    userName: defaultName,
    phoneNumber: defaultPhone,
    attachment: undefined,
    voiceNote: undefined,
    lat: undefined,
    lng: undefined,
  });

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [uploadError, setUploadError] = useState('');
  const [isRecording, setIsRecording] = useState(false);
  const [mediaRecorder, setMediaRecorder] = useState(null);
  const [isGettingLocation, setIsGettingLocation] = useState(false);
  const [locationError, setLocationError] = useState('');
  const [isAnalyzingAI, setIsAnalyzingAI] = useState(false);
  const [aiPreview, setAiPreview] = useState(null);

  async function fileToDataUrl(file) {
    return await new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(String(reader.result));
      reader.onerror = () => reject(new Error('Failed to read selected file.'));
      reader.readAsDataURL(file);
    });
  }

  async function handleAttachmentChange(e) {
    const file = e.target.files?.[0];
    setUploadError('');
    if (!file) return;

    const isImage = file.type.startsWith('image/');
    const isVideo = file.type.startsWith('video/');

    if (!isImage && !isVideo) {
      setUploadError('Please upload an image or video file.');
      e.target.value = '';
      return;
    }

    if (file.size > 8 * 1024 * 1024) {
      setUploadError('Please keep the file under 8 MB for smooth upload.');
      e.target.value = '';
      return;
    }

    try {
      const url = await fileToDataUrl(file);
      setFormData((current) => ({
        ...current,
        attachment: {
          kind: isVideo ? 'video' : 'image',
          name: file.name,
          url,
        },
      }));
    } catch (error) {
      setUploadError(error?.message || 'Failed to process file.');
    } finally {
      e.target.value = '';
    }
  }

  async function handleAIAnalyze() {
    if (!formData.title && !formData.description) {
      alert('Please enter a title or description first so AI can analyze it.');
      return;
    }
    setIsAnalyzingAI(true);
    try {
      const result = await analyzeComplaintWithAI(formData.title, formData.description);
      setAiPreview(result);
      setFormData((curr) => ({
        ...curr,
        category: result.predictedCategory || curr.category,
        priority: result.predictedPriority || curr.priority,
      }));
    } catch (error) {
      console.error('AI analysis failed:', error);
    } finally {
      setIsAnalyzingAI(false);
    }
  }

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const recorder = new MediaRecorder(stream);
      const chunks = [];

      recorder.ondataavailable = (e) => chunks.push(e.data);
      recorder.onstop = () => {
        const blob = new Blob(chunks, { type: 'audio/webm' });
        const file = new File([blob], 'voice-note.webm', { type: 'audio/webm' });
        setFormData((curr) => ({ ...curr, voiceNote: file }));
      };

      recorder.start();
      setMediaRecorder(recorder);
      setIsRecording(true);
    } catch (err) {
      setUploadError('Microphone access denied or unavailable.');
    }
  };

  const stopRecording = () => {
    if (mediaRecorder) {
      mediaRecorder.stop();
      setIsRecording(false);
      mediaRecorder.stream.getTracks().forEach((track) => track.stop());
    }
  };

  const handleGetLocation = () => {
    if (!navigator.geolocation) {
      setLocationError('Geolocation is not supported by your browser.');
      return;
    }
    setIsGettingLocation(true);
    setLocationError('');
    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const { latitude, longitude } = position.coords;
        setFormData((curr) => ({ ...curr, lat: latitude, lng: longitude }));
        try {
          const res = await fetch(
            `https://nominatim.openstreetmap.org/reverse?lat=${latitude}&lon=${longitude}&format=json`
          );
          const data = await res.json();
          const address = data.display_name || `${latitude.toFixed(4)}, ${longitude.toFixed(4)}`;
          setFormData((curr) => ({
            ...curr,
            lat: latitude,
            lng: longitude,
            location: address,
          }));
        } catch {
          setFormData((curr) => ({
            ...curr,
            location: `${latitude.toFixed(6)}, ${longitude.toFixed(6)}`,
          }));
        }
        setIsGettingLocation(false);
      },
      (err) => {
        setIsGettingLocation(false);
        if (err.code === 1) {
          setLocationError('Location access denied. Please allow location access and try again.');
        } else {
          setLocationError('Could not get location. Please enter it manually.');
        }
      },
      { enableHighAccuracy: true, timeout: 10000 }
    );
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      await onSubmit(formData);
      setFormData({
        title: '',
        description: '',
        category: '',
        priority: 'medium',
        location: '',
        userName: '',
        phoneNumber: '',
        attachment: undefined,
        voiceNote: undefined,
        lat: undefined,
        lng: undefined,
      });
      setAiPreview(null);
      setUploadError('');
    } catch (error) {
      console.error('Error submitting form:', error);
    } finally {
      setIsSubmitting(false);
    }
  };

  const isFormValid =
    formData.title &&
    formData.description &&
    formData.category &&
    formData.location &&
    formData.userName &&
    formData.phoneNumber;

  return (
    <div className="village-panel rounded-[28px] p-6 md:p-8">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="mb-2 text-xs font-bold uppercase tracking-[0.18em] text-[#aa6b28]">
            Public Issue Form
          </p>
          <h2 className="village-title text-2xl font-bold text-[#2f3a22]">
            Report a village concern
          </h2>
          <p className="village-subtle mt-2 text-sm">
            Share the issue clearly so the Panchayat team can respond faster.
          </p>
        </div>
        <div className="rounded-3xl bg-[#e6f0db] px-4 py-3 text-sm text-[#4f6d3a]">
          AI auto-categorizes &amp; prioritizes your request.
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Citizen Name & Phone */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              <User className="w-4 h-4 inline mr-1" />
              Your Name *
            </label>
            <input
              type="text"
              required
              value={formData.userName}
              onChange={(e) => setFormData({ ...formData, userName: e.target.value })}
              placeholder="e.g., Ramesh Kumar"
              className="w-full rounded-xl border border-[#dfd2b8] bg-white px-4 py-2.5 text-sm focus:border-[#5d7f46] focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              <Phone className="w-4 h-4 inline mr-1" />
              Phone Number *
            </label>
            <input
              type="tel"
              required
              value={formData.phoneNumber}
              onChange={(e) => setFormData({ ...formData, phoneNumber: e.target.value })}
              placeholder="e.g., 9876543210"
              className="w-full rounded-xl border border-[#dfd2b8] bg-white px-4 py-2.5 text-sm focus:border-[#5d7f46] focus:outline-none"
            />
          </div>
        </div>

        {/* Complaint Title */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Complaint Title *
          </label>
          <input
            type="text"
            required
            value={formData.title}
            onChange={(e) => setFormData({ ...formData, title: e.target.value })}
            placeholder="e.g., Broken handpump near Primary School"
            className="w-full rounded-xl border border-[#dfd2b8] bg-white px-4 py-2.5 text-sm focus:border-[#5d7f46] focus:outline-none"
          />
        </div>

        {/* Description + AI Auto-Fill */}
        <div>
          <div className="flex items-center justify-between mb-2">
            <label className="block text-sm font-medium text-gray-700">
              Detailed Description *
            </label>
            <button
              type="button"
              onClick={handleAIAnalyze}
              disabled={isAnalyzingAI}
              className="inline-flex items-center gap-1.5 rounded-full bg-emerald-600 px-3 py-1 text-xs font-semibold text-white hover:bg-emerald-700 disabled:opacity-60 transition-colors"
            >
              {isAnalyzingAI ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <Sparkles className="w-3.5 h-3.5" />
              )}
              <span>{isAnalyzingAI ? 'Analyzing...' : 'AI Auto-Fill Category & Priority'}</span>
            </button>
          </div>
          <textarea
            required
            rows={4}
            value={formData.description}
            onChange={(e) => setFormData({ ...formData, description: e.target.value })}
            placeholder="Describe what happened, how long it has been an issue, and who is affected..."
            className="w-full rounded-xl border border-[#dfd2b8] bg-white px-4 py-2.5 text-sm focus:border-[#5d7f46] focus:outline-none"
          />

          {aiPreview && (
            <div className="mt-2 rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-xs text-emerald-900">
              <p className="font-semibold">
                AI Suggestion ({aiPreview.provider}): Category → {aiPreview.predictedCategory}, Priority →{' '}
                {aiPreview.predictedPriority}, Sentiment → {aiPreview.sentiment}
              </p>
              <p className="mt-1 text-emerald-800">{aiPreview.suggestedAction}</p>
            </div>
          )}
        </div>

        {/* Category Selection Grid */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Category *
          </label>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {TICKET_CATEGORIES.map((cat) => {
              const Icon = cat.icon;
              const isSelected = formData.category === cat.value;
              return (
                <button
                  key={cat.value}
                  type="button"
                  onClick={() => setFormData({ ...formData, category: cat.value })}
                  className={`flex items-center gap-2 rounded-xl border p-3 text-left text-sm font-medium transition-all ${
                    isSelected
                      ? 'border-[#5d7f46] bg-[#e6f0db] text-[#2f3a22] ring-2 ring-[#5d7f46]/30'
                      : 'border-[#dfd2b8] bg-white text-gray-700 hover:bg-[#fcf7ee]'
                  }`}
                >
                  <Icon className="w-4 h-4 flex-shrink-0 text-[#5d7f46]" />
                  <span>{cat.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Priority Selector */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Priority Level
          </label>
          <div className="flex flex-wrap gap-2">
            {TICKET_PRIORITIES.map((p) => (
              <button
                key={p.value}
                type="button"
                onClick={() => setFormData({ ...formData, priority: p.value })}
                className={`rounded-full px-4 py-1.5 text-xs font-semibold transition-all ${
                  formData.priority === p.value
                    ? `${p.color} ring-2 ring-offset-1 ring-[#5d7f46]`
                    : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                }`}
              >
                {p.label}
              </button>
            ))}
          </div>
        </div>

        {/* Location & GPS */}
        <div>
          <div className="flex items-center justify-between mb-2">
            <label className="block text-sm font-medium text-gray-700">
              <MapPin className="w-4 h-4 inline mr-1" />
              Location / Landmark *
            </label>
            <button
              type="button"
              onClick={handleGetLocation}
              disabled={isGettingLocation}
              className="inline-flex items-center gap-1 rounded-full bg-[#e6f0db] px-3 py-1 text-xs font-semibold text-[#4f6d3a] hover:bg-[#d8e8c8]"
            >
              <MapPin className="w-3.5 h-3.5" />
              <span>{isGettingLocation ? 'Detecting GPS...' : 'Use My GPS Location'}</span>
            </button>
          </div>
          <input
            type="text"
            required
            value={formData.location}
            onChange={(e) => setFormData({ ...formData, location: e.target.value })}
            placeholder="e.g., Ward 4, Near Panchayat Bhavan"
            className="w-full rounded-xl border border-[#dfd2b8] bg-white px-4 py-2.5 text-sm focus:border-[#5d7f46] focus:outline-none"
          />
          {locationError && <p className="mt-1 text-xs text-red-600">{locationError}</p>}

          {formData.lat && formData.lng && (
            <div className="mt-3 h-48 w-full overflow-hidden rounded-xl border border-[#dfd2b8]">
              <MapContainer
                center={[formData.lat, formData.lng]}
                zoom={15}
                style={{ height: '100%', width: '100%' }}
              >
                <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
                <Marker position={[formData.lat, formData.lng]} />
                <MapRecenter lat={formData.lat} lng={formData.lng} />
              </MapContainer>
            </div>
          )}
        </div>

        {/* Voice Note & Evidence Upload */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="rounded-2xl border border-[#dfd2b8] bg-[#fcf7ee] p-4">
            <p className="text-sm font-medium text-gray-700 mb-2">
              Voice Note (Any Language)
            </p>
            <div className="flex items-center gap-3">
              {!isRecording ? (
                <button
                  type="button"
                  onClick={startRecording}
                  className="inline-flex items-center gap-2 rounded-full bg-[#5d7f46] px-4 py-2 text-xs font-semibold text-white hover:bg-[#4e6b3a]"
                >
                  <Mic className="w-4 h-4" />
                  <span>Record Voice Note</span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={stopRecording}
                  className="inline-flex items-center gap-2 rounded-full bg-red-600 px-4 py-2 text-xs font-semibold text-white animate-pulse"
                >
                  <Square className="w-4 h-4" />
                  <span>Stop Recording</span>
                </button>
              )}
              {formData.voiceNote && (
                <span className="text-xs font-medium text-emerald-700">
                  ✓ Voice note ready
                </span>
              )}
            </div>
          </div>

          <div className="rounded-2xl border border-[#dfd2b8] bg-[#fcf7ee] p-4">
            <p className="text-sm font-medium text-gray-700 mb-2">
              Photo or Video Evidence (Max 8 MB)
            </p>
            {!formData.attachment ? (
              <label className="inline-flex cursor-pointer items-center gap-2 rounded-full bg-white border border-[#dfd2b8] px-4 py-2 text-xs font-semibold text-gray-700 hover:bg-gray-50">
                <ImagePlus className="w-4 h-4 text-[#5d7f46]" />
                <span>Upload Photo / Video</span>
                <input
                  type="file"
                  accept="image/*,video/*"
                  onChange={handleAttachmentChange}
                  className="hidden"
                />
              </label>
            ) : (
              <div className="flex items-center justify-between rounded-xl bg-white px-3 py-2 border border-[#dfd2b8]">
                <span className="text-xs text-gray-700 truncate max-w-[180px]">
                  {formData.attachment.name}
                </span>
                <button
                  type="button"
                  onClick={() => setFormData((curr) => ({ ...curr, attachment: undefined }))}
                  className="text-red-500 hover:text-red-700"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            )}
            {uploadError && <p className="mt-1 text-xs text-red-600">{uploadError}</p>}
          </div>
        </div>

        {/* Submit */}
        <button
          type="submit"
          disabled={!isFormValid || isSubmitting}
          className="w-full rounded-2xl bg-[#5d7f46] py-3.5 font-semibold text-white shadow-md transition-all hover:bg-[#4e6b3a] disabled:cursor-not-allowed disabled:bg-gray-300"
        >
          {isSubmitting ? 'Submitting to MongoDB & Running AI Triage...' : 'Submit Complaint'}
        </button>
      </form>
    </div>
  );
}
