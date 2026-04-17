import { useState } from 'react';
import { AlertCircle, CheckCircle2, Loader2, Hospital } from 'lucide-react';

const INITIAL_STATE = {
  firstName: '',
  lastName: '',
  dob: '',
  gender: 'Select Gender',
  phone: '',
  email: '',
  address: {
    doorNo: '',
    buildingName: '',
    streetName: '',
    city: '',
    state: ''
  },
  identityType: 'Select Identity Type',
  identityNumber: ''
};

function App() {
  const [formData, setFormData] = useState(INITIAL_STATE);
  const [loading, setLoading] = useState(false);
  const [response, setResponse] = useState<any>(null);

  const handleChange = (e: any) => {
    const { name, value } = e.target;
    if (name.includes('.')) {
      const [parent, child] = name.split('.');
      setFormData(prev => ({
        ...prev,
        [parent]: {
          ...(prev as any)[parent],
          [child]: value
        }
      }));
    } else {
      setFormData(prev => ({ ...prev, [name]: value }));
    }
  };

  const handleSubmit = async (e: any) => {
    e.preventDefault();
    setLoading(true);
    setResponse(null);

    try {
      const res = await fetch('http://localhost:5000/api/patients/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      });
      const data = await res.json();
      
      if (res.ok) {
        setResponse({ type: 'success', data });
        setFormData(INITIAL_STATE); // Clear form on success
      } else if (res.status === 409) {
        setResponse({ type: 'duplicate', data });
      } else {
        setResponse({ type: 'error', data });
      }
    } catch (err) {
      setResponse({ type: 'error', data: { message: 'Network error or server unavailable' } });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-container">
      <div className="header">
        <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '1rem' }}>
          <Hospital size={48} color="var(--primary-color)" />
        </div>
        <h1>New Patient Registration</h1>
        <p>Complete your profile to securely access appointments and care services.</p>
      </div>

      {response && response.type === 'success' && (
        <div className="message-banner success">
          <CheckCircle2 size={24} />
          <div>
            <strong>{response.data.message}</strong>
            <p>MRN: <span className="mrn-highlight">{response.data.mrn}</span></p>
          </div>
        </div>
      )}

      {response && response.type === 'duplicate' && (
        <div className="message-banner error">
          <AlertCircle size={24} />
          <div>
            <strong>{response.data.message}</strong>
            <p>Existing MRN: <span className="mrn-highlight">{response.data.existing_mrn}</span></p>
          </div>
        </div>
      )}

      {response && response.type === 'error' && (
        <div className="message-banner error">
          <AlertCircle size={24} />
          <div>
            <strong>{response.data.message}</strong>
            {response.data.errors && (
              <ul style={{ marginTop: '0.5rem', marginLeft: '1.5rem' }}>
                {response.data.errors.map((err: string, i: number) => (
                  <li key={i}>{err}</li>
                ))}
              </ul>
            )}
          </div>
        </div>
      )}

      <form onSubmit={handleSubmit}>
        <div className="section-title">Personal Details</div>
        <div className="form-grid">
          <div className="input-group">
            <label>First Name <span className="required">*</span></label>
            <input 
              type="text" 
              name="firstName" 
              placeholder="e.g., Jane" 
              value={formData.firstName} 
              onChange={handleChange} 
              required 
            />
          </div>
          <div className="input-group">
            <label>Last Name <span className="required">*</span></label>
            <input 
              type="text" 
              name="lastName" 
              placeholder="e.g., Smith" 
              value={formData.lastName} 
              onChange={handleChange} 
              required 
            />
          </div>
        </div>

        <div className="section-title">Demographics</div>
        <div className="form-grid">
          <div className="input-group">
            <label>Date of Birth <span className="required">*</span></label>
            <input 
              type="date" 
              name="dob" 
              value={formData.dob} 
              onChange={handleChange} 
              required 
            />
          </div>
          <div className="input-group">
            <label>Gender <span className="required">*</span></label>
            <select name="gender" value={formData.gender} onChange={handleChange} required>
              <option disabled>Select Gender</option>
              <option>Male</option>
              <option>Female</option>
              <option>Other</option>
            </select>
          </div>
        </div>

        <div className="section-title">Contact Information</div>
        <div className="form-grid">
          <div className="input-group">
            <label>Phone Number <span className="required">*</span></label>
            <input 
              type="text" 
              name="phone" 
              placeholder="9876543210" 
              value={formData.phone} 
              onChange={handleChange} 
              required 
            />
          </div>
          <div className="input-group">
            <label>Email Address</label>
            <input 
              type="email" 
              name="email" 
              placeholder="user.name@example.com" 
              value={formData.email} 
              onChange={handleChange} 
            />
          </div>
        </div>

        <div className="section-title">Address</div>
        <div className="form-grid">
          <div className="input-group">
            <label>Door / Flat No <span className="required">*</span></label>
            <input 
              type="text" 
              name="address.doorNo" 
              placeholder="e.g., 12B" 
              value={formData.address.doorNo} 
              onChange={handleChange} 
              required 
            />
          </div>
          <div className="input-group">
            <label>Building Name <span className="required">*</span></label>
            <input 
              type="text" 
              name="address.buildingName" 
              placeholder="e.g., Sunrise Apartments" 
              value={formData.address.buildingName} 
              onChange={handleChange} 
              required 
            />
          </div>
          <div className="input-group">
            <label>Street Name <span className="required">*</span></label>
            <input 
              type="text" 
              name="address.streetName" 
              placeholder="e.g., MG Road" 
              value={formData.address.streetName} 
              onChange={handleChange} 
              required 
            />
          </div>
          <div className="input-group">
            <label>City <span className="required">*</span></label>
            <input 
              type="text" 
              name="address.city" 
              placeholder="e.g., Chennai" 
              value={formData.address.city} 
              onChange={handleChange} 
              required 
            />
          </div>
          <div className="input-group" style={{ gridColumn: '1 / -1' }}>
            <label>State <span className="required">*</span></label>
            <input 
              type="text" 
              name="address.state" 
              placeholder="e.g., Tamil Nadu" 
              value={formData.address.state} 
              onChange={handleChange} 
              required 
            />
          </div>
        </div>

        <div className="section-title">Identity</div>
        <div className="form-grid">
          <div className="input-group">
            <label>Identity Type <span className="required">*</span></label>
            <select name="identityType" value={formData.identityType} onChange={handleChange} required>
              <option disabled>Select Identity Type</option>
              <option>Aadhaar Card</option>
              <option>Driver License</option>
              <option>Voter ID</option>
            </select>
          </div>
          <div className="input-group">
            <label>Identity Number <span className="required">*</span></label>
            <input 
              type="text" 
              name="identityNumber" 
              placeholder="Enter identity number" 
              value={formData.identityNumber} 
              onChange={handleChange} 
              required 
            />
          </div>
        </div>

        <button type="submit" className="btn-submit" disabled={loading}>
          {loading ? (
             <span style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem' }}>
               <Loader2 className="animate-spin" /> Processing...
             </span>
          ) : 'Create Account'}
        </button>
        
        <p style={{ textAlign: 'center', marginTop: '1rem', fontSize: '0.9rem', color: 'var(--text-light)' }}>
          By clicking Create Account, you agree to our Terms of Service and Privacy Policy.
        </p>
      </form>
    </div>
  );
}

export default App;
