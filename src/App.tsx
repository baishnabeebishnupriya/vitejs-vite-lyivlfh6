import { useState, useEffect, useRef } from 'react';


// 1. Connect Gemini (Only import this once!)
import { sendMessageToGemini } from './geminiUtility';
// 2. Import Icons (Fixed syntax)
import { 
  LayoutDashboard, Pill, Stethoscope, Receipt, Users, LogOut, 
  Plus, Search, Trash2, Save, AlertCircle, CheckCircle, 
  TrendingUp, Calendar as CalendarIcon, Printer, ShoppingCart, 
  X, Settings, FileText, Palette, Building2, Edit 
} from 'lucide-react';


// ... existing interfaces ...
interface InventoryItem {
  id: string;
  name: string;
  batchNo: string;
  mfgDate: string;
  expiryDate: string;
  stock: number;
  price: number; // Rate (PTR)
  mrp: number;
  unit: string;
  manufacturer: string;
  hsn: string;
  gstRate: number;
}

interface Party {
  id: string;
  name: string;
  address: string;
  dlNo: string;
  phone: string;
  gstin: string;
  balance: number;
}

interface Doctor {
  id: string;
  name: string;
  specialty: string;
  hospital: string;
  phone: string;
  email: string;
  category: 'A' | 'B' | 'C'; // Importance category
}

interface Appointment {
  id: string;
  doctorId: string;
  doctorName: string;
  date: string; // YYYY-MM-DD
  time: string;
  status: 'Planned' | 'Completed' | 'Missed';
  notes: string; // Pre-call notes or Post-visit report
  productsDiscussed: string[];
}

interface CompanyProfile {
  name: string;
  address: string;
  dlNo: string;
  phone: string;
  email: string;
  gstin: string;
  bankName: string;
  accountNo: string;
  ifsc: string;
  terms: string;
}

interface InvoiceItem {
  productId: string;
  productName: string;
  batchNo: string;
  expDate: string;
  mfgDate: string;
  hsn: string;
  mrp: number;
  unit: string;
  quantity: number;
  rate: number;
  discountPercent: number;
  discountAmount: number;
  gstRate: number;
  taxableValue: number;
  gstAmount: number;
  total: number;
}

interface Invoice {
  id: string;
  invoiceNo: string;
  customerName: string;
  customerAddress: string;
  customerDlNo: string;
  customerPhone: string;
  customerGstin: string;
  paymentMode: string;
  items: InvoiceItem[];
  subTotal: number;
  totalTax: number;
  roundOff: number;
  grandTotal: number;
  date: string;
  dueDate: string;
  prevBalance: number;
  themeColor: string;
}

// ... existing defaults ...
const DEFAULT_COMPANY: CompanyProfile = {
  name: "XYIRIS PHARMACEUTICALS PVT LTD",
  address: "Plot No-658, Ground Floor, At/Po-Bharatpur, Ps-Khandagiri, Bhubaneswar, Odisha, Pin-751003",
  dlNo: "KH-23536/W, KH-23537/WC, KH-9104",
  phone: "7008490377",
  email: "xyirispharmaceuticals@gmail.com",
  gstin: "21AAACX32420128",
  bankName: "SBI BANK, SUM HOSPITAL, Bhubaneswar",
  accountNo: "39440414682",
  ifsc: "SBIN0016587",
  terms: "1. All disputes are subject to Bhubaneswar Jurisdiction.\n2. Goods once sold will not be taken back."
};

const THEME_COLORS = [
  { name: 'Vyapar Red', hex: '#ef4444', bg: 'bg-red-600', border: 'border-red-600', text: 'text-red-600', light: 'bg-red-50' },
  { name: 'Pharma Blue', hex: '#2563eb', bg: 'bg-blue-600', border: 'border-blue-600', text: 'text-blue-600', light: 'bg-blue-50' },
  { name: 'Medical Green', hex: '#059669', bg: 'bg-emerald-600', border: 'border-emerald-600', text: 'text-emerald-600', light: 'bg-emerald-50' },
  { name: 'Royal Purple', hex: '#7c3aed', bg: 'bg-violet-600', border: 'border-violet-600', text: 'text-violet-600', light: 'bg-violet-50' },
  { name: 'Slate Grey', hex: '#475569', bg: 'bg-slate-600', border: 'border-slate-600', text: 'text-slate-600', light: 'bg-slate-50' },
];

// --- Components ---

const Sidebar = ({ activeTab, setActiveTab, user, handleLogout }: any) => {
  const menuItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'billing', label: 'Billing / Sale', icon: Receipt },
    { id: 'parties', label: 'Parties', icon: Users },
    { id: 'inventory', label: 'Inventory', icon: Pill },
    { id: 'doctors', label: 'Doctor CRM', icon: Stethoscope },
    { id: 'sales', label: 'Sales Report', icon: TrendingUp },
    { id: 'settings', label: 'Settings', icon: Settings },
  ];

  return (
    <div className="w-64 bg-slate-900 text-white h-screen flex flex-col fixed left-0 top-0 z-50 shadow-xl hidden md:flex">
      <div className="p-6 border-b border-slate-700">
        <h1 className="text-2xl font-bold text-cyan-400 tracking-tight">XYIRIS <span className="text-white font-light">Pharma</span></h1>
        <p className="text-xs text-slate-400 mt-1">Enterprise Edition</p>
      </div>
      <nav className="flex-1 p-4 space-y-2">
        {menuItems.map((item) => (
          <button
            key={item.id}
            onClick={() => setActiveTab(item.id)}
            className={`w-full flex items-center space-x-3 px-4 py-3 rounded-lg transition-all ${
              activeTab === item.id ? 'bg-cyan-600 text-white shadow-md translate-x-1' : 'text-slate-400 hover:bg-slate-800 hover:text-white'
            }`}
          >
            <item.icon size={20} />
            <span className="font-medium">{item.label}</span>
          </button>
        ))}
      </nav>
      <div className="p-4 border-t border-slate-700 bg-slate-800">
        <button onClick={handleLogout} className="w-full flex items-center justify-center space-x-2 p-2 rounded bg-red-500/10 text-red-400 hover:bg-red-500 hover:text-white transition-colors">
          <LogOut size={16} /> <span className="text-sm">Sign Out</span>
        </button>
      </div>
    </div>
  );
};

// ... existing Dashboard, DoctorCRM, PartiesManager, InvoicePreviewModal, SettingsPage ...
// (Keeping all these components exactly as they were in the previous response)

const Dashboard = ({ inventory, invoices, appointments, parties }: any) => {
  // Metrics Calculations
  const totalRevenue = invoices.reduce((acc: number, curr: Invoice) => acc + curr.grandTotal, 0);
  const totalStockValue = inventory.reduce((acc: number, curr: InventoryItem) => acc + (curr.stock * curr.price), 0);
  const totalReceivables = parties.reduce((acc: number, curr: Party) => acc + curr.balance, 0);
  const todaysVisits = appointments.filter((a: Appointment) => a.date === new Date().toISOString().split('T')[0]).length;
  const lowStockItems = inventory.filter((i: InventoryItem) => i.stock < 20);

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0
    }).format(amount);
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold text-slate-800">Business Overview</h2>
        <span className="text-sm text-slate-500 bg-white px-3 py-1 rounded border">{new Date().toLocaleDateString('en-IN', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</span>
      </div>

      {/* Key Metrics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-white p-6 rounded-xl shadow-sm border border-l-4 border-l-emerald-500">
          <div className="flex justify-between items-start">
            <div>
              <p className="text-slate-500 text-xs font-bold uppercase mb-1">Total Revenue</p>
              <h3 className="text-2xl font-bold text-slate-800">{formatCurrency(totalRevenue)}</h3>
            </div>
            <div className="p-2 bg-emerald-50 text-emerald-600 rounded-lg">
              <TrendingUp size={24} />
            </div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-xl shadow-sm border border-l-4 border-l-blue-500">
          <div className="flex justify-between items-start">
            <div>
              <p className="text-slate-500 text-xs font-bold uppercase mb-1">Inventory Value</p>
              <h3 className="text-2xl font-bold text-slate-800">{formatCurrency(totalStockValue)}</h3>
            </div>
            <div className="p-2 bg-blue-50 text-blue-600 rounded-lg">
              <Pill size={24} />
            </div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-xl shadow-sm border border-l-4 border-l-orange-500">
          <div className="flex justify-between items-start">
            <div>
              <p className="text-slate-500 text-xs font-bold uppercase mb-1">Outstanding Dues</p>
              <h3 className="text-2xl font-bold text-slate-800">{formatCurrency(totalReceivables)}</h3>
            </div>
            <div className="p-2 bg-orange-50 text-orange-600 rounded-lg">
              <CreditCard size={24} />
            </div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-xl shadow-sm border border-l-4 border-l-purple-500">
          <div className="flex justify-between items-start">
            <div>
              <p className="text-slate-500 text-xs font-bold uppercase mb-1">Visits Today</p>
              <h3 className="text-2xl font-bold text-slate-800">{todaysVisits}</h3>
            </div>
            <div className="p-2 bg-purple-50 text-purple-600 rounded-lg">
              <Stethoscope size={24} />
            </div>
          </div>
        </div>
      </div>

      {/* Secondary Section: Recent Sales & Low Stock */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Recent Invoices */}
        <div className="lg:col-span-2 bg-white rounded-xl shadow-sm border overflow-hidden">
          <div className="p-4 border-b bg-slate-50 flex justify-between items-center">
            <h3 className="font-bold text-slate-700">Recent Transactions</h3>
            <button className="text-xs text-cyan-600 hover:underline font-medium">View All</button>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="text-xs text-slate-500 uppercase bg-white border-b">
                <tr>
                  <th className="p-3 pl-4">Date</th>
                  <th className="p-3">Invoice #</th>
                  <th className="p-3">Party Name</th>
                  <th className="p-3 text-right pr-4">Amount</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {invoices.slice(0, 5).map((inv: Invoice) => (
                  <tr key={inv.id} className="hover:bg-slate-50">
                    <td className="p-3 pl-4 text-slate-500">{new Date(inv.date).toLocaleDateString('en-IN', {day: '2-digit', month: 'short'})}</td>
                    <td className="p-3 font-mono text-xs text-slate-500">{inv.invoiceNo}</td>
                    <td className="p-3 font-medium text-slate-700">{inv.customerName}</td>
                    <td className="p-3 text-right pr-4 font-bold text-slate-800">{formatCurrency(inv.grandTotal)}</td>
                  </tr>
                ))}
                {invoices.length === 0 && (
                  <tr>
                    <td colSpan={4} className="p-8 text-center text-slate-400">No recent transactions recorded.</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Low Stock Alerts */}
        <div className="bg-white rounded-xl shadow-sm border overflow-hidden flex flex-col">
          <div className="p-4 border-b bg-red-50 flex items-center">
            <AlertCircle size={18} className="text-red-500 mr-2" />
            <h3 className="font-bold text-red-700">Low Stock Alerts</h3>
          </div>
          <div className="flex-1 overflow-y-auto p-2 space-y-2 max-h-[300px]">
            {lowStockItems.map((item: InventoryItem) => (
              <div key={item.id} className="flex justify-between items-center p-3 bg-white border border-slate-100 rounded-lg shadow-sm">
                <div>
                  <p className="font-medium text-slate-700 text-sm">{item.name}</p>
                  <p className="text-xs text-slate-400">Batch: {item.batchNo}</p>
                </div>
                <div className="text-right">
                  <span className="text-red-600 font-bold text-sm">{item.stock}</span>
                  <p className="text-[10px] text-slate-400 uppercase">{item.unit}</p>
                </div>
              </div>
            ))}
            {lowStockItems.length === 0 && (
              <div className="p-8 text-center text-slate-400 text-sm">
                <CheckCircle size={32} className="mx-auto text-emerald-200 mb-2" />
                All stock levels are healthy.
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

const DoctorCRM = ({ doctors, setDoctors, appointments, setAppointments }: any) => {
  const [view, setView] = useState<'calendar' | 'list'>('calendar');
  const [selectedDate, setSelectedDate] = useState<Date>(new Date());
  const [currentMonth, setCurrentMonth] = useState(new Date());
  const [isAddingDoctor, setIsAddingDoctor] = useState(false);
  const [isPlanningVisit, setIsPlanningVisit] = useState(false);
  
  const [doctorForm, setDoctorForm] = useState<Doctor>({ id: '', name: '', specialty: '', hospital: '', phone: '', email: '', category: 'B' });
  const [visitForm, setVisitForm] = useState<Partial<Appointment>>({ time: '10:00', doctorId: '', notes: '' });

  const daysInMonth = (date: Date) => new Date(date.getFullYear(), date.getMonth() + 1, 0).getDate();
  const startDayOfMonth = (date: Date) => new Date(date.getFullYear(), date.getMonth(), 1).getDay();

  const handleSaveDoctor = () => {
    if(!doctorForm.name) return alert("Name required");
    setDoctors([...doctors, { ...doctorForm, id: Date.now().toString() }]);
    setIsAddingDoctor(false);
    setDoctorForm({ id: '', name: '', specialty: '', hospital: '', phone: '', email: '', category: 'B' });
  };

  const handleSaveVisit = () => {
    if(!visitForm.doctorId) return alert("Select a doctor");
    const doc = doctors.find((d: Doctor) => d.id === visitForm.doctorId);
    const newVisit: Appointment = {
      id: Date.now().toString(),
      doctorId: visitForm.doctorId!,
      doctorName: doc?.name || 'Unknown',
      date: selectedDate.toISOString().split('T')[0],
      time: visitForm.time || '09:00',
      status: 'Planned',
      notes: visitForm.notes || '',
      productsDiscussed: []
    };
    setAppointments([...appointments, newVisit]);
    setIsPlanningVisit(false);
    setVisitForm({ time: '10:00', doctorId: '', notes: '' });
  };

  const toggleVisitStatus = (visit: Appointment) => {
    const updated = appointments.map((a: Appointment) => {
      if (a.id === visit.id) {
         if(a.status === 'Planned') return { ...a, status: 'Completed' };
         return a; // Keep as completed
      }
      return a;
    });
    setAppointments(updated);
  };

  const renderCalendar = () => {
    const days = [];
    const totalDays = daysInMonth(currentMonth);
    const startDay = startDayOfMonth(currentMonth);

    for (let i = 0; i < startDay; i++) {
      days.push(<div key={`empty-${i}`} className="h-24 bg-slate-50 border-r border-b"></div>);
    }

    for (let i = 1; i <= totalDays; i++) {
      const dateStr = `${currentMonth.getFullYear()}-${String(currentMonth.getMonth() + 1).padStart(2, '0')}-${String(i).padStart(2, '0')}`;
      const dayVisits = appointments.filter((a: Appointment) => a.date === dateStr);
      const isSelected = selectedDate.getDate() === i && selectedDate.getMonth() === currentMonth.getMonth();

      days.push(
        <div 
          key={i} 
          onClick={() => setSelectedDate(new Date(currentMonth.getFullYear(), currentMonth.getMonth(), i))}
          className={`h-24 border-r border-b p-2 cursor-pointer transition-colors hover:bg-cyan-50 ${isSelected ? 'bg-cyan-100 ring-2 ring-inset ring-cyan-500' : 'bg-white'}`}
        >
          <div className="flex justify-between items-start">
             <span className={`text-sm font-bold ${isSelected ? 'text-cyan-700' : 'text-slate-700'}`}>{i}</span>
             {dayVisits.length > 0 && (
               <span className="text-[10px] bg-cyan-200 text-cyan-800 px-1.5 rounded-full font-bold">{dayVisits.length}</span>
             )}
          </div>
          <div className="mt-1 space-y-1 overflow-hidden">
            {dayVisits.slice(0, 2).map((v: Appointment) => (
              <div key={v.id} className={`text-[10px] truncate px-1 rounded ${v.status === 'Completed' ? 'bg-emerald-100 text-emerald-700 line-through opacity-70' : 'bg-blue-100 text-blue-700'}`}>
                {v.doctorName}
              </div>
            ))}
            {dayVisits.length > 2 && <div className="text-[9px] text-slate-400 text-center">+ {dayVisits.length - 2} more</div>}
          </div>
        </div>
      );
    }
    return days;
  };

  return (
    <div className="flex flex-col h-full space-y-4">
      <div className="flex justify-between items-center bg-white p-4 rounded-xl border shadow-sm">
        <div className="flex space-x-2 bg-slate-100 p-1 rounded-lg">
           <button onClick={() => setView('calendar')} className={`px-4 py-1.5 rounded-md text-sm font-medium transition-all ${view === 'calendar' ? 'bg-white text-cyan-700 shadow' : 'text-slate-500 hover:text-slate-700'}`}>Calendar & Planner</button>
           <button onClick={() => setView('list')} className={`px-4 py-1.5 rounded-md text-sm font-medium transition-all ${view === 'list' ? 'bg-white text-cyan-700 shadow' : 'text-slate-500 hover:text-slate-700'}`}>Doctor Directory</button>
        </div>
        <div className="flex space-x-2">
           {view === 'list' && (
             <button onClick={() => setIsAddingDoctor(true)} className="flex items-center px-4 py-2 bg-cyan-600 text-white rounded-lg hover:bg-cyan-700 text-sm font-medium">
               <Plus size={16} className="mr-2"/> Add Doctor
             </button>
           )}
        </div>
      </div>

      {view === 'calendar' && (
        <div className="flex-1 flex gap-4 overflow-hidden">
           <div className="flex-1 bg-white rounded-xl border shadow-sm flex flex-col overflow-hidden">
              <div className="flex justify-between items-center p-4 border-b">
                 <h3 className="font-bold text-lg text-slate-800">{currentMonth.toLocaleString('default', { month: 'long', year: 'numeric' })}</h3>
                 <div className="flex space-x-2">
                    <button onClick={() => setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() - 1, 1))} className="p-1.5 hover:bg-slate-100 rounded"><ChevronLeft size={20}/></button>
                    <button onClick={() => setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() + 1, 1))} className="p-1.5 hover:bg-slate-100 rounded"><ChevronRight size={20}/></button>
                 </div>
              </div>
              <div className="grid grid-cols-7 bg-slate-50 border-b text-center text-xs font-bold text-slate-500 py-2 uppercase">
                <div>Sun</div><div>Mon</div><div>Tue</div><div>Wed</div><div>Thu</div><div>Fri</div><div>Sat</div>
              </div>
              <div className="grid grid-cols-7 flex-1 overflow-y-auto">
                {renderCalendar()}
              </div>
           </div>

           <div className="w-96 bg-white rounded-xl border shadow-sm flex flex-col">
              <div className="p-4 border-b bg-cyan-50 rounded-t-xl">
                 <h3 className="font-bold text-cyan-900 text-lg">Day Planner</h3>
                 <p className="text-cyan-600 text-sm">{selectedDate.toDateString()}</p>
              </div>
              
              <div className="flex-1 overflow-y-auto p-4 space-y-3">
                 {appointments.filter((a: Appointment) => a.date === selectedDate.toISOString().split('T')[0]).sort((a:any, b:any) => a.time.localeCompare(b.time)).map((visit: Appointment) => (
                    <div key={visit.id} className={`group relative p-3 rounded-lg border-l-4 shadow-sm transition-all ${visit.status === 'Completed' ? 'border-emerald-500 bg-emerald-50' : 'border-blue-500 bg-white hover:shadow-md'}`}>
                        <div className="flex justify-between items-start">
                           <div>
                              <div className="flex items-center text-xs text-slate-500 font-mono mb-1"><Clock size={12} className="mr-1"/> {visit.time}</div>
                              <h4 className={`font-bold ${visit.status === 'Completed' ? 'text-emerald-900' : 'text-slate-800'}`}>{visit.doctorName}</h4>
                              {visit.notes && <p className="text-xs text-slate-500 mt-1 italic">"{visit.notes}"</p>}
                           </div>
                           <button onClick={() => toggleVisitStatus(visit)} className={`p-1 rounded-full ${visit.status === 'Completed' ? 'text-emerald-600' : 'text-slate-300 hover:text-emerald-600'}`}>
                              <CheckCircle size={20} className={visit.status === 'Completed' ? 'fill-emerald-200' : ''} />
                           </button>
                        </div>
                    </div>
                 ))}
                 {appointments.filter((a: Appointment) => a.date === selectedDate.toISOString().split('T')[0]).length === 0 && (
                    <div className="text-center py-10">
                       <CalendarIcon size={48} className="mx-auto text-slate-200 mb-3" />
                       <p className="text-slate-400 text-sm">No visits planned for this day.</p>
                    </div>
                 )}
              </div>

              <div className="p-4 border-t bg-slate-50">
                  {!isPlanningVisit ? (
                    <button onClick={() => setIsPlanningVisit(true)} className="w-full py-2 bg-cyan-600 text-white rounded-lg font-bold hover:bg-cyan-700 shadow-sm flex justify-center items-center">
                      <Plus size={18} className="mr-2" /> Plan Visit
                    </button>
                  ) : (
                    <div className="space-y-3 bg-white p-3 rounded-lg border shadow-inner animate-in slide-in-from-bottom-2">
                       <div className="flex justify-between items-center mb-2">
                          <h4 className="text-xs font-bold uppercase text-slate-500">New Visit</h4>
                          <button onClick={() => setIsPlanningVisit(false)} className="text-slate-400 hover:text-slate-600"><X size={16}/></button>
                       </div>
                       <select className="w-full p-2 text-sm border rounded bg-slate-50" value={visitForm.doctorId} onChange={e => setVisitForm({...visitForm, doctorId: e.target.value})}>
                          <option value="">Select Doctor...</option>
                          {doctors.map((d: Doctor) => <option key={d.id} value={d.id}>{d.name} ({d.specialty})</option>)}
                       </select>
                       <div className="flex space-x-2">
                          <input type="time" className="w-1/2 p-2 text-sm border rounded bg-slate-50" value={visitForm.time} onChange={e => setVisitForm({...visitForm, time: e.target.value})} />
                          <input type="text" placeholder="Objective/Note" className="w-1/2 p-2 text-sm border rounded bg-slate-50" value={visitForm.notes} onChange={e => setVisitForm({...visitForm, notes: e.target.value})} />
                       </div>
                       <button onClick={handleSaveVisit} className="w-full py-1.5 bg-cyan-600 text-white text-sm rounded font-medium">Add to Schedule</button>
                    </div>
                  )}
              </div>
           </div>
        </div>
      )}

      {view === 'list' && (
        <div className="bg-white rounded-xl border shadow-sm overflow-hidden flex-1 flex flex-col">
            {isAddingDoctor && (
              <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
                 <div className="bg-white p-6 rounded-xl shadow-2xl w-full max-w-md relative">
                    <button onClick={() => setIsAddingDoctor(false)} className="absolute top-4 right-4 hover:bg-slate-100 p-2 rounded-full"><X size={20}/></button>
                    <h3 className="font-bold text-xl mb-4 text-slate-800">Add New Doctor</h3>
                    <div className="space-y-3">
                       <input className="w-full p-2 border rounded" placeholder="Doctor Name (e.g. Dr. Panda)" value={doctorForm.name} onChange={e => setDoctorForm({...doctorForm, name: e.target.value})} />
                       <input className="w-full p-2 border rounded" placeholder="Specialty (e.g. Cardiologist)" value={doctorForm.specialty} onChange={e => setDoctorForm({...doctorForm, specialty: e.target.value})} />
                       <input className="w-full p-2 border rounded" placeholder="Hospital / Clinic" value={doctorForm.hospital} onChange={e => setDoctorForm({...doctorForm, hospital: e.target.value})} />
                       <input className="w-full p-2 border rounded" placeholder="Phone Number" value={doctorForm.phone} onChange={e => setDoctorForm({...doctorForm, phone: e.target.value})} />
                       <select className="w-full p-2 border rounded" value={doctorForm.category} onChange={e => setDoctorForm({...doctorForm, category: e.target.value as any})}>
                          <option value="A">Class A (High Priority)</option>
                          <option value="B">Class B (Medium)</option>
                          <option value="C">Class C (Low)</option>
                       </select>
                       <button onClick={handleSaveDoctor} className="w-full py-2 bg-cyan-600 text-white font-bold rounded mt-2">Save to Directory</button>
                    </div>
                 </div>
              </div>
            )}

            <div className="overflow-auto">
               <table className="w-full text-sm text-left">
                  <thead className="bg-slate-50 text-slate-600 font-bold text-xs uppercase sticky top-0">
                     <tr>
                        <th className="p-4">Doctor Name</th>
                        <th className="p-4">Specialty</th>
                        <th className="p-4">Hospital</th>
                        <th className="p-4">Contact</th>
                        <th className="p-4 text-center">Class</th>
                     </tr>
                  </thead>
                  <tbody className="divide-y">
                     {doctors.map((doc: Doctor) => (
                        <tr key={doc.id} className="hover:bg-slate-50">
                           <td className="p-4 font-bold text-slate-800">{doc.name}</td>
                           <td className="p-4 text-slate-600">{doc.specialty}</td>
                           <td className="p-4 text-slate-600">{doc.hospital}</td>
                           <td className="p-4 text-slate-500">{doc.phone}</td>
                           <td className="p-4 text-center">
                              <span className={`px-2 py-1 rounded text-xs font-bold ${doc.category === 'A' ? 'bg-purple-100 text-purple-700' : doc.category === 'B' ? 'bg-blue-100 text-blue-700' : 'bg-slate-100 text-slate-600'}`}>
                                 {doc.category}
                              </span>
                           </td>
                        </tr>
                     ))}
                  </tbody>
               </table>
            </div>
        </div>
      )}
    </div>
  );
};

const PartiesManager = ({ parties, setParties }: any) => {
    const [isAdding, setIsAdding] = useState(false);
    const [searchTerm, setSearchTerm] = useState('');
    const [editingId, setEditingId] = useState<string | null>(null);
    const [partyForm, setPartyForm] = useState<Party>({
        id: '', name: '', address: '', dlNo: '', phone: '', gstin: '', balance: 0
    });

    const handleSave = () => {
        if (!partyForm.name) return alert("Party Name is required");
        
        if (editingId) {
            setParties(parties.map((p: Party) => p.id === editingId ? { ...partyForm, id: editingId } : p));
            setEditingId(null);
        } else {
            setParties([...parties, { ...partyForm, id: Date.now().toString() }]);
        }
        setIsAdding(false);
        setPartyForm({ id: '', name: '', address: '', dlNo: '', phone: '', gstin: '', balance: 0 });
    };

    const handleEdit = (party: Party) => {
        setPartyForm(party);
        setEditingId(party.id);
        setIsAdding(true);
    };

    const handleDelete = (id: string) => {
        if (confirm("Are you sure you want to delete this party?")) {
            setParties(parties.filter((p: Party) => p.id !== id));
        }
    };

    const filteredParties = parties.filter((p: Party) => p.name.toLowerCase().includes(searchTerm.toLowerCase()));

    return (
        <div className="space-y-4 h-full flex flex-col">
            <div className="flex justify-between items-center">
                <h2 className="text-2xl font-bold text-slate-800">Parties / Customers</h2>
                <button onClick={() => { setIsAdding(true); setEditingId(null); setPartyForm({ id: '', name: '', address: '', dlNo: '', phone: '', gstin: '', balance: 0 }); }} className="px-4 py-2 bg-cyan-600 text-white rounded-lg flex items-center hover:bg-cyan-700"><Plus size={18} className="mr-2"/> Add Party</button>
            </div>

            {/* Add/Edit Modal */}
            {isAdding && (
                <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
                    <div className="bg-white p-6 rounded-xl shadow-2xl w-full max-w-2xl relative">
                        <button onClick={() => setIsAdding(false)} className="absolute top-4 right-4 hover:bg-slate-100 p-2 rounded-full"><X size={20}/></button>
                        <h3 className="font-bold text-xl mb-6 text-slate-800">{editingId ? 'Edit Party' : 'Add New Party'}</h3>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div className="md:col-span-2">
                                <label className="text-xs font-bold text-slate-500 uppercase">Party Name</label>
                                <input className="w-full border p-2 rounded focus:ring-2 ring-cyan-500 outline-none" value={partyForm.name} onChange={e => setPartyForm({...partyForm, name: e.target.value})} placeholder="e.g. 20-20 Medical Store" />
                            </div>
                            <div className="md:col-span-2">
                                <label className="text-xs font-bold text-slate-500 uppercase">Billing Address</label>
                                <textarea className="w-full border p-2 rounded focus:ring-2 ring-cyan-500 outline-none h-20" value={partyForm.address} onChange={e => setPartyForm({...partyForm, address: e.target.value})} placeholder="Full Address" />
                            </div>
                            <div>
                                <label className="text-xs font-bold text-slate-500 uppercase">Mobile Number</label>
                                <input className="w-full border p-2 rounded focus:ring-2 ring-cyan-500 outline-none" value={partyForm.phone} onChange={e => setPartyForm({...partyForm, phone: e.target.value})} placeholder="+91..." />
                            </div>
                             <div>
                                <label className="text-xs font-bold text-slate-500 uppercase">Drug License No.</label>
                                <input className="w-full border p-2 rounded focus:ring-2 ring-cyan-500 outline-none" value={partyForm.dlNo} onChange={e => setPartyForm({...partyForm, dlNo: e.target.value})} placeholder="DL-XXXXX" />
                            </div>
                            <div>
                                <label className="text-xs font-bold text-slate-500 uppercase">GSTIN</label>
                                <input className="w-full border p-2 rounded focus:ring-2 ring-cyan-500 outline-none" value={partyForm.gstin} onChange={e => setPartyForm({...partyForm, gstin: e.target.value})} placeholder="21AAAA..." />
                            </div>
                            <div>
                                <label className="text-xs font-bold text-slate-500 uppercase">Opening Balance</label>
                                <input type="number" className="w-full border p-2 rounded focus:ring-2 ring-cyan-500 outline-none" value={partyForm.balance} onChange={e => setPartyForm({...partyForm, balance: parseFloat(e.target.value)})} placeholder="0.00" />
                            </div>
                        </div>
                        <div className="mt-6 flex justify-end space-x-3">
                             <button onClick={() => setIsAdding(false)} className="px-4 py-2 border rounded text-slate-600 hover:bg-slate-50">Cancel</button>
                             <button onClick={handleSave} className="px-6 py-2 bg-cyan-600 text-white rounded font-bold hover:bg-cyan-700">Save Details</button>
                        </div>
                    </div>
                </div>
            )}

            {/* Party List */}
            <div className="bg-white rounded-xl border overflow-hidden flex flex-col flex-1">
                <div className="p-4 border-b bg-slate-50">
                     <div className="relative max-w-md">
                        <Search size={18} className="absolute left-3 top-2.5 text-slate-400"/>
                        <input className="w-full pl-10 p-2 border rounded text-sm focus:outline-none focus:border-cyan-500" placeholder="Search parties by name..." value={searchTerm} onChange={e => setSearchTerm(e.target.value)} />
                    </div>
                </div>
                <div className="flex-1 overflow-auto">
                    <table className="w-full text-sm text-left">
                        <thead className="bg-white text-slate-500 font-bold text-xs uppercase sticky top-0 border-b shadow-sm">
                            <tr>
                                <th className="p-4">Party Name</th>
                                <th className="p-4">Contact</th>
                                <th className="p-4">GST / DL</th>
                                <th className="p-4 text-right">Balance</th>
                                <th className="p-4 text-center">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y">
                            {filteredParties.map((party: Party) => (
                                <tr key={party.id} className="hover:bg-slate-50">
                                    <td className="p-4">
                                        <div className="font-bold text-slate-800">{party.name}</div>
                                        <div className="text-xs text-slate-500 flex items-center mt-1"><MapPin size={10} className="mr-1"/> {party.address || 'No Address'}</div>
                                    </td>
                                    <td className="p-4 text-slate-600">
                                        <div className="flex items-center"><Phone size={12} className="mr-1"/> {party.phone || '-'}</div>
                                    </td>
                                    <td className="p-4 text-xs text-slate-500">
                                        <div>GST: {party.gstin || 'N/A'}</div>
                                        <div>DL: {party.dlNo || 'N/A'}</div>
                                    </td>
                                    <td className={`p-4 text-right font-bold ${party.balance > 0 ? 'text-red-600' : 'text-emerald-600'}`}>
                                        ₹{party.balance.toFixed(2)}
                                    </td>
                                    <td className="p-4 text-center space-x-2">
                                        <button onClick={() => handleEdit(party)} className="p-2 hover:bg-cyan-50 text-cyan-600 rounded"><Edit size={16}/></button>
                                        <button onClick={() => handleDelete(party.id)} className="p-2 hover:bg-red-50 text-red-600 rounded"><Trash2 size={16}/></button>
                                    </td>
                                </tr>
                            ))}
                            {filteredParties.length === 0 && (
                                <tr>
                                    <td colSpan={5} className="p-8 text-center text-slate-400">No parties found. Add a new party to get started.</td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
};

const InvoicePreviewModal = ({ invoice, company, onClose }: { invoice: Invoice, company: CompanyProfile, onClose: () => void }) => {
    const printRef = useRef<HTMLDivElement>(null);
    const theme = THEME_COLORS.find(c => c.hex === invoice.themeColor) || THEME_COLORS[0];

    const handlePrint = () => {
        const printContent = printRef.current?.innerHTML;
        const originalContent = document.body.innerHTML;
        if (printContent) {
            document.body.innerHTML = printContent;
            window.print();
            document.body.innerHTML = originalContent;
            window.location.reload();
        }
    };

    const numberToWords = (num: number) => {
        return "Rupees " + num.toFixed(0) + " Only";
    };

    return (
        <div className="fixed inset-0 bg-black/60 z-[100] flex items-center justify-center p-4 backdrop-blur-sm">
            <div className="bg-white rounded-lg shadow-2xl w-full max-w-4xl h-[90vh] flex flex-col">
                <div className="p-4 border-b flex justify-between items-center bg-slate-50 rounded-t-lg">
                    <h3 className="font-bold text-slate-700 flex items-center"><FileText size={20} className="mr-2"/> Invoice Preview</h3>
                    <div className="flex space-x-2">
                        <button onClick={handlePrint} className={`px-4 py-2 rounded text-white font-bold flex items-center ${theme.bg}`}><Printer size={16} className="mr-2"/> Print</button>
                        <button onClick={onClose} className="p-2 hover:bg-slate-200 rounded-full"><X size={20}/></button>
                    </div>
                </div>
                
                <div className="flex-1 overflow-y-auto p-8 bg-slate-100">
                    <div ref={printRef} className="bg-white p-8 shadow-sm max-w-[210mm] mx-auto min-h-[297mm] text-xs text-slate-800 font-sans">
                        
                        <div className="flex justify-between border-b-2 pb-4 mb-4" style={{ borderColor: theme.hex }}>
                            <div className="w-1/2 pr-4">
                                <h2 className={`text-lg font-bold uppercase ${theme.text} mb-2`}>Bill To</h2>
                                <h3 className="font-bold text-sm text-slate-800">{invoice.customerName}</h3>
                                <p className="whitespace-pre-wrap">{invoice.customerAddress}</p>
                                <p className="mt-1"><strong>DL No:</strong> {invoice.customerDlNo}</p>
                                <p><strong>Contact:</strong> {invoice.customerPhone}</p>
                                <p><strong>GSTIN:</strong> {invoice.customerGstin}</p>
                            </div>
                            <div className="w-1/2 pl-4 text-right border-l border-slate-200">
                                <h1 className={`text-xl font-bold uppercase ${theme.text}`}>{company.name}</h1>
                                <p className="text-[10px] mt-1">{company.address}</p>
                                <p className="mt-1"><strong>DL No:</strong> {company.dlNo}</p>
                                <p><strong>Contact:</strong> {company.phone} | {company.email}</p>
                                <p><strong>GSTIN:</strong> {company.gstin}</p>
                            </div>
                        </div>

                        <div className={`flex justify-between items-center p-2 mb-4 ${theme.light} border ${theme.border} rounded-sm`}>
                            <div><strong>Invoice No:</strong> {invoice.invoiceNo}</div>
                            <div><strong>Date:</strong> {invoice.date}</div>
                            <div><strong>Place of Supply:</strong> 21-Odisha</div>
                            <div><strong>Due Date:</strong> {invoice.dueDate}</div>
                        </div>

                        <table className="w-full mb-4 border-collapse">
                            <thead>
                                <tr className={`${theme.bg} text-white`}>
                                    <th className="p-2 border border-slate-300 text-left w-8">#</th>
                                    <th className="p-2 border border-slate-300 text-left">Item Name</th>
                                    <th className="p-2 border border-slate-300 text-center">HSN</th>
                                    <th className="p-2 border border-slate-300 text-center">Batch</th>
                                    <th className="p-2 border border-slate-300 text-center">Exp.</th>
                                    <th className="p-2 border border-slate-300 text-right">MRP</th>
                                    <th className="p-2 border border-slate-300 text-center">Qty</th>
                                    <th className="p-2 border border-slate-300 text-right">Rate</th>
                                    <th className="p-2 border border-slate-300 text-right">Disc</th>
                                    <th className="p-2 border border-slate-300 text-right">GST</th>
                                    <th className="p-2 border border-slate-300 text-right">Amount</th>
                                </tr>
                            </thead>
                            <tbody>
                                {invoice.items.map((item, i) => (
                                    <tr key={i}>
                                        <td className="p-2 border border-slate-200 text-center">{i + 1}</td>
                                        <td className="p-2 border border-slate-200 font-bold">{item.productName}</td>
                                        <td className="p-2 border border-slate-200 text-center">{item.hsn}</td>
                                        <td className="p-2 border border-slate-200 text-center">{item.batchNo}</td>
                                        <td className="p-2 border border-slate-200 text-center">{item.expDate}</td>
                                        <td className="p-2 border border-slate-200 text-right">{item.mrp.toFixed(2)}</td>
                                        <td className="p-2 border border-slate-200 text-center">{item.quantity} <span className="text-[8px]">{item.unit}</span></td>
                                        <td className="p-2 border border-slate-200 text-right">{item.rate.toFixed(2)}</td>
                                        <td className="p-2 border border-slate-200 text-right">
                                            <div>{item.discountAmount.toFixed(2)}</div>
                                            <div className="text-[8px]">({item.discountPercent}%)</div>
                                        </td>
                                        <td className="p-2 border border-slate-200 text-right">
                                            <div>{item.gstAmount.toFixed(2)}</div>
                                            <div className="text-[8px]">({item.gstRate}%)</div>
                                        </td>
                                        <td className="p-2 border border-slate-200 text-right font-bold">{item.total.toFixed(2)}</td>
                                    </tr>
                                ))}
                                {[...Array(Math.max(0, 5 - invoice.items.length))].map((_, i) => (
                                    <tr key={`empty-${i}`}><td className="p-4 border border-slate-200" colSpan={11}>&nbsp;</td></tr>
                                ))}
                            </tbody>
                        </table>

                        <div className="flex gap-4">
                            <div className="w-3/5">
                                <div className="mb-4">
                                    <p className="font-bold mb-1">Invoice Amount In Words:</p>
                                    <p className="italic bg-slate-50 p-2 border rounded">{numberToWords(invoice.grandTotal)}</p>
                                </div>
                                <div className="mb-4">
                                    <p className="font-bold mb-1">Bank Details:</p>
                                    <div className="border p-2 rounded text-xs">
                                        <p><strong>Bank:</strong> {company.bankName}</p>
                                        <p><strong>A/C No:</strong> {company.accountNo}</p>
                                        <p><strong>IFSC:</strong> {company.ifsc}</p>
                                    </div>
                                </div>
                                <div>
                                    <p className="font-bold mb-1">Terms & Conditions:</p>
                                    <p className="whitespace-pre-wrap text-[10px]">{company.terms}</p>
                                </div>
                            </div>

                            <div className="w-2/5">
                                <table className="w-full border mb-4">
                                    <tbody>
                                        <tr>
                                            <td className="p-2 border font-bold">Sub Total</td>
                                            <td className="p-2 border text-right">{invoice.subTotal.toFixed(2)}</td>
                                        </tr>
                                        <tr>
                                            <td className="p-2 border">Round Off</td>
                                            <td className="p-2 border text-right">{invoice.roundOff.toFixed(2)}</td>
                                        </tr>
                                        <tr className={`${theme.bg} text-white font-bold text-lg`}>
                                            <td className="p-2 border">Total</td>
                                            <td className="p-2 border text-right">₹ {invoice.grandTotal.toFixed(0)}.00</td>
                                        </tr>
                                    </tbody>
                                </table>
                                <div className="bg-slate-50 border p-2 rounded">
                                    <div className="flex justify-between mb-1"><span>Previous Balance:</span> <span>₹{invoice.prevBalance.toFixed(2)}</span></div>
                                    <div className="flex justify-between mb-1"><span>Current Bill:</span> <span>₹{invoice.grandTotal.toFixed(0)}.00</span></div>
                                    <div className="flex justify-between font-bold border-t pt-1 border-slate-300"><span>Net Payable:</span> <span>₹{(invoice.grandTotal + invoice.prevBalance).toFixed(2)}</span></div>
                                </div>
                                <div className="mt-8 text-center">
                                    <div className="h-12"></div>
                                    <p className="font-bold">Authorized Signatory</p>
                                    <p className="text-[10px]">{company.name}</p>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

const SettingsPage = ({ company, setCompany, themeColor, setThemeColor }: any) => {
    return (
        <div className="max-w-4xl mx-auto bg-white rounded-xl shadow-sm border border-slate-200 p-8">
            <h2 className="text-2xl font-bold text-slate-800 mb-6 flex items-center"><Settings className="mr-2"/> App Settings</h2>
            
            <div className="mb-8 border-b pb-8">
                <h3 className="text-lg font-bold text-slate-700 mb-4 flex items-center"><Palette className="mr-2"/> Invoice Theme Color</h3>
                <div className="flex gap-4">
                    {THEME_COLORS.map((c) => (
                        <button 
                            key={c.name}
                            onClick={() => setThemeColor(c.hex)}
                            className={`flex flex-col items-center gap-2 p-2 rounded-lg border-2 transition-all ${themeColor === c.hex ? 'border-slate-800 scale-105' : 'border-transparent hover:bg-slate-50'}`}
                        >
                            <div className={`w-12 h-12 rounded-full ${c.bg} shadow-md`}></div>
                            <span className="text-xs font-medium">{c.name}</span>
                        </button>
                    ))}
                </div>
            </div>

            <div>
                <h3 className="text-lg font-bold text-slate-700 mb-4 flex items-center"><Building2 className="mr-2"/> Company Profile</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="md:col-span-2">
                        <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Company Name</label>
                        <input className="w-full p-2 border rounded" value={company.name} onChange={e => setCompany({...company, name: e.target.value})} />
                    </div>
                    <div className="md:col-span-2">
                        <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Address</label>
                        <textarea className="w-full p-2 border rounded h-20" value={company.address} onChange={e => setCompany({...company, address: e.target.value})} />
                    </div>
                    <div>
                        <label className="block text-xs font-bold text-slate-500 uppercase mb-1">DL Numbers</label>
                        <input className="w-full p-2 border rounded" value={company.dlNo} onChange={e => setCompany({...company, dlNo: e.target.value})} />
                    </div>
                    <div>
                        <label className="block text-xs font-bold text-slate-500 uppercase mb-1">GSTIN</label>
                        <input className="w-full p-2 border rounded" value={company.gstin} onChange={e => setCompany({...company, gstin: e.target.value})} />
                    </div>
                    <div>
                        <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Bank Name</label>
                        <input className="w-full p-2 border rounded" value={company.bankName} onChange={e => setCompany({...company, bankName: e.target.value})} />
                    </div>
                    <div>
                        <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Account No</label>
                        <input className="w-full p-2 border rounded" value={company.accountNo} onChange={e => setCompany({...company, accountNo: e.target.value})} />
                    </div>
                    <div>
                        <label className="block text-xs font-bold text-slate-500 uppercase mb-1">IFSC Code</label>
                        <input className="w-full p-2 border rounded" value={company.ifsc} onChange={e => setCompany({...company, ifsc: e.target.value})} />
                    </div>
                </div>
            </div>
        </div>
    );
};

const Billing = ({ inventory, setInventory, setInvoices, user, company, themeColor, parties }: any) => {
  const [cart, setCart] = useState<InvoiceItem[]>([]);
  const [customer, setCustomer] = useState({
      name: '', address: '', dlNo: '', phone: '', gstin: '', prevBalance: 0
  });
  const [showPartySuggestions, setShowPartySuggestions] = useState(false);
  const [dates, setDates] = useState({
      invoiceDate: new Date().toISOString().split('T')[0],
      dueDate: new Date(Date.now() + 30*24*60*60*1000).toISOString().split('T')[0]
  });
  
  const [searchTerm, setSearchTerm] = useState('');
  const [showInvoice, setShowInvoice] = useState<Invoice | null>(null);

  const calculateLineItem = (item: InvoiceItem) => {
      const baseTotal = item.quantity * item.rate;
      const discountAmount = baseTotal * (item.discountPercent / 100);
      const taxableValue = baseTotal - discountAmount;
      const gstAmount = taxableValue * (item.gstRate / 100);
      const total = taxableValue + gstAmount;
      return { ...item, discountAmount, taxableValue, gstAmount, total };
  };

  const addToCart = (product: InventoryItem) => {
      const newItem: InvoiceItem = {
          productId: product.id,
          productName: product.name,
          batchNo: product.batchNo,
          expDate: product.expiryDate,
          mfgDate: product.mfgDate,
          hsn: product.hsn,
          mrp: product.mrp,
          unit: product.unit,
          quantity: 1,
          rate: product.price,
          discountPercent: 10, // Default discount from PDF example
          discountAmount: 0,
          gstRate: product.gstRate,
          taxableValue: 0,
          gstAmount: 0,
          total: 0
      };
      setCart([...cart, calculateLineItem(newItem)]);
  };

  const updateCartItem = (index: number, field: keyof InvoiceItem, value: any) => {
      const newCart = [...cart];
      newCart[index] = calculateLineItem({ ...newCart[index], [field]: value });
      setCart(newCart);
  };

  const handleCustomerSearch = (val: string) => {
      setCustomer({...customer, name: val});
      setShowPartySuggestions(true);
  };

  const selectParty = (party: Party) => {
      setCustomer({
          name: party.name,
          address: party.address,
          dlNo: party.dlNo,
          phone: party.phone,
          gstin: party.gstin,
          prevBalance: party.balance
      });
      setShowPartySuggestions(false);
  };

  const subTotal = cart.reduce((sum, item) => sum + item.taxableValue, 0);
  const totalTax = cart.reduce((sum, item) => sum + item.gstAmount, 0);
  const totalRaw = subTotal + totalTax;
  const grandTotal = Math.round(totalRaw);
  const roundOff = grandTotal - totalRaw;

  const handleSave = () => {
      if (!customer.name || cart.length === 0) return alert("Please fill customer details and add items.");
      
      const invoice: Invoice = {
          id: Date.now().toString(),
          invoiceNo: `XYR/IV/${Math.floor(Math.random() * 1000)}`,
          customerName: customer.name,
          customerAddress: customer.address,
          customerDlNo: customer.dlNo,
          customerPhone: customer.phone,
          customerGstin: customer.gstin,
          paymentMode: 'Credit',
          items: cart,
          subTotal,
          totalTax,
          roundOff,
          grandTotal,
          date: dates.invoiceDate,
          dueDate: dates.dueDate,
          prevBalance: customer.prevBalance,
          themeColor: themeColor
      };

      setInvoices((prev: any) => [invoice, ...prev]);
      setShowInvoice(invoice);
      setCart([]);
      setCustomer({ name: '', address: '', dlNo: '', phone: '', gstin: '', prevBalance: 0 });
  };

  const theme = THEME_COLORS.find(c => c.hex === themeColor) || THEME_COLORS[0];
  const filteredSuggestions = parties.filter((p: Party) => p.name.toLowerCase().includes(customer.name.toLowerCase()));

  return (
    <div className="flex flex-col h-full gap-4">
        {showInvoice && <InvoicePreviewModal invoice={showInvoice} company={company} onClose={() => setShowInvoice(null)} />}
        
        {/* Header - Customer & Invoice Details */}
        <div className={`bg-white p-4 rounded-xl shadow-sm border-t-4 ${theme.border}`}>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <div className="md:col-span-2 relative">
                    <label className="block text-xs font-bold text-slate-500 uppercase">Customer Name</label>
                    <input 
                        className="w-full p-2 border rounded bg-slate-50 focus:ring-2 ring-cyan-500 outline-none" 
                        placeholder="Search or Enter Name" 
                        value={customer.name} 
                        onChange={e => handleCustomerSearch(e.target.value)}
                        onBlur={() => setTimeout(() => setShowPartySuggestions(false), 200)}
                        onFocus={() => setShowPartySuggestions(true)}
                    />
                    {showPartySuggestions && customer.name && (
                        <div className="absolute z-10 w-full bg-white shadow-xl border rounded-b-lg mt-1 max-h-48 overflow-y-auto">
                            {filteredSuggestions.map(p => (
                                <div key={p.id} onClick={() => selectParty(p)} className="p-2 hover:bg-cyan-50 cursor-pointer border-b border-slate-100 last:border-none">
                                    <div className="font-bold text-sm">{p.name}</div>
                                    <div className="text-xs text-slate-500">{p.address ? p.address.slice(0,30)+'...' : 'No Address'}</div>
                                </div>
                            ))}
                            {filteredSuggestions.length === 0 && <div className="p-2 text-xs text-slate-400">No matching parties found</div>}
                        </div>
                    )}
                </div>
                <div>
                    <label className="block text-xs font-bold text-slate-500 uppercase">Invoice Date</label>
                    <input type="date" className="w-full p-2 border rounded" value={dates.invoiceDate} onChange={e => setDates({...dates, invoiceDate: e.target.value})} />
                </div>
                <div>
                    <label className="block text-xs font-bold text-slate-500 uppercase">Due Date</label>
                    <input type="date" className="w-full p-2 border rounded" value={dates.dueDate} onChange={e => setDates({...dates, dueDate: e.target.value})} />
                </div>
                
                {/* Expanded Details */}
                <div className="md:col-span-2">
                    <label className="block text-xs font-bold text-slate-500 uppercase">Address</label>
                    <input className="w-full p-2 border rounded" placeholder="Full Billing Address" value={customer.address} onChange={e => setCustomer({...customer, address: e.target.value})} />
                </div>
                <div>
                    <label className="block text-xs font-bold text-slate-500 uppercase">DL Number</label>
                    <input className="w-full p-2 border rounded" placeholder="Drug License No" value={customer.dlNo} onChange={e => setCustomer({...customer, dlNo: e.target.value})} />
                </div>
                <div>
                    <label className="block text-xs font-bold text-slate-500 uppercase">Prev. Balance</label>
                    <input type="number" className="w-full p-2 border rounded" value={customer.prevBalance} onChange={e => setCustomer({...customer, prevBalance: parseFloat(e.target.value)})} />
                </div>
            </div>
        </div>

        {/* Content Area */}
        <div className="flex-1 grid grid-cols-12 gap-4 min-h-0">
            {/* Product List */}
            <div className="col-span-3 bg-white rounded-xl border overflow-hidden flex flex-col">
                <div className="p-3 border-b bg-slate-50">
                    <div className="relative">
                        <Search size={16} className="absolute left-3 top-2.5 text-slate-400"/>
                        <input className="w-full pl-9 p-2 border rounded text-sm" placeholder="Search Product..." value={searchTerm} onChange={e => setSearchTerm(e.target.value)} />
                    </div>
                </div>
                <div className="flex-1 overflow-y-auto p-2 space-y-2">
                    {inventory.filter((i:any) => i.name.toLowerCase().includes(searchTerm.toLowerCase())).map((prod:any) => (
                        <div key={prod.id} onClick={() => addToCart(prod)} className="p-3 border rounded hover:bg-cyan-50 cursor-pointer group">
                            <div className="font-bold text-sm text-slate-700 group-hover:text-cyan-700">{prod.name}</div>
                            <div className="text-xs text-slate-500 flex justify-between mt-1">
                                <span>Stock: {prod.stock}</span>
                                <span className="font-bold">₹{prod.price}</span>
                            </div>
                        </div>
                    ))}
                </div>
            </div>

            {/* Cart Table */}
            <div className="col-span-9 bg-white rounded-xl border flex flex-col overflow-hidden">
                <div className="flex-1 overflow-auto">
                    <table className="w-full text-sm text-left">
                        <thead className="bg-slate-50 text-slate-600 font-bold text-xs uppercase sticky top-0">
                            <tr>
                                <th className="p-3">Product</th>
                                <th className="p-3 w-20 text-center">Batch</th>
                                <th className="p-3 w-16 text-right">MRP</th>
                                <th className="p-3 w-16 text-right">Rate</th>
                                <th className="p-3 w-16 text-center">Qty</th>
                                <th className="p-3 w-16 text-center">Disc%</th>
                                <th className="p-3 w-16 text-center">GST%</th>
                                <th className="p-3 w-24 text-right">Total</th>
                                <th className="p-3 w-10"></th>
                            </tr>
                        </thead>
                        <tbody className="divide-y">
                            {cart.map((item, i) => (
                                <tr key={i} className="hover:bg-slate-50">
                                    <td className="p-3">
                                        <div className="font-medium">{item.productName}</div>
                                        <div className="text-[10px] text-slate-400">Exp: {item.expDate}</div>
                                    </td>
                                    <td className="p-3 text-center text-xs">{item.batchNo}</td>
                                    <td className="p-3 text-right text-slate-500">{item.mrp}</td>
                                    <td className="p-3 text-right">
                                        <input className="w-16 text-right border rounded p-1" type="number" value={item.rate} onChange={e => updateCartItem(i, 'rate', parseFloat(e.target.value))} />
                                    </td>
                                    <td className="p-3 text-center">
                                        <input className="w-12 text-center border rounded p-1" type="number" value={item.quantity} onChange={e => updateCartItem(i, 'quantity', parseFloat(e.target.value))} />
                                    </td>
                                    <td className="p-3 text-center">
                                        <input className="w-12 text-center border rounded p-1" type="number" value={item.discountPercent} onChange={e => updateCartItem(i, 'discountPercent', parseFloat(e.target.value))} />
                                    </td>
                                    <td className="p-3 text-center text-xs">{item.gstRate}%</td>
                                    <td className="p-3 text-right font-bold">{item.total.toFixed(2)}</td>
                                    <td className="p-3 text-center">
                                        <button onClick={() => setCart(cart.filter((_, idx) => idx !== i))} className="text-slate-300 hover:text-red-500"><Trash2 size={16}/></button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
                
                {/* Footer Summary */}
                <div className="p-4 border-t bg-slate-50 flex justify-end gap-8 items-center">
                    <div className="text-right text-sm text-slate-600 space-y-1">
                        <div>Sub Total: {subTotal.toFixed(2)}</div>
                        <div>Total Tax: {totalTax.toFixed(2)}</div>
                        <div>Round Off: {roundOff.toFixed(2)}</div>
                    </div>
                    <div className={`text-3xl font-bold ${theme.text}`}>
                        ₹ {grandTotal.toFixed(2)}
                    </div>
                    <button onClick={handleSave} className={`px-8 py-3 rounded-lg text-white font-bold shadow-lg ${theme.bg} hover:opacity-90`}>
                        Save & Print
                    </button>
                </div>
            </div>
        </div>
    </div>
  );
};

const Inventory = ({ inventory, setInventory }: any) => {
    const [isAdding, setIsAdding] = useState(false);
    const [newItem, setNewItem] = useState({
        name: '', batchNo: '', mfgDate: '', expiryDate: '', stock: 0, price: 0, mrp: 0, unit: '10 TABS', manufacturer: '', hsn: '', gstRate: 12
    });

    const handleAdd = () => {
        setInventory([...inventory, { id: Date.now().toString(), ...newItem }]);
        setIsAdding(false);
    };

    return (
        <div className="space-y-4">
            <div className="flex justify-between items-center">
                <h2 className="text-2xl font-bold text-slate-800">Inventory</h2>
                <button onClick={() => setIsAdding(true)} className="px-4 py-2 bg-cyan-600 text-white rounded-lg flex items-center"><Plus size={18} className="mr-2"/> Add Product</button>
            </div>

            {isAdding && (
                <div className="bg-white p-6 rounded-xl border shadow-lg relative">
                    <button onClick={() => setIsAdding(false)} className="absolute top-4 right-4"><X/></button>
                    <h3 className="font-bold text-lg mb-4">Add New Product</h3>
                    <div className="grid grid-cols-4 gap-4">
                        <div className="col-span-2"><label className="text-xs font-bold">Name</label><input className="w-full border p-2 rounded" value={newItem.name} onChange={e => setNewItem({...newItem, name: e.target.value})} /></div>
                        <div><label className="text-xs font-bold">Batch No</label><input className="w-full border p-2 rounded" value={newItem.batchNo} onChange={e => setNewItem({...newItem, batchNo: e.target.value})} /></div>
                        <div><label className="text-xs font-bold">HSN</label><input className="w-full border p-2 rounded" value={newItem.hsn} onChange={e => setNewItem({...newItem, hsn: e.target.value})} /></div>
                        <div><label className="text-xs font-bold">Mfg Date</label><input type="date" className="w-full border p-2 rounded" value={newItem.mfgDate} onChange={e => setNewItem({...newItem, mfgDate: e.target.value})} /></div>
                        <div><label className="text-xs font-bold">Exp Date</label><input type="date" className="w-full border p-2 rounded" value={newItem.expiryDate} onChange={e => setNewItem({...newItem, expiryDate: e.target.value})} /></div>
                        <div><label className="text-xs font-bold">MRP</label><input type="number" className="w-full border p-2 rounded" value={newItem.mrp} onChange={e => setNewItem({...newItem, mrp: parseFloat(e.target.value)})} /></div>
                        <div><label className="text-xs font-bold text-emerald-600">PTR (Rate)</label><input type="number" className="w-full border p-2 rounded bg-emerald-50" value={newItem.price} onChange={e => setNewItem({...newItem, price: parseFloat(e.target.value)})} /></div>
                        <div><label className="text-xs font-bold">Stock</label><input type="number" className="w-full border p-2 rounded" value={newItem.stock} onChange={e => setNewItem({...newItem, stock: parseFloat(e.target.value)})} /></div>
                        <div><label className="text-xs font-bold">Unit</label><input className="w-full border p-2 rounded" placeholder="e.g., 10 ML" value={newItem.unit} onChange={e => setNewItem({...newItem, unit: e.target.value})} /></div>
                        <div><label className="text-xs font-bold">GST %</label><input type="number" className="w-full border p-2 rounded" value={newItem.gstRate} onChange={e => setNewItem({...newItem, gstRate: parseFloat(e.target.value)})} /></div>
                    </div>
                    <button onClick={handleAdd} className="mt-4 px-6 py-2 bg-cyan-600 text-white rounded-lg">Save Product</button>
                </div>
            )}

            <div className="bg-white rounded-xl border overflow-hidden">
                <table className="w-full text-sm text-left">
                    <thead className="bg-slate-50 font-bold text-slate-600 uppercase text-xs">
                        <tr><th className="p-4">Product</th><th className="p-4">Batch</th><th className="p-4">Mfg / Exp</th><th className="p-4">MRP</th><th className="p-4">Rate</th><th className="p-4">Stock</th></tr>
                    </thead>
                    <tbody className="divide-y">
                        {inventory.map((item: any) => (
                            <tr key={item.id} className="hover:bg-slate-50">
                                <td className="p-4 font-medium">{item.name}<div className="text-xs text-slate-400">{item.manufacturer}</div></td>
                                <td className="p-4">{item.batchNo}</td>
                                <td className="p-4 text-xs"><div>M: {item.mfgDate}</div><div>E: {item.expiryDate}</div></td>
                                <td className="p-4">₹{item.mrp}</td>
                                <td className="p-4 font-bold text-emerald-600">₹{item.price}</td>
                                <td className="p-4"><span className="px-2 py-1 rounded bg-slate-100 font-bold text-xs">{item.stock} {item.unit}</span></td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
};

// --- SalesHistory Component ---
const SalesHistory = ({ invoices, company }: any) => {
    const [searchTerm, setSearchTerm] = useState('');
    const [selectedInvoice, setSelectedInvoice] = useState<Invoice | null>(null);

    const filteredInvoices = invoices.filter((inv: Invoice) => 
        inv.customerName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        inv.invoiceNo.toLowerCase().includes(searchTerm.toLowerCase())
    );

    const formatCurrency = (amount: number) => {
        return new Intl.NumberFormat('en-IN', {
            style: 'currency',
            currency: 'INR',
            maximumFractionDigits: 2
        }).format(amount);
    };

    return (
        <div className="space-y-6 h-full flex flex-col">
            {selectedInvoice && <InvoicePreviewModal invoice={selectedInvoice} company={company} onClose={() => setSelectedInvoice(null)} />}
            
            <div className="flex justify-between items-center">
                <h2 className="text-2xl font-bold text-slate-800">Sales History</h2>
            </div>

            <div className="bg-white rounded-xl border overflow-hidden flex flex-col flex-1">
                <div className="p-4 border-b bg-slate-50">
                     <div className="relative max-w-md">
                        <Search size={18} className="absolute left-3 top-2.5 text-slate-400"/>
                        <input 
                            className="w-full pl-10 p-2 border rounded text-sm focus:outline-none focus:border-cyan-500" 
                            placeholder="Search by customer or invoice no..." 
                            value={searchTerm} 
                            onChange={e => setSearchTerm(e.target.value)} 
                        />
                    </div>
                </div>
                <div className="flex-1 overflow-auto">
                    <table className="w-full text-sm text-left">
                        <thead className="bg-white text-slate-500 font-bold text-xs uppercase sticky top-0 border-b shadow-sm">
                            <tr>
                                <th className="p-4">Date</th>
                                <th className="p-4">Invoice #</th>
                                <th className="p-4">Customer</th>
                                <th className="p-4 text-center">Mode</th>
                                <th className="p-4 text-right">Amount</th>
                                <th className="p-4 text-center">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y">
                            {filteredInvoices.map((inv: Invoice) => (
                                <tr key={inv.id} className="hover:bg-slate-50">
                                    <td className="p-4 text-slate-500">{new Date(inv.date).toLocaleDateString('en-IN')}</td>
                                    <td className="p-4 font-mono text-xs font-bold text-slate-700">{inv.invoiceNo}</td>
                                    <td className="p-4 font-bold text-slate-800">{inv.customerName}</td>
                                    <td className="p-4 text-center">
                                        <span className={`px-2 py-1 rounded text-xs font-bold ${inv.paymentMode === 'Cash' ? 'bg-green-100 text-green-700' : 'bg-orange-100 text-orange-700'}`}>
                                            {inv.paymentMode}
                                        </span>
                                    </td>
                                    <td className="p-4 text-right font-bold text-slate-800">
                                        {formatCurrency(inv.grandTotal)}
                                    </td>
                                    <td className="p-4 text-center">
                                        <button 
                                            onClick={() => setSelectedInvoice(inv)} 
                                            className="p-2 hover:bg-cyan-50 text-cyan-600 rounded transition-colors flex items-center justify-center mx-auto"
                                            title="View Invoice"
                                        >
                                            <Eye size={18} className="mr-1"/> View
                                        </button>
                                    </td>
                                </tr>
                            ))}
                            {filteredInvoices.length === 0 && (
                                <tr>
                                    <td colSpan={6} className="p-12 text-center text-slate-400">
                                        <div className="flex flex-col items-center">
                                            <Receipt size={48} className="text-slate-200 mb-2"/>
                                            <p>No sales records found matching your search.</p>
                                        </div>
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
};

// --- App Component ---
export default function App() {
    const [activeTab, setActiveTab] = useState('dashboard'); 
    const [user, setUser] = useState({ name: 'Admin' });
    
    // State for customizations
    const [themeColor, setThemeColor] = useState('#2563eb'); 
    const [company, setCompany] = useState<CompanyProfile>(DEFAULT_COMPANY);
    
    const [inventory, setInventory] = useState<InventoryItem[]>([
        { id: '1', name: 'IRISGEL EYEDROPS', batchNo: 'SH2508', mfgDate: '2025-08-01', expiryDate: '2027-07-31', stock: 100, price: 125.71, mrp: 165.00, unit: '10 ML', manufacturer: 'Xyiris', hsn: '30049099', gstRate: 5 },
        { id: '2', name: 'HYLURIS EYE DROPS', batchNo: 'SH2504', mfgDate: '2025-04-01', expiryDate: '2027-03-31', stock: 50, price: 213.57, mrp: 280.31, unit: '10 ML', manufacturer: 'Xyiris', hsn: '30049099', gstRate: 5 },
    ]);
    
    // Mock Parties Data
    const [parties, setParties] = useState<Party[]>([
        { id: '1', name: '20-20 Medical Store', address: 'Plot no-347, Bhubaneswar Eye Institute, Patia.', dlNo: 'KH 22708/R, KH-22709/RC', phone: '9437977033', gstin: '21ATDPP6750G1ZT', balance: 69897 },
        { id: '2', name: 'Apollo Pharmacy', address: 'Janpath Unit-3, Bhubaneswar', dlNo: 'KH 11208/R', phone: '9876543210', gstin: '21AAACX1234A1Z5', balance: 0 }
    ]);

    // Mock Doctors Data
    const [doctors, setDoctors] = useState<Doctor[]>([
        { id: '1', name: 'Dr. Ramesh Panda', specialty: 'Cardiologist', hospital: 'Apollo Hospital', phone: '9876543210', email: 'ramesh@apollo.com', category: 'A' },
        { id: '2', name: 'Dr. Sita Devi', specialty: 'Dermatologist', hospital: 'Care Clinic', phone: '9123456789', email: 'sita@care.com', category: 'B' }
    ]);

    // Mock Appointments
    const [appointments, setAppointments] = useState<Appointment[]>([
        { id: '1', doctorId: '1', doctorName: 'Dr. Ramesh Panda', date: new Date().toISOString().split('T')[0], time: '10:00', status: 'Planned', notes: 'Discuss new hypertension drug', productsDiscussed: [] }
    ]);

    const [invoices, setInvoices] = useState<Invoice[]>([]);

    return (
        <div className="flex h-screen bg-slate-100 font-sans text-slate-800">
            <Sidebar activeTab={activeTab} setActiveTab={setActiveTab} user={user} handleLogout={() => {}} />
            <div className="flex-1 md:ml-64 p-6 overflow-y-auto">
                <div className="max-w-7xl mx-auto h-full">
                    {activeTab === 'billing' && <Billing inventory={inventory} setInventory={setInventory} setInvoices={setInvoices} user={user} company={company} themeColor={themeColor} parties={parties} />}
                    {activeTab === 'parties' && <PartiesManager parties={parties} setParties={setParties} />}
                    {activeTab === 'doctors' && <DoctorCRM doctors={doctors} setDoctors={setDoctors} appointments={appointments} setAppointments={setAppointments} />}
                    {activeTab === 'inventory' && <Inventory inventory={inventory} setInventory={setInventory} />}
                    {activeTab === 'settings' && <SettingsPage company={company} setCompany={setCompany} themeColor={themeColor} setThemeColor={setThemeColor} />}
                    {activeTab === 'dashboard' && <Dashboard inventory={inventory} invoices={invoices} appointments={appointments} parties={parties} />}
                    {activeTab === 'sales' && <SalesHistory invoices={invoices} company={company} />}
                </div>
            </div>
        </div>
    );
}
