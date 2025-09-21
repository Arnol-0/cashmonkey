import { db } from '../firebase';
import { collection, doc, setDoc, getDocs, deleteDoc } from 'firebase/firestore';

// Función para inicializar las colecciones necesarias en Firestore
export const initializeFirestoreCollections = async () => {
  try {
    console.log('Inicializando colecciones de Firestore...');

    // 1. Crear colección de usuarios/admins
    const usersRef = collection(db, 'users');
    const usersSnapshot = await getDocs(usersRef);
    
    if (usersSnapshot.empty) {
      console.log('Creando colección de usuarios...');
      // Crear documento de ejemplo para inicializar la colección
      await setDoc(doc(db, 'users', 'example'), {
        name: 'Usuario de Ejemplo',
        email: 'ejemplo@ejemplo.com',
        role: 'admin',
        createdAt: new Date(),
        isExample: true
      });
      console.log('✅ Colección "users" creada');
    } else {
      console.log('✅ Colección "users" ya existe');
    }

    // 2. Crear colección de estudiantes
    const studentsRef = collection(db, 'students');
    const studentsSnapshot = await getDocs(studentsRef);
    
    if (studentsSnapshot.empty) {
      console.log('Creando colección de estudiantes...');
      // Crear algunos estudiantes de ejemplo
      const exampleStudents = [
        {
          name: 'Ana García',
          course: '5to Grado',
          coins: 50,
          tasks: [],
          createdAt: new Date(),
          isExample: true
        },
        {
          name: 'Carlos López',
          course: '6to Grado', 
          coins: 75,
          tasks: [],
          createdAt: new Date(),
          isExample: true
        },
        {
          name: 'María Rodríguez',
          course: '5to Grado',
          coins: 30,
          tasks: [],
          createdAt: new Date(),
          isExample: true
        }
      ];

      for (let i = 0; i < exampleStudents.length; i++) {
        await setDoc(doc(db, 'students', `student_${i + 1}`), exampleStudents[i]);
      }
      console.log('✅ Colección "students" creada con datos de ejemplo');
    } else {
      console.log('✅ Colección "students" ya existe');
    }

    // 3. Crear colección de subastas
    const auctionsRef = collection(db, 'auctions');
    const auctionsSnapshot = await getDocs(auctionsRef);
    
    if (auctionsSnapshot.empty) {
      console.log('Creando colección de subastas...');
      // Crear algunas subastas de ejemplo
      const exampleAuctions = [
        {
          title: 'Tiempo extra de recreo',
          description: 'Gana 15 minutos adicionales de recreo para toda la clase',
          startingBid: 20,
          currentBid: 20,
          highestBidder: null,
          status: 'active',
          endTime: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // 7 días
          createdAt: new Date(),
          isExample: true
        },
        {
          title: 'Elegir la actividad del viernes',
          description: 'El ganador puede elegir la actividad especial del viernes',
          startingBid: 30,
          currentBid: 30,
          highestBidder: null,
          status: 'active',
          endTime: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000), // 5 días
          createdAt: new Date(),
          isExample: true
        }
      ];

      for (let i = 0; i < exampleAuctions.length; i++) {
        await setDoc(doc(db, 'auctions', `auction_${i + 1}`), exampleAuctions[i]);
      }
      console.log('✅ Colección "auctions" creada con datos de ejemplo');
    } else {
      console.log('✅ Colección "auctions" ya existe');
    }

    // 4. Crear colección de administradores
    const adminsRef = collection(db, 'admins');
    const adminsSnapshot = await getDocs(adminsRef);
    
    if (adminsSnapshot.empty) {
      console.log('Creando colección de administradores...');
      await setDoc(doc(db, 'admins', 'example'), {
        name: 'Administrador de Ejemplo',
        email: 'admin@ejemplo.com',
        permissions: ['manage_students', 'manage_auctions', 'view_reports'],
        createdAt: new Date(),
        isExample: true
      });
      console.log('✅ Colección "admins" creada');
    } else {
      console.log('✅ Colección "admins" ya existe');
    }

    console.log('🎉 Todas las colecciones han sido inicializadas correctamente');
    return { success: true, message: 'Colecciones inicializadas correctamente' };

  } catch (error) {
    console.error('❌ Error inicializando colecciones:', error);
    return { success: false, error: error.message };
  }
};

// Función para limpiar datos de ejemplo
export const cleanExampleData = async () => {
  try {
    console.log('Limpiando datos de ejemplo...');
    
    const collections = ['users', 'students', 'auctions', 'admins'];
    
    for (const collectionName of collections) {
      const collectionRef = collection(db, collectionName);
      const snapshot = await getDocs(collectionRef);
      
      const deletePromises = [];
      snapshot.forEach((doc) => {
        if (doc.data().isExample) {
          deletePromises.push(deleteDoc(doc.ref));
        }
      });
      
      await Promise.all(deletePromises);
      console.log(`✅ Datos de ejemplo eliminados de "${collectionName}"`);
    }
    
    console.log('🧹 Limpieza completada');
    return { success: true, message: 'Datos de ejemplo eliminados' };
    
  } catch (error) {
    console.error('❌ Error limpiando datos:', error);
    return { success: false, error: error.message };
  }
};