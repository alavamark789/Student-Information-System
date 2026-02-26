import { useState, useEffect } from 'react';
import './App.css';

function App() {
  // student list state
  const [students, setStudents] = useState([]);
  
  // form state
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    course: 'IT',
    gpa: ''
  });
  const [editingId, setEditingId] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');

  // load from localStorage on mount
  useEffect(() => {
    const saved = localStorage.getItem('sis_students');
    if (saved) setStudents(JSON.parse(saved));
  }, []);

  // save to localStorage whenever list changes
  useEffect(() => {
    localStorage.setItem('sis_students', JSON.stringify(students));
  }, [students]);

  // validation: disable submit if any field empty or GPA invalid
  const isFormInvalid = 
    !formData.firstName ||
    !formData.lastName ||
    formData.gpa === '' ||
    parseFloat(formData.gpa) < 0.0 ||
    parseFloat(formData.gpa) > 4.0;

  const handleSubmit = (e) => {
    e.preventDefault();
    
    const gpaValue = parseFloat(formData.gpa);
    const studentData = {
      ...formData,
      id: editingId || Date.now(),           // unique timestamp
      gpa: gpaValue,
      isDeanLister: gpaValue >= 3.5          // derived boolean
    };

    if (editingId) {
      // update existing student
      setStudents(students.map(s => s.id === editingId ? studentData : s));
      setEditingId(null);
    } else {
      // add new student
      setStudents([...students, studentData]);
    }

    // reset form
    setFormData({ firstName: '', lastName: '', course: 'IT', gpa: '' });
  };

  const handleEdit = (student) => {
    setFormData({ 
      firstName: student.firstName, 
      lastName: student.lastName, 
      course: student.course, 
      gpa: student.gpa 
    });
    setEditingId(student.id);
  };

  const handleDelete = (id) => {
    if (window.confirm('Are you sure you want to delete this student?')) {
      setStudents(students.filter(s => s.id !== id));
    }
  };

  // bonus utilities
  const sortByGPA = () => {
    const sorted = [...students].sort((a, b) => b.gpa - a.gpa);
    setStudents(sorted);
  };
  const filteredStudents = students.filter(s => 
    s.lastName.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="container">
      <h1>Student Information System</h1>

      {/* create / edit form */}
      <form onSubmit={handleSubmit}>
        <input 
          placeholder="First Name" 
          value={formData.firstName} 
          onChange={e => setFormData({...formData, firstName: e.target.value})} 
        />
        <input 
          placeholder="Last Name" 
          value={formData.lastName} 
          onChange={e => setFormData({...formData, lastName: e.target.value})} 
        />
        <select 
          value={formData.course} 
          onChange={e => setFormData({...formData, course: e.target.value})}
        >
          <option value="IT">IT</option>
          <option value="CS">CS</option>
          <option value="IS">IS</option>
        </select>
        <input 
          type="number" 
          step="0.1" 
          placeholder="GPA (0.0 - 4.0)" 
          value={formData.gpa} 
          onChange={e => setFormData({...formData, gpa: e.target.value})} 
        />
        <button type="submit" disabled={isFormInvalid}>
          {editingId ? 'Save Changes' : 'Add Student'}
        </button>
      </form>

      {/* search / sort */}
      <div className="search-section">
        <input 
          placeholder="Search by Last Name..." 
          onChange={e => setSearchTerm(e.target.value)} 
        />
        <button onClick={sortByGPA}>Sort by GPA (High to Low)</button>
      </div>

      {/* student table */}
      <table>
        <thead>
          <tr>
            <th>First Name</th>
            <th>Last Name</th>
            <th>Course</th>
            <th>GPA</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {filteredStudents.map(student => (
            <tr key={student.id} className={student.isDeanLister ? 'gold-row' : ''}>
              <td>{student.firstName}</td>
              <td>{student.lastName}</td>
              <td>{student.course}</td>
              <td>{student.gpa.toFixed(1)}</td>
              <td>
                <button onClick={() => handleEdit(student)}>Edit</button>
                <button 
                  onClick={() => handleDelete(student.id)} 
                  style={{ backgroundColor: '#dc3545', marginLeft: '5px' }}
                >
                  Delete
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default App;
