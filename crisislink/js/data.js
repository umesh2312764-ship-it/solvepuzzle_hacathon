// ============================================================
// CRISISLINK — MOCK DATA v1.0
// Rich, realistic Indian disaster relief simulation data
// ============================================================

const CL_DATA = {

  // ─── BENEFICIARY REQUESTS ───
  requests: [
    {
      id: 'REQ-001', lang: 'hi', type: 'medical', priority: 'critical',
      requestText: 'मेरे घर में बाढ़ का पानी घुस गया है, मेरी माँ बीमार हैं',
      translatedText: 'Floodwater has entered my home, my mother is ill',
      name: 'Sunita Devi', phone: '98XXXXX234', location: { lat: 19.076, lng: 72.877, zone: 'Dharavi, Mumbai' },
      privacyShield: false, status: 'en_route', sources: 3, confidence: 'high',
      peopleCount: 4, vulnerabilities: ['elderly', 'children'],
      statusHistory: [
        { step: 'logged',    time: '10:02 AM', msg: 'Request received via IVR call', done: true },
        { step: 'verified',  time: '10:08 AM', msg: 'Verified by 3 nearby reports + volunteer', done: true },
        { step: 'assigned',  time: '10:15 AM', msg: 'Volunteer Rahul Kumar assigned', done: true },
        { step: 'en_route',  time: '10:22 AM', msg: 'Rahul is on the way — ETA 18 min', done: false, active: true },
        { step: 'delivered', time: null,        msg: 'Awaiting delivery confirmation', done: false },
        { step: 'confirmed', time: null,        msg: 'Beneficiary to confirm via SMS', done: false }
      ]
    },
    {
      id: 'REQ-002', lang: 'ta', type: 'food', priority: 'urgent',
      requestText: 'எங்கள் குடும்பத்திற்கு 2 நாட்களாக உணவு இல்லை',
      translatedText: 'Our family has had no food for 2 days',
      name: 'Anonym', phone: '91XXXXX187', location: { lat: 19.071, lng: 72.883, zone: 'Kurla East, Mumbai' },
      privacyShield: true, status: 'verified', sources: 2, confidence: 'medium',
      peopleCount: 6, vulnerabilities: ['children'],
      statusHistory: [
        { step: 'logged',    time: '09:45 AM', msg: 'Request received via SMS', done: true },
        { step: 'verified',  time: '10:00 AM', msg: 'Corroborated by 2 sources', done: true, active: true },
        { step: 'assigned',  time: null,        msg: 'Pending volunteer assignment', done: false },
        { step: 'en_route',  time: null,        msg: null, done: false },
        { step: 'delivered', time: null,        msg: null, done: false },
        { step: 'confirmed', time: null,        msg: null, done: false }
      ]
    },
    {
      id: 'REQ-003', lang: 'bn', type: 'shelter', priority: 'urgent',
      requestText: 'আমাদের বাড়ির ছাদ ভেঙে গেছে, ৮ জন মানুষ বাইরে আছে',
      translatedText: 'Our roof has collapsed, 8 people are outside',
      name: 'Mohammad Rafi', phone: '77XXXXX903', location: { lat: 19.083, lng: 72.869, zone: 'Bandra, Mumbai' },
      privacyShield: false, status: 'assigned', sources: 1, confidence: 'low',
      peopleCount: 8, vulnerabilities: ['elderly'],
      statusHistory: [
        { step: 'logged',    time: '11:10 AM', msg: 'Request received via IVR call', done: true },
        { step: 'verified',  time: null,        msg: 'Awaiting corroboration (1/3)', done: false, active: true },
        { step: 'assigned',  time: null,        msg: null, done: false },
        { step: 'en_route',  time: null,        msg: null, done: false },
        { step: 'delivered', time: null,        msg: null, done: false },
        { step: 'confirmed', time: null,        msg: null, done: false }
      ]
    },
    {
      id: 'REQ-004', lang: 'en', type: 'water', priority: 'important',
      requestText: 'Clean drinking water needed urgently for our community',
      translatedText: 'Clean drinking water needed urgently for our community',
      name: 'Joseph Fernandes', phone: '80XXXXX556', location: { lat: 19.062, lng: 72.891, zone: 'Chembur, Mumbai' },
      privacyShield: false, status: 'delivered', sources: 3, confidence: 'high',
      peopleCount: 45, vulnerabilities: [],
      statusHistory: [
        { step: 'logged',    time: '08:30 AM', msg: 'Request received via SMS', done: true },
        { step: 'verified',  time: '08:45 AM', msg: 'Verified — community leader confirmed', done: true },
        { step: 'assigned',  time: '09:00 AM', msg: 'Volunteer Priya Sharma assigned', done: true },
        { step: 'en_route',  time: '09:10 AM', msg: 'Water tanker dispatched', done: true },
        { step: 'delivered', time: '10:05 AM', msg: '500L water delivered successfully', done: true, active: true },
        { step: 'confirmed', time: null,        msg: 'Awaiting beneficiary confirmation', done: false }
      ]
    },
    {
      id: 'REQ-005', lang: 'hi', type: 'medical', priority: 'critical',
      requestText: 'बच्चे को बुखार और सांस लेने में तकलीफ है',
      translatedText: 'Child has fever and difficulty breathing',
      name: 'Anonym', phone: '99XXXXX012', location: { lat: 19.079, lng: 72.874, zone: 'Sion, Mumbai' },
      privacyShield: true, status: 'logged', sources: 1, confidence: 'low',
      peopleCount: 1, vulnerabilities: ['children'],
      statusHistory: [
        { step: 'logged',    time: '11:38 AM', msg: 'Request received — CRITICAL FLAG', done: true, active: true },
        { step: 'verified',  time: null,        msg: null, done: false },
        { step: 'assigned',  time: null,        msg: null, done: false },
        { step: 'en_route',  time: null,        msg: null, done: false },
        { step: 'delivered', time: null,        msg: null, done: false },
        { step: 'confirmed', time: null,        msg: null, done: false }
      ]
    }
  ],

  // ─── VOLUNTEERS ───
  volunteers: [
    {
      id: 'VOL-001', name: 'Rahul Kumar', avatar: 'RK', avatarColor: 'orange',
      rating: 94, reputationPoints: 1240, level: 'Expert',
      missionsToday: 3, missionsWeek: 14, maxPerDay: 5, maxPerWeek: 20,
      fatigueScore: 38, status: 'active',
      location: { lat: 19.074, lng: 72.875 },
      vehicle: 'Motorcycle', vehicleCapacity: 20,
      skills: ['Medical First Aid', 'Water Rescue', 'Food Distribution'],
      currentMission: 'REQ-001',
      sosHistory: [],
      walletBudget: 400000,
      expenses: [
        { id: 'EXP-001', amount: 45000,  category: 'Fuel — 3-day ops',          date: '2026-03-28', status: 'reimbursed', receipt: true },
        { id: 'EXP-002', amount: 32000,  category: 'Emergency Medical Supplies', date: '2026-03-28', status: 'reimbursed', receipt: true },
        { id: 'EXP-003', amount: 18500,  category: 'Food Packets (bulk)',         date: '2026-03-27', status: 'reimbursed', receipt: true },
        { id: 'EXP-004', amount: 67000,  category: 'Water Purification Kits',    date: '2026-03-27', status: 'reimbursed', receipt: true },
        { id: 'EXP-005', amount: 48000,  category: 'Generator Fuel',             date: '2026-03-26', status: 'reimbursed', receipt: true },
        { id: 'EXP-006', amount: 91000,  category: 'Tarpaulin & Shelter Kit',    date: '2026-03-26', status: 'reimbursed', receipt: true },
        { id: 'EXP-007', amount: 33500,  category: 'Fuel — zone coverage',       date: '2026-03-25', status: 'reimbursed', receipt: true },
        { id: 'EXP-008', amount: 28000,  category: 'Emergency Supplies — Sion',  date: '2026-03-28', status: 'pending',    receipt: true }
      ]
    },
    {
      id: 'VOL-002', name: 'Priya Sharma', avatar: 'PS', avatarColor: 'teal',
      rating: 88, reputationPoints: 980, level: 'Senior',
      missionsToday: 2, missionsWeek: 11, maxPerDay: 5, maxPerWeek: 20,
      fatigueScore: 22, status: 'active',
      location: { lat: 19.068, lng: 72.888 },
      vehicle: 'Car', vehicleCapacity: 80,
      skills: ['Food Distribution', 'Logistics', 'Community Outreach'],
      currentMission: 'REQ-004',
      sosHistory: [],
      walletBudget: 150000,
      expenses: [
        { id: 'EXP-P01', amount: 28000, category: 'Fuel — Chembur route',       date: '2026-03-28', status: 'reimbursed', receipt: true },
        { id: 'EXP-P02', amount: 41500, category: 'Food Packet Procurement',   date: '2026-03-27', status: 'reimbursed', receipt: true },
        { id: 'EXP-P03', amount: 12000, category: 'Vehicle Repair',            date: '2026-03-26', status: 'pending',    receipt: true }
      ]
    },
    {
      id: 'VOL-003', name: 'Arjun Mehta', avatar: 'AM', avatarColor: 'purple',
      rating: 76, reputationPoints: 620, level: 'Regular',
      missionsToday: 4, missionsWeek: 17, maxPerDay: 5, maxPerWeek: 20,
      fatigueScore: 72, status: 'active',
      location: { lat: 19.085, lng: 72.863 },
      vehicle: 'Truck', vehicleCapacity: 500,
      skills: ['Heavy Cargo', 'Shelter Setup'],
      currentMission: 'REQ-003',
      sosHistory: [{ time: '19:45 IST', location: 'Dharavi Zone 3', resolved: true }],
      walletBudget: 200000,
      expenses: [
        { id: 'EXP-A01', amount: 55000, category: 'Truck Fuel — Bandra ops',    date: '2026-03-28', status: 'reimbursed', receipt: true },
        { id: 'EXP-A02', amount: 83000, category: 'Shelter Tarpaulins (bulk)', date: '2026-03-27', status: 'reimbursed', receipt: true }
      ]
    },
    {
      id: 'VOL-004', name: 'Fatima Khan', avatar: 'FK', avatarColor: 'green',
      rating: 91, reputationPoints: 1100, level: 'Expert',
      missionsToday: 2, missionsWeek: 9, maxPerDay: 5, maxPerWeek: 20,
      fatigueScore: 18, status: 'active',
      location: { lat: 19.059, lng: 72.896 },
      vehicle: 'Car', vehicleCapacity: 60,
      skills: ['Medical Support', 'Child Welfare', 'Counseling'],
      currentMission: 'REQ-002',
      sosHistory: [],
      walletBudget: 120000,
      expenses: [
        { id: 'EXP-F01', amount: 19000, category: 'Medical Kits — child ward', date: '2026-03-28', status: 'reimbursed', receipt: true },
        { id: 'EXP-F02', amount: 8500,  category: 'Fuel — Kurla zone',        date: '2026-03-28', status: 'pending',    receipt: true }
      ]
    }
  ],

  // ─── MISSIONS (for mission board) ───
  missions: [
    {
      id: 'MSN-001', requestId: 'REQ-001', type: 'medical', priority: 'critical',
      title: 'Medical aid — elderly patient',
      zone: 'Dharavi, Mumbai', distance: '2.3 km',
      eta: '18 min', safeRoute: true,
      hazards: ['Waterlogged road — take Sion-Trombay bypass'],
      assignedTo: 'VOL-001', status: 'in_progress',
      trainingRequired: 'Medical First Aid', trainingCompleted: true
    },
    {
      id: 'MSN-002', requestId: 'REQ-002', type: 'food', priority: 'urgent',
      title: 'Food delivery — 6 people (2 days without)',
      zone: 'Kurla East, Mumbai', distance: '3.7 km',
      eta: '25 min', safeRoute: true,
      hazards: [],
      assignedTo: null, status: 'open',
      trainingRequired: null, trainingCompleted: true
    },
    {
      id: 'MSN-003', requestId: 'REQ-003', type: 'shelter', priority: 'urgent',
      title: 'Emergency shelter — roof collapse',
      zone: 'Bandra, Mumbai', distance: '5.1 km',
      eta: '35 min', safeRoute: false,
      hazards: ['Dangerous zone — riot warning', 'Road blocked near Station Rd'],
      assignedTo: null, status: 'open',
      trainingRequired: 'Shelter Setup', trainingCompleted: false
    },
    {
      id: 'MSN-004', requestId: 'REQ-005', type: 'medical', priority: 'critical',
      title: 'Child respiratory emergency',
      zone: 'Sion, Mumbai', distance: '1.8 km',
      eta: '12 min', safeRoute: true,
      hazards: [],
      assignedTo: null, status: 'open',
      trainingRequired: 'Medical First Aid', trainingCompleted: false
    }
  ],

  // ─── NGOs ───
  ngos: [
    {
      id: 'NGO-001', name: 'ReliefIndia', color: '#FF6B35', credibility: 94,
      zones: [[19.07, 72.87, 19.085, 72.89]],
      volunteers: 28, activeRequests: 12,
      speciality: 'Medical + Food'
    },
    {
      id: 'NGO-002', name: 'HelpFirst', color: '#4ECDC4', credibility: 88,
      zones: [[19.055, 72.88, 19.075, 72.91]],
      volunteers: 19, activeRequests: 8,
      speciality: 'Shelter + Logistics'
    },
    {
      id: 'NGO-003', name: 'CareForAll', color: '#9B59B6', credibility: 91,
      zones: [[19.08, 72.855, 19.10, 72.875]],
      volunteers: 22, activeRequests: 6,
      speciality: 'Child Welfare + Water'
    }
  ],

  // ─── FRAUD ALERTS ───
  fraudAlerts: [
    {
      id: 'FRD-001', type: 'duplicate', severity: 'critical',
      title: 'Duplicate request detected',
      desc: 'Same phone number submitted 8 requests in 40 min from different locations',
      requestIds: ['REQ-089', 'REQ-091', 'REQ-094'],
      phone: '70XXXXX123', flaggedAt: '11:22 AM', status: 'under_review'
    },
    {
      id: 'FRD-002', type: 'anomaly', severity: 'warning',
      title: 'Unusually high resource demand',
      desc: 'Single unverified number requested 500kg rice — 10x avg demand for zone',
      requestIds: ['REQ-112'],
      phone: '88XXXXX456', flaggedAt: '10:55 AM', status: 'under_review'
    },
    {
      id: 'FRD-003', type: 'location', severity: 'warning',
      title: 'Conflicting location data',
      desc: 'Request claims Zone A but GPS metadata shows Zone C — 4.2km apart',
      requestIds: ['REQ-098'],
      phone: '99XXXXX789', flaggedAt: '10:30 AM', status: 'resolved_legitimate'
    }
  ],

  // ─── DONATIONS ───
  donations: [
    {
      id: 'DON-001', donor: 'Tata Trust', amount: 50000, currency: 'INR',
      date: '2026-03-27', status: 'disbursed',
      ngo: 'NGO-001',
      lifecycle: [
        { step: '₹50,000 received', time: '27 Mar 14:00', icon: '💰', done: true },
        { step: 'Converted: 2000 food packets + 100 blankets', time: '27 Mar 18:00', icon: '📦', done: true },
        { step: 'Loaded on Truck T-3', time: '27 Mar 20:00', icon: '🚚', done: true },
        { step: 'Dispatched to Zone B (Dharavi)', time: '28 Mar 08:00', icon: '🗺️', done: true },
        { step: 'Delivered — Photo proof collected', time: '28 Mar 10:30', icon: '✅', done: true }
      ]
    },
    {
      id: 'DON-002', donor: 'Anonymous', amount: 10000, currency: 'INR',
      date: '2026-03-28', status: 'processing',
      ngo: 'NGO-002',
      lifecycle: [
        { step: '₹10,000 received', time: '28 Mar 09:15', icon: '💰', done: true },
        { step: 'Procurement in progress (water tanks)', time: '28 Mar 10:00', icon: '🛒', done: true },
        { step: 'Awaiting volunteer assignment', time: null, icon: '👤', done: false },
        { step: 'Dispatch to Zone D (Kurla)', time: null, icon: '🚚', done: false },
        { step: 'Delivery confirmation', time: null, icon: '✅', done: false }
      ]
    }
  ],

  // ─── INVENTORY ───
  inventory: [
    { id: 'INV-001', item: 'Food Packets', qty: 1240, unit: 'packets', zone: 'Warehouse A', weight: 1240 },
    { id: 'INV-002', item: 'Drinking Water', qty: 8500, unit: 'liters', zone: 'Warehouse A', weight: 8500 },
    { id: 'INV-003', item: 'Blankets', qty: 380, unit: 'pieces', zone: 'Warehouse B', weight: 760 },
    { id: 'INV-004', item: 'Medical Kits', qty: 145, unit: 'kits', zone: 'Warehouse B', weight: 290 },
    { id: 'INV-005', item: 'Tarpaulins', qty: 220, unit: 'pieces', zone: 'Warehouse C', weight: 880 },
    { id: 'INV-006', item: 'ORS Sachets', qty: 5000, unit: 'packets', zone: 'Warehouse A', weight: 50 }
  ],

  // ─── FLEET ───
  fleet: [
    { id: 'VEH-001', type: '🚛 Truck', name: 'T-1', driver: 'Suresh Pilai', capacity: 2000, currentLoad: 1400, status: 'on_route', zone: 'Zone A' },
    { id: 'VEH-002', type: '🚛 Truck', name: 'T-2', driver: 'Vinod Rao', capacity: 2000, currentLoad: 0, status: 'available', zone: 'Warehouse A' },
    { id: 'VEH-003', type: '🚐 Van', name: 'V-1', driver: 'Ramesh Nair', capacity: 500, currentLoad: 320, status: 'on_route', zone: 'Zone B' },
    { id: 'VEH-004', type: '🛵 Bike', name: 'B-1', driver: 'Rahul Kumar', capacity: 20, currentLoad: 15, status: 'on_route', zone: 'Zone C' }
  ],

  // ─── GROUND CONSTRAINTS (hazards) ───
  constraints: [
    { id: 'HAZ-001', type: 'flood', severity: 'critical', label: 'Flooded — impassable', lat: 19.073, lng: 72.881, radius: 400 },
    { id: 'HAZ-002', type: 'riot', severity: 'critical', label: 'Civil unrest — avoid', lat: 19.086, lng: 72.866, radius: 300 },
    { id: 'HAZ-003', type: 'blockage', severity: 'warning', label: 'Road blocked', lat: 19.065, lng: 72.893, radius: 150 },
    { id: 'HAZ-004', type: 'flood', severity: 'warning', label: 'Waterlogged — slow', lat: 19.079, lng: 72.872, radius: 200 }
  ],

  // ─── PREDICTIVE SIGNALS ───
  predictions: [
    {
      id: 'PRD-001', type: 'outbreak', severity: 'high',
      title: 'Disease Outbreak Risk — Zone B',
      desc: 'Rising fever + diarrhea reports (23 cases in 48h). Pattern matches 2024 cholera pre-outbreak.',
      confidence: 87, zone: 'Dharavi', recommendation: 'Pre-position 500 ORS sachets + 2 medical volunteers',
      trend: [2, 5, 8, 11, 15, 19, 23]
    },
    {
      id: 'PRD-002', type: 'food_shortage', severity: 'medium',
      title: 'Food Shortage Forecast — Zone D',
      desc: 'Supply dropped 40% while population density increased 65% (flood migration). Shortage predicted in 36h.',
      confidence: 74, zone: 'Kurla East', recommendation: 'Dispatch 800 food packets by tomorrow morning',
      trend: [100, 85, 70, 60, 45, 30, 15]
    },
    {
      id: 'PRD-003', type: 'volunteer_burnout', severity: 'medium',
      title: 'Volunteer Burnout Risk',
      desc: '4 of 10 active volunteers at >70% fatigue. Expect 30% capacity drop in next 12 hours.',
      confidence: 91, zone: 'All Zones', recommendation: 'Rotate 3 volunteers to low-intensity tasks now',
      trend: [12, 18, 28, 38, 52, 67, 82]
    }
  ],

  // ─── TRAINING MODULES ───
  trainings: {
    'Medical First Aid': {
      id: 'TRN-001',
      cards: [
        { icon: '🩹', title: 'Assess Before Acting', body: 'Always check for personal safety first. Ensure the scene is safe before approaching a patient.' },
        { icon: '🫀', title: 'Check Responsiveness', body: 'Tap shoulder firmly and shout. If no response, check for breathing. If absent, call for help immediately.' },
        { icon: '🩺', title: 'Recovery Position', body: 'For unconscious breathing patients: tilt head back, lift chin, rotate to their side to prevent choking.' }
      ],
      quiz: [
        { q: 'What is the first thing you check at an emergency scene?', opts: ['The patient', 'Your own safety', 'Call for help', 'Start CPR'], correct: 1 },
        { q: 'If a patient is unconscious but breathing, what position do you use?', opts: ['Flat on back', 'Sitting up', 'Recovery position', 'Face down'], correct: 2 },
        { q: 'How do you check responsiveness?', opts: ['Slap the face', 'Tap shoulder and shout', 'Spray water', 'Pinch hard'], correct: 1 }
      ]
    },
    'Shelter Setup': {
      id: 'TRN-002',
      cards: [
        { icon: '🏕️', title: 'Site Selection', body: 'Choose high ground away from flood zones. Avoid power lines and unstable structures.' },
        { icon: '🔧', title: 'Tarpaulin Setup', body: 'Anchor tarpaulin at 4 corners minimum. Angle to shed rain. Leave ventilation gap at top.' },
        { icon: '🧱', title: 'Dignity & Privacy', body: 'Create separate sections for families, women, and medical. Always maintain privacy screens.' }
      ],
      quiz: [
        { q: 'Where should emergency shelter be set up?', opts: ['Lowest area', 'Near water for access', 'High ground away from floods', 'Near roads only'], correct: 2 },
        { q: 'How many minimum anchor points for tarpaulin?', opts: ['2', '4', '6', '1'], correct: 1 },
        { q: 'What must be maintained in all shelters?', opts: ['Wi-Fi access', 'Privacy sections', 'Air conditioning', 'Permanent walls'], correct: 1 }
      ]
    }
  },

  // ─── AI SUPPORT RESPONSES ───
  supportResponses: {
    greetings: ["I'm here with you. Take a breath. You're doing something incredibly important. 💙", "Welcome. This space is just for you — no missions, no pressure. What's on your mind?"],
    heavy: ["What you saw today sounds deeply heavy. It makes sense that you feel this way.", "You can't pour from an empty cup. Feeling affected just means you care deeply.", "That takes real courage to carry. Let's take a moment together — try breathing with me."],
    breathing: ["Let's do a calming breath together:\n\n🌬️ Breathe IN for 4 counts...\n⏸️ Hold for 4...\n😮‍💨 OUT for 6...\n\nRepeat 3 times. I'm right here."],
    default: ["Tell me more — I'm listening.", "How are you feeling right now, in this moment?", "It's okay not to be okay. What would help you most right now?"]
  },

  // ─── REPUTATION LEADERBOARD ───
  leaderboard: [
    { rank: 1, name: 'Rahul Kumar',    org: 'ReliefIndia',  points: 1240, missions: 89, badge: '🏆 Champion' },
    { rank: 2, name: 'Fatima Khan',    org: 'CareForAll',   points: 1100, missions: 71, badge: '🥈 Expert' },
    { rank: 3, name: 'Priya Sharma',   org: 'ReliefIndia',  points: 980,  missions: 63, badge: '🥉 Senior' },
    { rank: 4, name: 'Arjun Mehta',    org: 'HelpFirst',    points: 620,  missions: 42, badge: '⭐ Regular' },
    { rank: 5, name: 'Deepa Nair',     org: 'CareForAll',   points: 510,  missions: 33, badge: '⭐ Regular' }
  ],

  // ─── GLOBAL STATS ───
  stats: {
    totalRequests: 247, requestsToday: 38,
    volunteersActive: 41, volunteersTotal: 68,
    deliveriesCompleted: 189, deliveriesToday: 26,
    flaggedFraud: 8, fraudPrevented: 6,
    ngosCoordinating: 3, zonesActive: 7,
    donationsReceived: 285000, donationsDisbursed: 214000
  }
};

// Function to calculate global fund pool (Donations - network expenses)
CL_DATA.getGlobalFundPool = function() {
  if (!CL_DATA.donations) return 400000;
  var totalDonations = CL_DATA.donations.reduce(function(s, d) { return s + Math.max(0, d.amount); }, 0);
  var totalExpenses = CL_DATA.volunteers.reduce(function(s, v) {
    return s + (v.expenses || []).reduce(function(es, e) { return es + e.amount; }, 0);
  }, 0);
  // Baseline 3,40,000 + ~60,000 from mock donations = ~4,00,000 INR (4 Lakhs)
  return 340000 + totalDonations - totalExpenses;
};

// Language packs
const LANG_PACK = {
  en: { greeting: 'Hello', help: 'I need help', submit: 'Submit Request', language: 'English', flag: '🇬🇧' },
  hi: { greeting: 'नमस्ते', help: 'मुझे मदद चाहिए', submit: 'अनुरोध भेजें', language: 'हिन्दी', flag: '🇮🇳' },
  ta: { greeting: 'வணக்கம்', help: 'எனக்கு உதவி வேண்டும்', submit: 'கோரிக்கை அனுப்பு', language: 'தமிழ்', flag: '🇮🇳' },
  bn: { greeting: 'নমস্কার', help: 'আমার সাহায্য দরকার', submit: 'অনুরোধ পাঠান', language: 'বাংলা', flag: '🇮🇳' }
};
