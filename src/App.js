import React, { useState } from 'react';
import './App.css';

const API_URL = 'https://n8n.agd.org.au/webhook/enrolments';

function App() {
  const [step, setStep] = useState(0);
  const [accountType, setAccountType] = useState(null);
  const [existingAccountId, setExistingAccountId] = useState(null);
  const [account, setAccount] = useState({ firstName: '', lastName: '', contactEmail: '', contactPhone: '', street: '', suburb: '', state: '', postcode: '' });
  const [students, setStudents] = useState([]);
  const [selfEnroll, setSelfEnroll] = useState(false);
  const [error, setError] = useState('');

  const checkEmail = async (email) => {
    try {
      const res = await fetch(API_URL, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ action: 'lookup', lookup: email }) });
      if (!res.ok) throw new Error('Failed to check email');
      const result = await res.json();
      if (result.found) {
        setExistingAccountId(result.accountId);
        setAccountType('existing');
        setStep(2);
      } else {
        setAccountType('new');
        setAccount({ ...account, contactEmail: email });
        setStep(1);
      }
    } catch (err) {
      setError(err.message);
    }
  };

  const addStudent = (prefill = false) => {
    const newStudent = prefill ? { firstName: account.firstName, lastName: account.lastName, dob: '', email: account.contactEmail, mobile: account.contactPhone, emergencyContactName: '', emergencyContactNumber: '', medicalConditions: '' } : { firstName: '', lastName: '', dob: '', email: '', mobile: '', emergencyContactName: '', emergencyContactNumber: '', medicalConditions: '' };
    setStudents([...students, newStudent]);
  };

  const updateStudent = (idx, field, value) => {
    const updated = [...students];
    updated[idx][field] = value;
    setStudents(updated);
  };

  const removeStudent = (idx) => setStudents(students.filter((_, i) => i !== idx));

  const submitForm = async () => {
    const data = { students };
    if (existingAccountId) {
      data.action = 'addToExisting';
      data.accountId = existingAccountId;
    } else {
      data.action = 'enrol';
      data.account = { ...account, billingAddress: `${account.street}, ${account.suburb} ${account.state} ${account.postcode}` };
    }
    try {
      const res = await fetch(API_URL, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data) });
      if (res.ok) setStep(4);
      else throw new Error('Submission failed');
    } catch (err) {
      setError(err.message);
    }
  };

  const progress = ((step / (existingAccountId ? 3 : 4)) * 100);

  return (
    <div className="container">
      <div className="header">
        <div className="header-logo">
          <img src="https://scontent-syd2-1.xx.fbcdn.net/v/t39.30808-6/475763560_1723792281522619_9221774894964798433_n.jpg?_nc_cat=100&ccb=1-7&_nc_sid=6ee11a&_nc_ohc=BCCPNy9BNkYQ7kNvwEe7LS6&_nc_oc=AdkPao8Ke1T-5WQxkK16aWRmJGR4eVe7VZyAEznVGQ85pJ1kZlHIj7A9zyh9FuIdFcs&_nc_zt=23&_nc_ht=scontent-syd2-1.xx&_nc_gid=eYBEs7TtFCLuxsfWYbcq8g&oh=00_Aff5e7b2YYsVgZrDZZg4EZI8zMxt329uuL_DMdq8i9LIVg&oe=68FA17E7" alt="AGD Logo" />
        </div>
        <h1>Azad Gharibian Dance</h1>
        <p>Armenian Folkloric Dance Group - Enrolment Form</p>
      </div>
      <div className="progress-bar"><div className="progress-fill" style={{ width: `${progress}%` }} /></div>
      <div className="content">
        {error && <div className="error-msg">{error}</div>}
        
        {step === 0 && (
          <div className="step">
            <h2>Enter Your Email</h2>
            <div className="info-box"><p>We'll check if you have an existing account or create a new one</p></div>
            <input type="email" placeholder="email@example.com" onKeyDown={(e) => e.key === 'Enter' && checkEmail(e.target.value)} />
            <button onClick={(e) => checkEmail(e.target.previousSibling.value)}>Continue →</button>
          </div>
        )}

        {step === 1 && (
          <div className="step">
            <h2>Your Information</h2>
            <div className="form-row">
              <input type="text" placeholder="First Name" value={account.firstName} onChange={(e) => setAccount({ ...account, firstName: e.target.value })} required />
              <input type="text" placeholder="Last Name" value={account.lastName} onChange={(e) => setAccount({ ...account, lastName: e.target.value })} required />
            </div>
            <input type="email" placeholder="Email" value={account.contactEmail} onChange={(e) => setAccount({ ...account, contactEmail: e.target.value })} required />
            <input type="tel" placeholder="Mobile (04XX XXX XXX)" value={account.contactPhone} onChange={(e) => setAccount({ ...account, contactPhone: e.target.value })} required />
            <input type="text" placeholder="Street Address" value={account.street} onChange={(e) => setAccount({ ...account, street: e.target.value })} required />
            <div className="form-row">
              <input type="text" placeholder="Suburb" value={account.suburb} onChange={(e) => setAccount({ ...account, suburb: e.target.value })} required />
              <select value={account.state} onChange={(e) => setAccount({ ...account, state: e.target.value })} required>
                <option value="">State</option>
                {['NSW', 'VIC', 'QLD', 'SA', 'WA', 'TAS', 'NT', 'ACT'].map(s => <option key={s} value={s}>{s}</option>)}
              </select>
            </div>
            <input type="text" placeholder="Postcode" maxLength="4" value={account.postcode} onChange={(e) => setAccount({ ...account, postcode: e.target.value })} required />
            <div className="button-group">
              <button className="btn-secondary" onClick={() => setStep(0)}>← Back</button>
              <button onClick={() => setStep(2)}>Next: Add Members →</button>
            </div>
          </div>
        )}

        {step === 2 && (
          <div className="step">
            <h2>Members to Enrol</h2>
            {accountType === 'new' && (
              <div className="checkbox-group">
                <input type="checkbox" checked={selfEnroll} onChange={(e) => { setSelfEnroll(e.target.checked); if (e.target.checked && students.length === 0) addStudent(true); }} />
                <label>I am enrolling myself</label>
              </div>
            )}
            {students.map((s, i) => (
              <div key={i} className="student-card">
                <h3>Member {i + 1} {i === 0 && selfEnroll && <span className="prefill-badge">You</span>}</h3>
                {i > 0 && <button className="remove-student" onClick={() => removeStudent(i)}>Remove</button>}
                <div className="form-row">
                  <input type="text" placeholder="First Name" value={s.firstName} onChange={(e) => updateStudent(i, 'firstName', e.target.value)} required />
                  <input type="text" placeholder="Last Name" value={s.lastName} onChange={(e) => updateStudent(i, 'lastName', e.target.value)} required />
                </div>
                <input type="date" value={s.dob} onChange={(e) => updateStudent(i, 'dob', e.target.value)} required />
                <div className="form-row">
                  <input type="email" placeholder="Email (optional)" value={s.email} onChange={(e) => updateStudent(i, 'email', e.target.value)} />
                  <input type="tel" placeholder="Mobile (optional)" value={s.mobile} onChange={(e) => updateStudent(i, 'mobile', e.target.value)} />
                </div>
                <div className="form-row">
                  <input type="text" placeholder="Emergency Contact Name" value={s.emergencyContactName} onChange={(e) => updateStudent(i, 'emergencyContactName', e.target.value)} required />
                  <input type="tel" placeholder="Emergency Number" value={s.emergencyContactNumber} onChange={(e) => updateStudent(i, 'emergencyContactNumber', e.target.value)} required />
                </div>
                <textarea placeholder="Medical Conditions or Special Needs (optional)" value={s.medicalConditions} onChange={(e) => updateStudent(i, 'medicalConditions', e.target.value)} />
              </div>
            ))}
            <button className="add-student-btn" onClick={() => addStudent()}>+ Add Family Member</button>
            <div className="button-group">
              <button className="btn-secondary" onClick={() => setStep(existingAccountId ? 0 : 1)}>← Back</button>
              <button onClick={() => students.length > 0 ? setStep(3) : alert('Add at least one member')}>Review & Submit →</button>
            </div>
          </div>
        )}

        {step === 3 && (
          <div className="step">
            <h2>Review Your Information</h2>
            {!existingAccountId && (
              <div className="review-section">
                <h3>Contact & Billing</h3>
                <div className="review-item"><span>Name:</span><span>{account.firstName} {account.lastName}</span></div>
                <div className="review-item"><span>Email:</span><span>{account.contactEmail}</span></div>
                <div className="review-item"><span>Mobile:</span><span>{account.contactPhone}</span></div>
                <div className="review-item"><span>Address:</span><span>{account.street}, {account.suburb} {account.state} {account.postcode}</span></div>
              </div>
            )}
            <div className="review-section">
              <h3>Members</h3>
              {students.map((s, i) => (
                <div key={i} className="review-member">
                  <strong>Member {i + 1}: {s.firstName} {s.lastName}</strong>
                  <small>DOB: {s.dob}</small>
                  <small>Emergency: {s.emergencyContactName} - {s.emergencyContactNumber}</small>
                </div>
              ))}
            </div>
            <div className="button-group">
              <button className="btn-secondary" onClick={() => setStep(2)}>← Back</button>
              <button onClick={submitForm}>Create Account</button>
            </div>
          </div>
        )}

        {step === 4 && (
          <div className="step success-message">
            <div className="icon">✓</div>
            <h2>Success!</h2>
            <p>{existingAccountId ? 'Family member added successfully to Azad Gharibian Dance!' : "Thank you for registering with Azad Gharibian Dance. We'll be in touch soon."}</p>
          </div>
        )}
      </div>
    </div>
  );
}

export default App;
