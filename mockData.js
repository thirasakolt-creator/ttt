// Centralized mock data — edit planets/orbits/HUD values here only.
// Shape maps 1:1 to future Supabase tables (profiles, orbits, accounts).
const CFG = {
  user: { name: 'โอฬาร', balance: 45850, income: 35000, expense: 12500 },
  epoch: Date.UTC(2026, 0, 1), // fixed clock => positions identical every session
  orbits: [
    { level: 1, name: 'ความสัมพันธ์', radius: 3.0, orbitalSpeed: 0.07, color: 0x6fb7ff },
    { level: 2, name: 'รายจ่ายประจำ', radius: 4.9, orbitalSpeed: 0.045, color: 0x7dffb0 },
    { level: 3, name: 'รายจ่ายอื่น ๆ', radius: 6.8, orbitalSpeed: 0.03, color: 0xffb86f }
  ],
  // texture: rocky | gas | ocean | ice | lava | desert
  planets: [
    { id: 'p-wife', name: 'ภรรยา', type: 'person', orbitLevel: 1, size: 0.5, initialAngle: 0, rotationSpeed: 0.5, texture: 'ocean', description: 'เงินใช้จ่ายของภรรยา', mockBalance: 8200 },
    { id: 'p-child', name: 'ลูก', type: 'person', orbitLevel: 1, size: 0.38, initialAngle: 3.14, rotationSpeed: 0.7, texture: 'ice', description: 'ค่าเล่าเรียนและค่าใช้จ่ายของลูก', mockBalance: 5000 },
    { id: 'p-rent', name: 'ค่าเช่าบ้าน', type: 'recurring', orbitLevel: 2, size: 0.55, initialAngle: 0.5, rotationSpeed: 0.3, texture: 'desert', description: 'ค่าเช่าบ้านรายเดือน', mockBalance: 6500 },
    { id: 'p-car', name: 'ค่างวดรถ', type: 'recurring', orbitLevel: 2, size: 0.46, initialAngle: 2.6, rotationSpeed: 0.4, texture: 'rocky', description: 'ค่างวดรถยนต์', mockBalance: 7200 },
    { id: 'p-util', name: 'สาธารณูปโภค', type: 'recurring', orbitLevel: 2, size: 0.36, initialAngle: 4.7, rotationSpeed: 0.6, texture: 'lava', description: 'ค่าไฟ ค่าน้ำ ค่าอินเทอร์เน็ต', mockBalance: 2800 },
    { id: 'p-self', name: 'ใช้จ่ายส่วนตัว', type: 'other', orbitLevel: 3, size: 0.52, initialAngle: 1.0, rotationSpeed: 0.25, texture: 'gas', description: 'ค่าใช้จ่ายส่วนตัวทั่วไป', mockBalance: 4150 },
    { id: 'p-trip', name: 'ท่องเที่ยว', type: 'saving', orbitLevel: 3, size: 0.42, initialAngle: 4.1, rotationSpeed: 0.35, texture: 'ocean', description: 'เป้าหมายออมเพื่อเที่ยว', mockBalance: 12000 }
  ,
    { id: 'p-save', name: 'เงินออมฉุกเฉิน', type: 'saving', orbitLevel: 3, size: 0.45, initialAngle: 2.55, rotationSpeed: 0.3, texture: 'ice', description: 'เงินออมสำรองฉุกเฉิน', mockBalance: 0 }
  ],
  incomeSources: ['เงินเดือน', 'ธุรกิจ', 'ดอกเบี้ย/ปันผล', 'ฟรีแลนซ์', 'อื่น ๆ']
};
