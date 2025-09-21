import React, { useState, useEffect } from 'react';
import { User, Coins, Trophy, BookOpen, Gavel, LogOut, Check, X, UserPlus, Settings } from 'lucide-react';
import confetti from 'canvas-confetti';
import { db } from '../firebase';
import { collection, addDoc, getDocs, updateDoc, doc, deleteDoc } from 'firebase/firestore';
import { useAuth } from '../contexts/AuthContext';
import TeacherManagement from './TeacherManagement';

const StudentCoinSystem = () => {
  const { currentUser, userProfile, login, logout } = useAuth();
  const [currentView, setCurrentView] = useState('students');
  const [selectedStudent, setSelectedStudent] = useState(null);
  const [loginForm, setLoginForm] = useState({ email: '', password: '' });

  const [loginError, setLoginError] = useState('');
  const [showTeacherManagement, setShowTeacherManagement] = useState(false);
  const [loginLoading, setLoginLoading] = useState(false);
  const [auctionForm, setAuctionForm] = useState({ item: '', type: '', description: '' });
  const [showAuctionModal, setShowAuctionModal] = useState(false);
  const [showAddStudentModal, setShowAddStudentModal] = useState(false);
  const [showAuctionHistory, setShowAuctionHistory] = useState(false);
  const [selectedAuction, setSelectedAuction] = useState(null);
  const [selectedBiddingStudent, setSelectedBiddingStudent] = useState(null);

  // ⬇️ Nuevo: curso en el formulario + filtro por curso
  const [newStudentForm, setNewStudentForm] = useState({ name: '', coins: 0, course: '' });
  const [selectedCourseFilter, setSelectedCourseFilter] = useState(''); // '' = Todos

  const [showWinnerModal, setShowWinnerModal] = useState(false);
  const [auctionWinner, setAuctionWinner] = useState(null);

  const [students, setStudents] = useState([]);

  // Cargar subastas del usuario actual desde Firestore
  useEffect(() => {
    if (currentUser && userProfile) {
      loadStudents();
      loadAuctions();
    }
  }, [currentUser, userProfile]);

  const loadStudents = async () => {
    try {
      const studentsRef = collection(db, 'users', currentUser.uid, 'students');
      const snapshot = await getDocs(studentsRef);
      const studentsData = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));
      setStudents(studentsData);
    } catch (error) {
      console.error('Error loading students:', error);
    }
  };

  const loadAuctions = async () => {
    try {
      const auctionsRef = collection(db, 'users', currentUser.uid, 'auctions');
      const snapshot = await getDocs(auctionsRef);
      const auctionsData = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));
      setAuctions(auctionsData);
      setActiveAuctions(auctionsData.filter(auction => auction.isActive));
    } catch (error) {
      console.error('Error loading auctions:', error);
    }
  };

  const [tasks] = useState({
    'Pasar a la pizarra': { coins: 25, description: 'Participar activamente resolviendo ejercicios en la pizarra' },
    'Trabajar en grupo': { coins: 30, description: 'Colaborar efectivamente en actividades grupales' },
    'Portarse bien': { coins: 40, description: 'Mantener buen comportamiento durante toda la clase' },
    'Limpiar el salón': { coins: 50, description: 'Ayudar a mantener limpio y ordenado el salón de clases' },
    'Llegar temprano': { coins: 20, description: 'Llegar puntualmente después del recreo' },
    'Mantener orden': { coins: 35, description: 'Ayudar a mantener el orden y silencio en clase' }
  });

  const [auctions, setAuctions] = useState([]);
  const [activeAuctions, setActiveAuctions] = useState([]);

  // useEffect para lanzar confeti cuando se muestre el modal del ganador
  useEffect(() => {
    if (showWinnerModal && auctionWinner && !auctionWinner.noWinner) {
      const timer = setTimeout(() => {
        if (document.querySelector('.winner-modal')) {
          launchWinnerConfetti();
        }
      }, 500);
      return () => clearTimeout(timer);
    }
  }, [showWinnerModal, auctionWinner]);

  const launchConfetti = () => {
    confetti({
      particleCount: 100,
      spread: 70,
      origin: { y: 0.6 }
    });
  };

  const launchWinnerConfetti = () => {
    const winnerModal = document.querySelector('.winner-modal');
    if (!winnerModal) return;

    const modalRect = winnerModal.getBoundingClientRect();
    const modalCenterX = (modalRect.left + modalRect.right) / 2;
    const modalCenterY = (modalRect.top + modalRect.bottom) / 2;

    const viewportWidth = window.innerWidth;
    const viewportHeight = window.innerHeight;

    const centerX = modalCenterX / viewportWidth;
    const centerY = modalCenterY / viewportHeight;

    confetti({
      particleCount: 120,
      spread: 70,
      origin: { x: centerX, y: centerY },
      colors: ['#FFD700', '#FFA500', '#FF6347', '#32CD32', '#4169E1', '#8A2BE2'],
      gravity: 0.8,
      scalar: 0.8,
      ticks: 200
    });

    setTimeout(() => {
      confetti({
        particleCount: 80,
        spread: 50,
        origin: { x: centerX, y: centerY },
        colors: ['#FF69B4', '#00CED1', '#FF4500', '#7CFC00', '#FF1493', '#00BFFF'],
        gravity: 0.9,
        scalar: 0.9,
        ticks: 200
      });
    }, 150);

    setTimeout(() => {
      confetti({
        particleCount: 60,
        spread: 40,
        origin: { x: centerX, y: centerY },
        colors: ['#FFD700', '#FFA500', '#FF6347', '#32CD32', '#4169E1', '#8A2BE2'],
        gravity: 1.0,
        scalar: 1.0,
        ticks: 200
      });
    }, 300);

    setTimeout(() => {
      const leftX = (modalRect.left + 50) / viewportWidth;
      const leftY = centerY;
      confetti({
        particleCount: 40,
        spread: 30,
        origin: { x: leftX, y: leftY },
        colors: ['#FFD700', '#FFA500', '#FF6347'],
        gravity: 0.7,
        scalar: 0.7,
        ticks: 150
      });
    }, 100);

    setTimeout(() => {
      const rightX = (modalRect.right - 50) / viewportWidth;
      const rightY = centerY;
      confetti({
        particleCount: 40,
        spread: 30,
        origin: { x: rightX, y: rightY },
        colors: ['#32CD32', '#4169E1', '#8A2BE2'],
        gravity: 0.7,
        scalar: 0.7,
        ticks: 150
      });
    }, 250);
  };

  const handleLogin = async () => {
    if (!loginForm.email || !loginForm.password) {
      setLoginError('Por favor completa todos los campos');
      return;
    }

    setLoginLoading(true);
    setLoginError('');

    try {
      await login(loginForm.email, loginForm.password);
      setLoginForm({ email: '', password: '' });
    } catch (error) {
      console.error('Login error:', error);
      switch (error.code) {
        case 'auth/user-not-found':
          setLoginError('No existe una cuenta con este email');
          break;
        case 'auth/wrong-password':
          setLoginError('Contraseña incorrecta');
          break;
        case 'auth/invalid-email':
          setLoginError('Email inválido');
          break;
        case 'auth/too-many-requests':
          setLoginError('Demasiados intentos fallidos. Intenta más tarde');
          break;
        default:
          setLoginError('Error al iniciar sesión. Inténtalo de nuevo');
      }
    } finally {
      setLoginLoading(false);
    }
  };

  const handleLogout = async () => {
    try {
      await logout();
      setCurrentView('students');
      setSelectedStudent(null);
    } catch (error) {
      console.error('Logout error:', error);
    }
  };

  // Función para actualizar estudiante en Firestore
  const updateStudentInFirestore = async (studentId, updatedData) => {
    try {
      const studentRef = doc(db, 'users', currentUser.uid, 'students', studentId);
      await updateDoc(studentRef, updatedData);
    } catch (error) {
      console.error('Error updating student:', error);
    }
  };

  // Función para actualizar subasta en Firestore
  const updateAuctionInFirestore = async (auctionId, updatedData) => {
    try {
      const auctionRef = doc(db, 'users', currentUser.uid, 'auctions', auctionId);
      await updateDoc(auctionRef, updatedData);
    } catch (error) {
      console.error('Error updating auction:', error);
    }
  };

  const completeTask = async (studentId, taskName) => {
    const student = students.find(s => s.id === studentId);
    if (!student) return;

    const taskCoins = tasks[taskName].coins;
    const newCompletedTasks = [...student.completedTasks, taskName];
    const newPendingTasks = student.pendingTasks.filter(task => task !== taskName);

    let updatedStudent;
    if (newPendingTasks.length === 0) {
      updatedStudent = {
        ...student,
        coins: student.coins + taskCoins,
        completedTasks: [],
        pendingTasks: Object.keys(tasks),
        totalCompletedTasks: (student.totalCompletedTasks || 0) + 1
      };
    } else {
      updatedStudent = {
        ...student,
        coins: student.coins + taskCoins,
        completedTasks: newCompletedTasks,
        pendingTasks: newPendingTasks,
        totalCompletedTasks: (student.totalCompletedTasks || 0) + 1
      };
    }

    // Actualizar en Firestore
    await updateStudentInFirestore(studentId, {
      coins: updatedStudent.coins,
      completedTasks: updatedStudent.completedTasks,
      pendingTasks: updatedStudent.pendingTasks,
      totalCompletedTasks: updatedStudent.totalCompletedTasks
    });

    // Actualizar estado local
    setStudents(prev => prev.map(s => s.id === studentId ? updatedStudent : s));

    launchConfetti();

    if (selectedStudent && selectedStudent.id === studentId) {
      setSelectedStudent(updatedStudent);
    }
  };

  const createAuction = async () => {
    if (!auctionForm.item || !auctionForm.type || !auctionForm.description) {
      alert('Por favor completa todos los campos');
      return;
    }

    try {
      const newAuction = {
        item: auctionForm.item,
        type: auctionForm.type,
        description: auctionForm.description,
        currentBid: 0,
        highestBidder: null,
        isActive: true,
        bidders: [],
        createdAt: new Date()
      };

      const auctionsRef = collection(db, 'users', currentUser.uid, 'auctions');
      const docRef = await addDoc(auctionsRef, newAuction);
      
      const auctionWithId = { id: docRef.id, ...newAuction };
      setAuctions(prev => [...prev, auctionWithId]);
      setActiveAuctions(prev => [...prev, auctionWithId]);
      setAuctionForm({ item: '', type: '', description: '' });
      setShowAuctionModal(false);
      alert('Subasta creada exitosamente');
    } catch (error) {
      console.error('Error creating auction:', error);
      alert('Error al crear subasta');
    }
  };

  const addStudent = async () => {
    if (!newStudentForm.name) {
      alert('Por favor ingresa el nombre del estudiante');
      return;
    }
    if (!newStudentForm.course) {
      alert('Por favor ingresa el curso del estudiante');
      return;
    }

    try {
      const newStudent = {
        name: newStudentForm.name,
        coins: Number.isFinite(newStudentForm.coins) ? newStudentForm.coins : 0,
        completedTasks: [],
        pendingTasks: Object.keys(tasks),
        auctionWins: [],
        totalCompletedTasks: 0,
        course: newStudentForm.course.trim(),
        createdAt: new Date()
      };

      const studentsRef = collection(db, 'users', currentUser.uid, 'students');
      const docRef = await addDoc(studentsRef, newStudent);
      
      setStudents(prev => [...prev, { id: docRef.id, ...newStudent }]);
      setNewStudentForm({ name: '', coins: 0, course: '' });
      setShowAddStudentModal(false);
      alert('Estudiante agregado exitosamente');
    } catch (error) {
      console.error('Error adding student:', error);
      alert('Error al agregar estudiante');
    }
  };

  const placeBid = async (auctionId, studentId, bidAmount) => {
    if (!studentId || !bidAmount) {
      alert('Por favor selecciona un estudiante y especifica la cantidad de monedas');
      return;
    }

    const student = students.find(s => s.id === studentId);
    if (!student) return;

    if (student.coins < bidAmount) {
      alert('El estudiante no tiene suficientes monedas');
      return;
    }

    const updatedCoins = student.coins - bidAmount;

    // Actualizar en Firestore
    await updateStudentInFirestore(studentId, { coins: updatedCoins });

    // Actualizar subasta en Firestore
    const auction = activeAuctions.find(a => a.id === auctionId);
    if (auction) {
      const updatedBidders = auction.bidders ? 
        [...auction.bidders.filter(id => id !== studentId), studentId] : 
        [studentId];
      
      await updateAuctionInFirestore(auctionId, {
        currentBid: bidAmount,
        highestBidder: studentId,
        bidders: updatedBidders
      });
    }

    // Actualizar estado local
    setActiveAuctions(prev => prev.map(auction => {
      if (auction.id === auctionId) {
        const updatedBidders = auction.bidders ? 
          [...auction.bidders.filter(id => id !== studentId), studentId] : 
          [studentId];
        
        return {
          ...auction,
          currentBid: bidAmount,
          highestBidder: studentId,
          bidders: updatedBidders
        };
      }
      return auction;
    }));

    setStudents(prev => prev.map(s => 
      s.id === studentId ? { ...s, coins: updatedCoins } : s
    ));

    setSelectedAuction(null);
    setSelectedBiddingStudent(null);
    setAuctionForm(prev => ({ ...prev, bidAmount: undefined }));
  };

  const endAuction = async (auctionId) => {
    const auction = activeAuctions.find(a => a.id === auctionId);
    if (!auction) return;

    // Actualizar subasta en Firestore
    await updateAuctionInFirestore(auctionId, { isActive: false });

    setActiveAuctions(prev => prev.filter(a => a.id !== auctionId));
    setAuctions(prev => prev.map(a => 
      a.id === auctionId ? { ...a, isActive: false } : a
    ));

    if (auction.highestBidder) {
      const winner = students.find(s => s.id === auction.highestBidder);
      if (winner) {
        const updatedAuctionWins = [...winner.auctionWins, auction];
        
        // Actualizar en Firestore
        await updateStudentInFirestore(auction.highestBidder, { 
          auctionWins: updatedAuctionWins 
        });

        // Actualizar estado local
        setStudents(prev => prev.map(student => {
          if (student.id === auction.highestBidder) {
            return {
              ...student,
              auctionWins: updatedAuctionWins
            };
          }
          return student;
        }));

        setAuctionWinner(auction);
        setShowWinnerModal(true);
      }
    } else {
      setAuctionWinner({ ...auction, noWinner: true });
      setShowWinnerModal(true);
    }
  };

  // ⬇️ Cursos únicos para el filtro (derivados de la lista de estudiantes)
  const courses = Array.from(new Set(students.map(s => s.course).filter(Boolean))).sort((a, b) =>
    a.localeCompare(b, 'es')
  );

  // ⬇️ Lista filtrada por curso (si hay filtro seleccionado)
  const filteredStudents = selectedCourseFilter
    ? students.filter(s => s.course === selectedCourseFilter)
    : students;

  // Renderizado del login
  if (!currentUser) {
    return (
      <>
        <div className="login-container">
          <div className="login-form">
            <div className="login-header">
              <div className="login-icon">
                <User size={40} />
              </div>
              <h1 className="login-title">CashMonkey</h1>
              <p className="login-subtitle">Acceso para Profesores</p>
            </div>

            <form onSubmit={(e) => { e.preventDefault(); handleLogin(); }} className="login-form-fields">
              <div className="form-group">
                <label htmlFor="email">Email</label>
                <input
                  type="email"
                  id="email"
                  placeholder="Ingrese su email"
                  value={loginForm.email}
                  onChange={(e) => {
                    setLoginForm(prev => ({ ...prev, email: e.target.value }));
                    if (loginError) setLoginError('');
                  }}
                  required
                />
              </div>

              <div className="form-group">
                <label htmlFor="password">Contraseña</label>
                <input
                  type="password"
                  id="password"
                  placeholder="Ingrese su contraseña"
                  value={loginForm.password}
                  onChange={(e) => {
                    setLoginForm(prev => ({ ...prev, password: e.target.value }));
                    if (loginError) setLoginError('');
                  }}
                  required
                />
              </div>

              {loginError && (
                <div className="error-message" style={{ 
                  color: '#dc2626', 
                  fontSize: '14px', 
                  marginBottom: '16px',
                  padding: '8px',
                  backgroundColor: '#fef2f2',
                  border: '1px solid #fecaca',
                  borderRadius: '4px'
                }}>
                  {loginError}
                </div>
              )}

              <button 
                type="submit" 
                className="login-button"
                disabled={loginLoading}
              >
                {loginLoading ? 'Iniciando sesión...' : 'Iniciar Sesión'}
              </button>
            </form>
          </div>
        </div>
      </>
    );
  }
  // Renderizado de la aplicación principal
  return (
    <div className="logged-in">
      {/* Header con logo y navegación */}
      <div className="app-header">
        <div className="header-left">
          <div className="app-logo">
            <div className="logo-icon">
              <Coins size={24} />
            </div>
            <span className="logo-text">CashMonkey</span>
          </div>
        </div>
        
        <div className="header-right">
          <div className="user-info" style={{
            display: 'flex',
            alignItems: 'center',
            gap: '12px',
            marginRight: '16px',
            padding: '8px 12px',
            backgroundColor: '#f8fafc',
            borderRadius: '8px',
            border: '1px solid #e2e8f0'
          }}>
            <User size={16} style={{ color: '#64748b' }} />
            <span style={{ 
              fontSize: '14px', 
              color: '#475569',
              fontWeight: '500'
            }}>
              {userProfile?.displayName || userProfile?.name || 'Usuario'}
            </span>
          </div>
          
          <button
            className={`nav-button ${currentView === 'students' ? 'active' : ''}`}
            onClick={() => setCurrentView('students')}
          >
            <User size={20} />
            Estudiantes
          </button>
          <button
            className={`nav-button ${currentView === 'auctions' ? 'active' : ''}`}
            onClick={() => setCurrentView('auctions')}
          >
            <Gavel size={20} />
            Subastas
          </button>
          {userProfile?.role === 'admin' && (
            <button
              className="nav-button"
              onClick={() => setShowTeacherManagement(true)}
              style={{
                backgroundColor: '#f0f9ff',
                color: '#0369a1',
                border: '1px solid #bae6fd'
              }}
            >
              <Settings size={20} />
              Gestionar Profesores
            </button>
          )}
          <button className="logout-icon" onClick={handleLogout}>
            <LogOut size={20} />
          </button>
        </div>
      </div>

      {/* Contenido principal */}
      <div className="main-content">
        {currentView === 'students' && !selectedStudent && (
          <div className="students-view">
            <div className="view-header">
              <div className="header-left">
                <h2>Lista de Estudiantes</h2>
                <p className="view-subtitle">Haz clic en un estudiante para ver sus tareas y progreso</p>
              </div>

              <div className="header-actions">
                {/* ⬇️ Filtro de Cursos con nuevo diseño */}
                <div className="filters-container">
                  <label className="filter-label">Filtrar por curso:</label>
                  <select
                    className="filter-select"
                    value={selectedCourseFilter}
                    onChange={(e) => setSelectedCourseFilter(e.target.value)}
                  >
                    <option value="">Todos los cursos</option>
                    {courses.map(c => (
                      <option key={c} value={c}>{c}</option>
                    ))}
                  </select>
                </div>

                <button onClick={() => setShowAddStudentModal(true)} className="add-student-btn">
                  Añadir Estudiante
                </button>
              </div>
            </div>

            <div className="students-list">
              {filteredStudents.map(student => (
                <div key={student.id} className="student-card" onClick={() => setSelectedStudent(student)}>
                  <div className="student-info">
                    <div className="student-avatar">
                      <User size={24} />
                    </div>
                    <div className="student-details">
                      <h3 className="student-name">{student.name}</h3>
                      <p className="student-role">Estudiante • {student.course || 'Sin curso'}</p>
                    </div>
                  </div>
                  
                  <div className="student-stats">
                    <div className="stat-item">
                      <div className="stat-icon coins">
                        <Coins size={16} />
                      </div>
                      <span className="stat-value coins">{student.coins}</span>
                    </div>
                    <div className="stat-item">
                      <span className="stat-label">Tareas completadas</span>
                      <span className="stat-value completed">{student.completedTasks.length}</span>
                    </div>
                    <div className="stat-item">
                      <span className="stat-label">Tareas pendientes</span>
                      <span className="stat-value pending">{student.pendingTasks.length}</span>
                    </div>
                    <div className="stat-item">
                      <span className="stat-label">Total completadas</span>
                      <span className="stat-value total">{student.totalCompletedTasks || 0}</span>
                    </div>
                  </div>
                </div>
              ))}
              {filteredStudents.length === 0 && (
                <div className="no-active-auctions">
                  <p>No hay estudiantes para el curso seleccionado.</p>
                </div>
              )}
            </div>
          </div>
        )}

        {currentView === 'auctions' && (
          <div className="auctions-view">
            <div className="view-header">
              <div className="header-left">
                <h2>Sistema de Subastas</h2>
                <p className="view-subtitle">Crea y gestiona subastas para los estudiantes</p>
              </div>
              <div className="auction-actions">
                <button onClick={() => setShowAuctionModal(true)} className="add-student-btn">
                  Crear Subasta
                </button>
                <button onClick={() => setShowAuctionHistory(true)} className="btn-secondary">
                  Ver Historial
                </button>
              </div>
            </div>

            <div className="auctions-list">
              {activeAuctions.map(auction => (
                <div key={auction.id} className="auction-card" onClick={() => setSelectedAuction(auction)}>
                  <div className="auction-header">
                    <h3>{auction.item}</h3>
                    <span className="auction-type">{auction.type}</span>
                  </div>
                  <p className="auction-description">{auction.description}</p>
                  <div className="auction-status">
                    <div className="status-item">
                      <span className="status-label">Puja más alta:</span>
                      <span className="status-value">{auction.currentBid > 0 ? `${auction.currentBid} monedas` : 'Sin pujas'}</span>
                    </div>
                    <div className="status-item">
                      <span className="status-label">Pujantes:</span>
                      <span className="status-value">{auction.bidders ? auction.bidders.length : 0} estudiantes</span>
                    </div>
                  </div>
                  <div className="auction-actions-card">
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        endAuction(auction.id);
                      }}
                      className="btn-primary end-auction-btn"
                    >
                      Terminar Subasta
                    </button>
                  </div>
                </div>
              ))}
              {activeAuctions.length === 0 && (
                <div className="no-active-auctions">
                  <p>No hay subastas activas. ¡Crea una nueva subasta para comenzar!</p>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Vista detallada del estudiante */}
        {selectedStudent && (
          <div className="student-detail-view">
            <div className="detail-header">
              <button onClick={() => setSelectedStudent(null)} className="back-button">
                ← Volver a estudiantes
              </button>
              <h2>{selectedStudent.name}</h2>
              <div className="student-coins-display">
                <Coins size={24} />
                <span>{selectedStudent.coins} monedas</span>
              </div>
            </div>

            <div className="detail-content">
              <div className="detail-section">
                <h3>Tareas Pendientes</h3>
                <div className="tasks-list">
                  {selectedStudent.pendingTasks.map(taskName => (
                    <div key={taskName} className="task-item">
                      <div className="task-info">
                        <h4>{taskName}</h4>
                        <p>{tasks[taskName].description}</p>
                        <span className="task-coins">+{tasks[taskName].coins} monedas</span>
                      </div>
                      <button
                        onClick={() => completeTask(selectedStudent.id, taskName)}
                        className="complete-task-btn"
                      >
                        <Check size={16} />
                        Completar
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              <div className="detail-section">
                <h3>Tareas Completadas</h3>
                <div className="completed-tasks">
                  {selectedStudent.completedTasks.map(taskName => (
                    <div key={taskName} className="completed-task">
                      <span>{taskName}</span>
                      <span className="task-coins">+{tasks[taskName].coins}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Modal para agregar estudiante */}
      {showAddStudentModal && (
        <div className="modal-overlay">
          <div className="modal-content">
            <h3>Agregar Nuevo Estudiante</h3>
            <div className="form-group">
              <label>Nombre:</label>
              <input
                type="text"
                value={newStudentForm.name}
                onChange={(e) => setNewStudentForm(prev => ({ ...prev, name: e.target.value }))}
                placeholder="Nombre del estudiante"
              />
            </div>
            <div className="form-group">
              <label>Monedas iniciales:</label>
              <input
                type="number"
                value={newStudentForm.coins}
                onChange={(e) => setNewStudentForm(prev => ({ ...prev, coins: parseInt(e.target.value) || 0 }))}
                placeholder="0"
                min="0"
              />
            </div>

            {/* ⬇️ Nuevo: campo Curso */}
            <div className="form-group">
              <label>Curso:</label>
              <input
                type="text"
                value={newStudentForm.course}
                onChange={(e) => setNewStudentForm(prev => ({ ...prev, course: e.target.value }))}
                placeholder='Ej: 1°A, 1°B, 2°A...'
              />
              {/* Tip: podrías transformar esto a un select usando `courses` si quieres forzar a cursos existentes */}
            </div>

            <div className="modal-actions">
              <button onClick={addStudent} className="btn-primary">Agregar</button>
              <button onClick={() => setShowAddStudentModal(false)} className="btn-secondary">Cancelar</button>
            </div>
          </div>
        </div>
      )}

      {/* Modal para crear subasta */}
      {showAuctionModal && (
        <div className="modal-overlay">
          <div className="modal-content">
            <h3>Crear Nueva Subasta</h3>
            <div className="form-group">
              <label>Item:</label>
              <input
                type="text"
                value={auctionForm.item}
                onChange={(e) => setAuctionForm(prev => ({ ...prev, item: e.target.value }))}
                placeholder="Nombre del item"
              />
            </div>
            <div className="form-group">
              <label>Tipo:</label>
              <select
                value={auctionForm.type}
                onChange={(e) => setAuctionForm(prev => ({ ...prev, type: e.target.value }))}
              >
                <option value="">Seleccionar tipo</option>
                <option value="Decimas">Decimas</option>
                <option value="Premio">Premio</option>
                <option value="Punto">Punto</option>
              </select>
            </div>
            <div className="form-group">
              <label>Descripción:</label>
              <textarea
                value={auctionForm.description}
                onChange={(e) => setAuctionForm(prev => ({ ...prev, description: e.target.value }))}
                placeholder="Descripción del item"
                rows="3"
              />
            </div>
            <div className="modal-actions">
              <button onClick={createAuction} className="btn-primary">Crear</button>
              <button onClick={() => setShowAuctionModal(false)} className="btn-secondary">Cancelar</button>
            </div>
          </div>
        </div>
      )}

      {/* Modal para historial de subastas */}
      {showAuctionHistory && (
        <div className="modal-overlay">
          <div className="modal-content auction-history-modal">
            <h3>Historial de Subastas</h3>
            <div className="auction-history-list">
              {auctions.filter(auction => !auction.isActive).map(auction => {
                const winner = students.find(s => s.id === auction.highestBidder);
                return (
                  <div key={auction.id} className="completed-auction-item">
                    <div className="auction-info">
                      <h4>{auction.item}</h4>
                      <p><strong>Tipo:</strong> {auction.type}</p>
                      <p>{auction.description}</p>
                    </div>
                    <div className="auction-result">
                      {winner ? (
                        <>
                          <p><strong>Ganador:</strong> {winner.name}</p>
                          <p><strong>Puja ganadora:</strong> {auction.currentBid} monedas</p>
                        </>
                      ) : (
                        <p><strong>Sin ganador</strong></p>
                      )}
                    </div>
                  </div>
                );
              })}
              {auctions.filter(auction => !auction.isActive).length === 0 && (
                <p className="no-auctions">No hay subastas completadas aún.</p>
              )}
            </div>
            <div className="modal-actions">
              <button onClick={() => setShowAuctionHistory(false)} className="btn-secondary">
                Cerrar
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal para pujar en subasta */}
      {selectedAuction && (
        <div className="modal-overlay">
          <div className="modal-content auction-bidding-modal">
            <h3>Pujar en Subasta: {selectedAuction.item}</h3>
            <div className="auction-details">
              <p><strong>Tipo:</strong> {selectedAuction.type}</p>
              <p><strong>Descripción:</strong> {selectedAuction.description}</p>
              <p><strong>Puja actual más alta:</strong> {selectedAuction.currentBid > 0 ? `${selectedAuction.currentBid} monedas` : 'Sin pujas'}</p>
            </div>
            
            <div className="bidding-form">
              <div className="form-group">
                <label>Seleccionar Estudiante:</label>
                <select 
                  onChange={(e) => setSelectedBiddingStudent(parseInt(e.target.value))}
                  value={selectedBiddingStudent || ''}
                >
                  <option value="">Seleccionar estudiante</option>
                  {students.map(student => (
                    <option key={student.id} value={student.id}>
                      {student.name} ({student.coins} monedas)
                    </option>
                  ))}
                </select>
              </div>

              {selectedBiddingStudent && (
                <div className="student-coins-info">
                  <div className="coins-display">
                    <Coins size={20} />
                    <span className="coins-amount">{students.find(s => s.id === selectedBiddingStudent)?.coins} monedas disponibles</span>
                  </div>
                  <p className="coins-note">Este estudiante puede pujar hasta {students.find(s => s.id === selectedBiddingStudent)?.coins} monedas</p>
                </div>
              )}
              
              <div className="form-group">
                <label>Cantidad de Monedas para Pujar:</label>
                <input
                  type="number"
                  placeholder="Cantidad de monedas"
                  min="1"
                  max={selectedBiddingStudent ? students.find(s => s.id === selectedBiddingStudent)?.coins : 999}
                  onChange={(e) => setAuctionForm(prev => ({ ...prev, bidAmount: parseInt(e.target.value) }))}
                />
                {selectedBiddingStudent && auctionForm.bidAmount && (
                  <div className="bid-validation">
                    {auctionForm.bidAmount > (students.find(s => s.id === selectedBiddingStudent)?.coins || 0) ? (
                      <span className="validation-error">
                        ❌ No tiene suficientes monedas. Máximo: {students.find(s => s.id === selectedBiddingStudent)?.coins}
                      </span>
                    ) : auctionForm.bidAmount <= 0 ? (
                      <span className="validation-error">
                        ❌ La puja debe ser mayor a 0
                      </span>
                    ) : auctionForm.bidAmount <= selectedAuction.currentBid ? (
                      <span className="validation-error">
                        ❌ La puja debe ser mayor a la actual ({selectedAuction.currentBid})
                      </span>
                    ) : (
                      <span className="validation-success">
                        ✅ Puja válida. Quedarán {(students.find(s => s.id === selectedBiddingStudent)?.coins || 0) - auctionForm.bidAmount} monedas
                      </span>
                    )}
                  </div>
                )}
              </div>
            </div>

            {selectedAuction.bidders && selectedAuction.bidders.length > 0 && (
              <div className="current-bidders">
                <h4>Estudiantes que han pujado:</h4>
                <div className="bidders-list">
                  {selectedAuction.bidders.map(bidderId => {
                    const bidder = students.find(s => s.id === bidderId);
                    return bidder ? (
                      <div key={bidderId} className="bidder-item">
                        <span>{bidder.name}</span>
                        <span className="bidder-coins">{bidder.coins} monedas</span>
                      </div>
                    ) : null;
                  })}
                </div>
              </div>
            )}

            <div className="modal-actions">
              <button 
                onClick={() => placeBid(selectedAuction.id, selectedBiddingStudent, auctionForm.bidAmount)}
                className="btn-primary"
                disabled={
                  !selectedBiddingStudent || 
                  !auctionForm.bidAmount || 
                  auctionForm.bidAmount > (students.find(s => s.id === selectedBiddingStudent)?.coins || 0) ||
                  auctionForm.bidAmount <= selectedAuction.currentBid
                }
              >
                Realizar Puja
              </button>
              <button onClick={() => {
                 setSelectedAuction(null);
                 setSelectedBiddingStudent(null);
                 setAuctionForm(prev => ({ ...prev, bidAmount: undefined }));
               }} className="btn-secondary">
                 Cancelar
               </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal para mostrar el ganador de la subasta */}
      {showWinnerModal && auctionWinner && (
        <div className="modal-overlay">
          <div className="modal-content winner-modal">
            {auctionWinner.noWinner ? (
              <>
                <div className="winner-header no-winner">
                  <Trophy size={50} className="trophy-icon" />
                  <h3>Subasta Terminada</h3>
                </div>
                <div className="winner-info">
                  <p className="no-winner-message">Esta subasta no tuvo ganador</p>
                  <div className="auction-details">
                    <p><strong>Item:</strong> {auctionWinner.item}</p>
                    <p><strong>Tipo:</strong> {auctionWinner.type}</p>
                    <p><strong>Descripción:</strong> {auctionWinner.description}</p>
                  </div>
                </div>
              </>
            ) : (
              <>
                <div className="winner-header">
                  <Trophy size={50} className="trophy-icon" />
                  <h3>¡Felicidades!</h3>
                  <p className="winner-subtitle">Tenemos un ganador</p>
                </div>
                <div className="winner-info">
                  <div className="winner-avatar">
                    <User size={40} />
                  </div>
                  <div className="winner-details">
                    <h4 className="winner-name">
                      {students.find(s => s.id === auctionWinner.highestBidder)?.name}
                    </h4>
                    <p className="winner-label">¡Es el ganador de la subasta!</p>
                  </div>
                </div>
                <div className="auction-details">
                  <div className="detail-item">
                    <span className="detail-label">Item:</span>
                    <span className="detail-value">{auctionWinner.item}</span>
                  </div>
                  <div className="detail-item">
                    <span className="detail-label">Tipo:</span>
                    <span className="detail-value">{auctionWinner.type}</span>
                  </div>
                  <div className="detail-item">
                    <span className="detail-label">Puja ganadora:</span>
                    <span className="detail-value coins">
                      <Coins size={16} />
                      {auctionWinner.currentBid} monedas
                    </span>
                  </div>
                </div>
              </>
            )}
            <div className="modal-actions">
              <button 
                onClick={() => {
                  setShowWinnerModal(false);
                  setAuctionWinner(null);
                }} 
                className="btn-primary"
              >
                Aceptar
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal de Gestión de Profesores */}
      {showTeacherManagement && (
        <div className="modal-overlay">
          <div className="modal-content" style={{ maxWidth: '800px', width: '90%' }}>
            <TeacherManagement onClose={() => setShowTeacherManagement(false)} />
          </div>
        </div>
      )}
    </div>
  );
};

export default StudentCoinSystem;
