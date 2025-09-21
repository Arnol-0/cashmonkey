import React, { createContext, useContext, useState, useEffect } from 'react';
import { 
  createUserWithEmailAndPassword, 
  signInWithEmailAndPassword, 
  signOut, 
  onAuthStateChanged,
  updateProfile
} from 'firebase/auth';
import { auth, db } from '../firebase';
import { doc, setDoc, getDoc } from 'firebase/firestore';

const AuthContext = createContext();

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export const AuthProvider = ({ children }) => {
  const [currentUser, setCurrentUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [userProfile, setUserProfile] = useState(null);

  // Registrar nuevo profesor (solo admins pueden crear profesores)
  const registerTeacher = async (email, password, displayName) => {
    try {
      // Guardar el usuario actual antes de crear el nuevo
      const currentAuthUser = auth.currentUser;
      
      const userCredential = await createUserWithEmailAndPassword(auth, email, password);
      const newUser = userCredential.user;
      
      // Actualizar el perfil del nuevo usuario
      await updateProfile(newUser, {
        displayName: displayName
      });

      // Crear documento del profesor en Firestore
      await setDoc(doc(db, 'teachers', newUser.uid), {
        email: email,
        displayName: displayName,
        role: 'teacher',
        createdAt: new Date().toISOString(),
        isActive: true,
        createdBy: currentUser?.uid || 'system'
      });

      // Cerrar sesión del nuevo usuario para que no se cambie automáticamente
      await signOut(auth);
      
      // Si había un usuario anterior, no necesitamos hacer nada más
      // Firebase automáticamente restaurará el estado anterior
      
      return newUser;
    } catch (error) {
      // En caso de error, asegurar que el usuario original siga logueado
      if (auth.currentUser !== currentUser) {
        await signOut(auth);
      }
      throw error;
    }
  };

  // Registrar nuevo admin (función interna, no expuesta)
  const registerAdmin = async (email, password, displayName) => {
    try {
      const userCredential = await createUserWithEmailAndPassword(auth, email, password);
      const user = userCredential.user;
      
      // Actualizar el perfil del usuario
      await updateProfile(user, {
        displayName: displayName
      });

      // Crear documento del admin en Firestore
      await setDoc(doc(db, 'admins', user.uid), {
        email: email,
        displayName: displayName,
        role: 'admin',
        createdAt: new Date().toISOString(),
        isActive: true
      });

      return user;
    } catch (error) {
      throw error;
    }
  };

  // Iniciar sesión
  const login = async (email, password) => {
    try {
      const userCredential = await signInWithEmailAndPassword(auth, email, password);
      return userCredential.user;
    } catch (error) {
      throw error;
    }
  };

  // Cerrar sesión
  const logout = async () => {
    try {
      await signOut(auth);
      setUserProfile(null);
    } catch (error) {
      throw error;
    }
  };

  // Obtener perfil del usuario desde Firestore
  const getUserProfile = async (uid) => {
    try {
      // Buscar primero en admins
      let docRef = doc(db, 'admins', uid);
      let docSnap = await getDoc(docRef);
      
      if (docSnap.exists()) {
        return docSnap.data();
      }
      
      // Si no es admin, buscar en teachers
      docRef = doc(db, 'teachers', uid);
      docSnap = await getDoc(docRef);
      
      if (docSnap.exists()) {
        return docSnap.data();
      }
      
      return null;
    } catch (error) {
      console.error('Error getting user profile:', error);
      return null;
    }
  };

  // Efecto para escuchar cambios en la autenticación
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      setCurrentUser(user);
      
      if (user) {
        // Obtener perfil del usuario
        const profile = await getUserProfile(user.uid);
        setUserProfile(profile);
      } else {
        setUserProfile(null);
      }
      
      setLoading(false);
    });

    return unsubscribe;
  }, []);

  const value = {
    currentUser,
    userProfile,
    registerTeacher,
    login,
    logout,
    loading
  };

  return (
    <AuthContext.Provider value={value}>
      {!loading && children}
    </AuthContext.Provider>
  );
};